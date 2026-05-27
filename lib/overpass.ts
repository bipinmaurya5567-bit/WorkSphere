// lib/overpass.ts
import { Venue, VenueFilter } from "@/types";

const OVERPASS_URL = "https://overpass-api.de/api/interpreter";

const categoryQueries: Record<VenueFilter, string[]> = {
  cafe: [
    `nwr["amenity"="cafe"]`,
    `nwr["amenity"="internet_cafe"]`
  ],
  library: [
    `nwr["amenity"="library"]`,
    `nwr["amenity"="public_bookcase"]`,
    `nwr["amenity"="study_room"]`,
    `nwr["shop"="books"]`
  ],
  coworking: [
    `nwr["amenity"="coworking_space"]`,
    `nwr["office"="coworking"]`,
    `nwr["office"="coworking_space"]`
  ]
};

export async function fetchVenues(
  lat: number,
  lng: number,
  radius: number = 2000,
  filters: VenueFilter[] = ["cafe", "library", "coworking"]
): Promise<Venue[]> {
  const activeFilters = filters.length > 0 ? filters : ["cafe", "library", "coworking" as VenueFilter];

  const unionParts = activeFilters
    .flatMap((f) => {
      const queries = categoryQueries[f as VenueFilter] || [];
      return queries.map((q) => `${q}(around:${radius},${lat},${lng});`);
    })
    .filter(Boolean)
    .join("\n");

  const query = `
    [out:json][timeout:25];
    (
      ${unionParts}
    );
    out center;
  `;

  try {
    const res = await fetch(OVERPASS_URL, {
      method: "POST",
      body: `data=${encodeURIComponent(query)}`,
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });

    if (!res.ok) throw new Error("Overpass API error");

    const data = await res.json();

    return data.elements
      .filter((el: any) => (el.lat || (el.center && el.center.lat)) && el.tags?.name)
      .map((el: any): Venue => {
        const actualLat = el.lat ?? el.center?.lat;
        const actualLng = el.lon ?? el.center?.lon;

        const amenity = el.tags?.amenity ?? el.tags?.office ?? el.tags?.shop ?? "other";
        let category: Venue["category"] = "other";
        if (amenity === "cafe" || amenity === "internet_cafe") category = "cafe";
        else if (amenity === "library" || amenity === "public_bookcase" || amenity === "study_room" || amenity === "books") category = "library";
        else if (amenity === "coworking_space" || amenity === "coworking" || amenity === "coworking_space") category = "coworking";

        const distance = haversine(lat, lng, actualLat, actualLng);

        return {
          id: String(el.id),
          name: el.tags?.name ?? "Unknown",
          category,
          lat: actualLat,
          lng: actualLng,
          address: buildAddress(el.tags),
          distance,
          openingHours: el.tags?.["opening_hours"],
          website: el.tags?.website,
          phone: el.tags?.phone,
          tags: el.tags,
        };
      })
      .sort((a: Venue, b: Venue) => (a.distance ?? 0) - (b.distance ?? 0));
  } catch (err) {
    console.error("Overpass fetch error:", err);
    return [];
  }
}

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

function buildAddress(tags: Record<string, string>): string {
  const parts = [
    tags?.["addr:housenumber"],
    tags?.["addr:street"],
    tags?.["addr:city"],
  ].filter(Boolean);
  return parts.join(", ") || "Address unavailable";
}
