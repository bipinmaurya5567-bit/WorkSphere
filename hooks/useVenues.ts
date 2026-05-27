"use client";
import { useState, useCallback } from "react";
import { Venue, VenueFilter } from "@/types";
import { fetchVenues } from "@/lib/overpass";
import { fetchVenueImage } from "@/lib/unsplash";

// Helper for simple distance calculation
function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Generate realistic mock venues for a coordinate
function getFallbackMockVenues(lat: number, lng: number): Venue[] {
  const categories: Array<"cafe" | "library" | "coworking"> = ["cafe", "library", "coworking"];
  const names = {
    cafe: ["Hustle Cafe & Roastery", "The Focus Brew", "Creative Corner Cafe", "Quiet Cup Cafe", "Urban Grind"],
    library: ["City Central Library", "Knowledge Hub Library", "Community Study Space", "State Reading Hall", "Scholars Library"],
    coworking: ["WorkSphere Hub", "Innovate Coworking", "DeskSpace Premium", "Co-Create Studios", "Nexus Workspaces"]
  };
  const tags = {
    cafe: { amenity: "cafe", internet_access: "wlan", quiet: "yes" },
    library: { amenity: "library", study_room: "yes", quiet: "very" },
    coworking: { amenity: "coworking_space", internet_access: "wlan", power: "yes" }
  };

  return Array.from({ length: 6 }).map((_, i) => {
    const category = categories[i % categories.length];
    const nameList = names[category];
    const name = nameList[i % nameList.length] + ` (Sample)`;
    
    // Offset coordinates slightly (approx 300m to 1.5km)
    const offsetLat = (0.005 + (i * 0.003)) * (i % 2 === 0 ? 1 : -1);
    const offsetLng = (0.005 + (i * 0.003)) * (i % 3 === 0 ? 1 : -1);
    const vLat = lat + offsetLat;
    const vLng = lng + offsetLng;

    return {
      id: `fallback_${category}_${i}`,
      name,
      category,
      lat: vLat,
      lng: vLng,
      address: `Street ${i + 1}, Near City Center`,
      distance: Math.round(haversine(lat, lng, vLat, vLng)),
      openingHours: "09:00 - 22:00",
      website: "https://worksphere.app",
      phone: "+91 99999 88888",
      tags: tags[category]
    };
  });
}

export function useVenues() {
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [redirectInfo, setRedirectInfo] = useState<{ lat: number; lng: number; cityName: string } | null>(null);

  const loadVenues = useCallback(
    async (lat: number, lng: number, radius: number, filters: VenueFilter[]) => {
      setLoading(true);
      setError(null);
      setRedirectInfo(null);
      try {
        let activeRadius = radius;
        let raw = await fetchVenues(lat, lng, activeRadius, filters);

        // 1. Automatically expand to 10km if no results found in radius <= 5km
        if (raw.length === 0 && activeRadius <= 5000) {
          console.log(`No results found in ${activeRadius}m. Expanding search to 10km...`);
          activeRadius = 10000;
          raw = await fetchVenues(lat, lng, activeRadius, filters);
        }

        // 2. Rural area check: if still no results, reverse geocode to find nearest city and center there
        if (raw.length === 0) {
          console.log("No venues found in radius. Checking if user is in a rural area...");
          
          let cityName: string | null = null;
          try {
            const revRes = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10`,
              { headers: { "User-Agent": "WorkSphere-Workspace-App" } }
            );
            if (revRes.ok) {
              const revData = await revRes.json();
              const addr = revData.address;
              cityName = addr?.city || addr?.town || addr?.suburb || addr?.village || addr?.municipality || addr?.county || null;
            }
          } catch (revErr) {
            console.error("Reverse geocoding failed:", revErr);
          }

          if (cityName) {
            console.log(`Found nearest town/city name: ${cityName}. Geocoding coordinates...`);
            
            let searchQ = cityName;
            if (!searchQ.toLowerCase().includes("india")) {
              searchQ = `${cityName}, India`;
            }
            
            let cityCoords: [number, number] | null = null;
            try {
              const geoRes = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQ)}&limit=1`,
                { headers: { "User-Agent": "WorkSphere-Workspace-App" } }
              );
              if (geoRes.ok) {
                const geoData = await geoRes.json();
                if (geoData && geoData.length > 0) {
                  cityCoords = [parseFloat(geoData[0].lat), parseFloat(geoData[0].lon)];
                }
              }
            } catch (geoErr) {
              console.error("Geocoding city failed:", geoErr);
            }

            if (cityCoords) {
              const dist = haversine(lat, lng, cityCoords[0], cityCoords[1]);
              // If city center is further than 1.5km, redirect map there
              if (dist > 1500) {
                console.log(`Redirecting to nearest city: ${cityName} at coordinates:`, cityCoords);
                raw = await fetchVenues(cityCoords[0], cityCoords[1], radius, filters);
                
                if (raw.length === 0) {
                  raw = getFallbackMockVenues(cityCoords[0], cityCoords[1]);
                }
                
                setRedirectInfo({ lat: cityCoords[0], lng: cityCoords[1], cityName });
              }
            }
          }
        }

        // 3. Fallback: if we still have absolutely 0 venues, show mock venues centered around coordinates
        if (raw.length === 0) {
          console.log("No venues found after all fallbacks. Generating local mock workspaces...");
          raw = getFallbackMockVenues(lat, lng);
        }

        // Attach images (fetch in parallel, limit concurrency)
        const withImages = await Promise.all(
          raw.slice(0, 40).map(async (v) => {
            try {
              const imageUrl = await fetchVenueImage(v.category, v.name);
              return { ...v, imageUrl };
            } catch {
              return v;
            }
          })
        );

        setVenues(withImages);
      } catch (err: any) {
        setError(err.message ?? "Failed to load venues");
        setVenues([]);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { venues, loading, error, redirectInfo, loadVenues };
}
