"use client";
import { useEffect, useRef, useState } from "react";
import { Venue, RouteInfo, RouteMode } from "@/types";
import { formatDistance, formatDuration } from "@/lib/osrm";

interface MapViewProps {
  center: [number, number];
  venues: Venue[];
  selectedVenue: Venue | null;
  userLocation?: [number, number] | null;
  route: RouteInfo | null;
  routeMode?: RouteMode;
  routeVenue?: Venue | null;
  onVenueClick: (v: Venue) => void;
  onGetDirections?: (v: Venue) => void;
  onClearRoute?: () => void;
  onModeChange?: (mode: RouteMode) => void;
  onManualStartChange?: (coords: [number, number], name: string) => void;
  manualStartName?: string;
}

export default function MapView({
  center,
  venues,
  selectedVenue,
  userLocation,
  route,
  routeMode = "driving",
  routeVenue,
  onVenueClick,
  onGetDirections,
  onClearRoute,
  onModeChange,
  onManualStartChange,
  manualStartName,
}: MapViewProps) {
  const mapRef = useRef<any>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersMapRef = useRef<Record<string, any>>({});
  const routeLayerRef = useRef<any[]>([]);
  const userMarkerRef = useRef<any>(null);
  const [mapReady, setMapReady] = useState(false);

  // Redesigned category colors: Cafe -> Coral, Library -> Purple, Coworking -> Cyan
  const markerColors: Record<string, string> = {
    cafe: "#FF6B6B",
    library: "#6C63FF",
    coworking: "#00D4FF",
    other: "#FF6B6B",
  };

  const getNormalIcon = (L: any, category: string) => {
    const color = markerColors[category] ?? "#FF6B6B";
    const emoji = { cafe: "☕", library: "📚", coworking: "💼", other: "📍" }[category] ?? "📍";
    return L.divIcon({
      className: "",
      html: `
        <div style="
          width:30px;
          height:30px;
          border-radius:50% 50% 50% 0;
          transform:rotate(-45deg);
          background:${color};
          border:2px solid #fff;
          box-shadow:0 2px 12px ${color}70;
          display:flex;align-items:center;justify-content:center;
        ">
          <div style="transform:rotate(45deg);font-size:12px">
            ${emoji}
          </div>
        </div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 30],
      popupAnchor: [0, -32],
    });
  };

  const getSelectedIcon = (L: any, category: string) => {
    const color = markerColors[category] ?? "#FF6B6B";
    const emoji = { cafe: "☕", library: "📚", coworking: "💼", other: "📍" }[category] ?? "📍";
    return L.divIcon({
      className: "",
      html: `
        <div style="
          width:38px;
          height:38px;
          border-radius:50% 50% 50% 0;
          transform:rotate(-45deg);
          background:${color};
          border:3px solid #fff;
          box-shadow:0 2px 12px ${color}70,0 0 14px ${color}60;
          display:flex;align-items:center;justify-content:center;
        ">
          <div style="transform:rotate(45deg);font-size:15px">
            ${emoji}
          </div>
        </div>`,
      iconSize: [38, 38],
      iconAnchor: [19, 38],
      popupAnchor: [0, -40],
    });
  };

  // Initialize map
  useEffect(() => {
    let isMounted = true;
    if (mapRef.current || !mapContainerRef.current) return;

    const initMap = async () => {
      try {
        const L = (await import("leaflet")).default;
        await import("leaflet/dist/leaflet.css");

        if (!isMounted || !mapContainerRef.current) return;

        const container = mapContainerRef.current;
        if ((container as any)._leaflet_id) return;

        const map = L.map(container, {
          center,
          zoom: 14,
          zoomControl: true,
          attributionControl: true,
        });

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          maxZoom: 19,
        }).addTo(map);

        if (isMounted) {
          mapRef.current = map;
          setMapReady(true);
        } else {
          map.remove();
        }
      } catch (err) {
        console.error("Leaflet map initialization error:", err);
      }
    };

    initMap();

    return () => {
      isMounted = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Re-center when center prop changes
  useEffect(() => {
    if (!mapRef.current || !mapReady) return;
    mapRef.current.setView(center, 14, { animate: true, duration: 0.8 });
  }, [center, mapReady]);

  // Draw user / manual start location marker
  useEffect(() => {
    if (!mapRef.current || !mapReady || !userLocation) return;
    const L = require("leaflet");

    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }

    const icon = L.divIcon({
      className: "",
      html: `
        <div style="
          width:18px;height:18px;border-radius:50%;
          background:#00FF88;border:3px solid #fff;
          box-shadow:0 0 0 4px rgba(0,255,136,0.35);
          position:relative;
        ">
          <div style="
            position:absolute;inset:-6px;border-radius:50%;
            background:rgba(0,255,136,0.2);
            animation:pulse-glow 2s ease-in-out infinite;
          "></div>
        </div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });

    userMarkerRef.current = L.marker(userLocation, { icon, zIndexOffset: 1000 })
      .addTo(mapRef.current)
      .bindPopup(
        `<div style="padding:8px 12px;font-family:Inter,sans-serif;font-size:13px;font-weight:600;color:#f8fafc">📍 Your Location</div>`
      );
  }, [userLocation, mapReady]);

  // Draw venue markers
  useEffect(() => {
    if (!mapRef.current || !mapReady) return;
    const L = require("leaflet");

    Object.values(markersMapRef.current).forEach((m: any) => m.remove());
    markersMapRef.current = {};

    venues.forEach((venue) => {
      const isSelected = selectedVenue?.id === venue.id;
      const icon = isSelected ? getSelectedIcon(L, venue.category) : getNormalIcon(L, venue.category);

      // Simplified popup — just shows name. Click marker = route drawn instantly.
      const popupHtml = `
        <div style="padding:10px 14px;font-family:Inter,sans-serif;min-width:160px;background:#0f0f1a;border-radius:10px;text-align:center;">
          <p style="font-size:13px;font-weight:700;color:#f8fafc;margin:0 0 4px">${venue.name}</p>
          <p style="font-size:11px;color:rgba(255,255,255,0.45);margin:0">🧭 Routing…</p>
        </div>`;

      const marker = L.marker([venue.lat, venue.lng], { icon })
        .addTo(mapRef.current)
        .bindPopup(popupHtml, {
          offset: [0, -10],
          className: "ws-popup",
          maxWidth: 240,
        })
        .on("click", () => {
          onVenueClick(venue);
        });

      markersMapRef.current[venue.id] = marker;
    });

    return () => {
      Object.values(markersMapRef.current).forEach((m: any) => m.remove());
      markersMapRef.current = {};
    };
  }, [venues, mapReady, onGetDirections]);

  // Handle selectedVenue updates dynamically
  useEffect(() => {
    if (!mapRef.current || !mapReady) return;
    const L = require("leaflet");

    venues.forEach((v) => {
      const marker = markersMapRef.current[v.id];
      if (marker) {
        const isSelected = selectedVenue?.id === v.id;
        marker.setIcon(isSelected ? getSelectedIcon(L, v.category) : getNormalIcon(L, v.category));
        if (isSelected) {
          marker.openPopup();
        }
      }
    });

    if (selectedVenue) {
      mapRef.current.setView([selectedVenue.lat, selectedVenue.lng], 16, {
        animate: true,
        duration: 0.8,
      });
    }
  }, [selectedVenue, mapReady, venues]);

  // Draw route polyline (Driving = Cyan #00D4FF, Walking = Green #00FF88, Cycling = Orange #FF8E53)
  useEffect(() => {
    if (!mapRef.current || !mapReady) return;
    const L = require("leaflet");

    routeLayerRef.current.forEach((l) => l.remove());
    routeLayerRef.current = [];

    if (!route) return;

    const coords = route.geometry.coordinates.map(
      ([lng, lat]: [number, number]) => [lat, lng] as [number, number]
    );

    // Color definitions
    const colorMap: Record<RouteMode, string> = {
      driving: "#00D4FF", // cyan
      walking: "#00FF88", // green
      cycling: "#FF8E53", // orange
    };
    const color = colorMap[routeMode] || "#00D4FF";

    // Casing (outer glow stroke)
    const casing = L.polyline(coords, {
      color,
      weight: 10,
      opacity: 0.3,
      lineCap: "round",
      lineJoin: "round",
    }).addTo(mapRef.current);

    // Main route line (5px wide)
    const mainLine = L.polyline(coords, {
      color,
      weight: 5,
      opacity: 0.95,
      lineCap: "round",
      lineJoin: "round",
    }).addTo(mapRef.current);

    // Animated flow overlay
    const flowLine = L.polyline(coords, {
      color: "#ffffff",
      weight: 2,
      opacity: 0.25,
      lineCap: "round",
      lineJoin: "round",
      dashArray: "6, 20",
    }).addTo(mapRef.current);

    // Start marker (user/manual)
    const startIcon = L.divIcon({
      className: "",
      html: `<div style="width:14px;height:14px;border-radius:50%;background:#00FF88;border:3px solid #fff;box-shadow:0 0 0 3px rgba(0,255,136,0.3)"></div>`,
      iconSize: [14, 14],
      iconAnchor: [7, 7],
    });

    // End marker (destination)
    const endIcon = L.divIcon({
      className: "",
      html: `<div style="width:14px;height:14px;border-radius:50%;background:${color};border:3px solid #fff;box-shadow:0 0 0 3px rgba(0,212,255,0.4)"></div>`,
      iconSize: [14, 14],
      iconAnchor: [7, 7],
    });

    const startMarker = L.marker(coords[0], { icon: startIcon, zIndexOffset: 500 }).addTo(mapRef.current);
    const endMarker = L.marker(coords[coords.length - 1], { icon: endIcon, zIndexOffset: 500 }).addTo(mapRef.current);

    routeLayerRef.current = [casing, mainLine, flowLine, startMarker, endMarker];

    const group = L.featureGroup([mainLine]);
    mapRef.current.fitBounds(group.getBounds().pad(0.18), { animate: true, duration: 0.8 });
  }, [route, routeMode, mapReady]);

  return (
    <>
      <div
        ref={mapContainerRef}
        id="map-container"
        style={{ width: "100%", height: "100%", zIndex: 0 }}
      />

      {/* Floating Directions control panel (top right corner) */}
      <div
        className="glass"
        style={{
          position: "absolute",
          top: "1rem",
          right: "1rem",
          zIndex: 500,
          display: "flex",
          gap: "6px",
          padding: "6px",
          borderRadius: "10px",
          background: "rgba(18, 18, 26, 0.85)",
          boxShadow: "0 4px 15px rgba(0,0,0,0.3)",
          border: "1px solid rgba(255, 255, 255, 0.08)",
        }}
      >
        {(["driving", "walking", "cycling"] as RouteMode[]).map((m) => {
          const isActive = m === routeMode;
          const emoji = m === "driving" ? "🚗" : m === "walking" ? "🚶" : "🚴";
          const label = m === "driving" ? "Drive" : m === "walking" ? "Walk" : "Cycle";
          return (
            <button
              key={m}
              onClick={() => onModeChange && onModeChange(m)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "6px 12px",
                borderRadius: "6px",
                border: "none",
                cursor: "pointer",
                fontSize: "0.8rem",
                fontWeight: 600,
                background: isActive ? "linear-gradient(135deg, var(--accent) 0%, var(--teal) 100%)" : "transparent",
                color: isActive ? "#fff" : "var(--text-muted)",
                transition: "all 0.2s",
              }}
            >
              <span>{emoji}</span>
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Manual starting location input — shown ONLY when no location is known */}
      {!userLocation && (
        <div
          className="glass"
          style={{
            position: "absolute",
            top: "4.5rem",
            right: "1rem",
            zIndex: 500,
            width: "290px",
            padding: "10px 14px",
            borderRadius: "10px",
            background: "rgba(18, 18, 26, 0.95)",
            border: "1px solid rgba(108,99,255,0.25)",
            boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
          }}
        >
          <p style={{ fontSize: "0.72rem", color: "#f59e0b", marginBottom: "8px", fontWeight: 700 }}>
            ⚠️ GPS not active — set your start:
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const val = (form.elements.namedItem("startPoint") as HTMLInputElement).value.trim();
              if (!val) return;
              try {
                const res = await fetch(
                  `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(val)}&limit=1`,
                  { headers: { "User-Agent": "WorkSphere-Map-App" } }
                );
                const data = await res.json();
                if (data && data.length > 0) {
                  const coords: [number, number] = [parseFloat(data[0].lat), parseFloat(data[0].lon)];
                  onManualStartChange && onManualStartChange(coords, val);
                } else {
                  alert("Location not found. Try another search.");
                }
              } catch (err) {
                console.error("Geocoding failed:", err);
              }
            }}
            style={{ display: "flex", gap: "6px" }}
          >
            <input
              key={manualStartName}
              name="startPoint"
              type="text"
              defaultValue={manualStartName || ""}
              placeholder="e.g. Nagpur, India"
              style={{
                flex: 1,
                background: "#0A0A0F",
                border: "1px solid rgba(108,99,255,0.3)",
                borderRadius: "6px",
                padding: "6px 10px",
                color: "#fff",
                fontSize: "0.78rem",
                outline: "none",
              }}
            />
            <button
              type="submit"
              style={{
                background: "linear-gradient(135deg, #6C63FF, #00D4FF)",
                border: "none",
                borderRadius: "6px",
                padding: "6px 14px",
                color: "#fff",
                fontSize: "0.78rem",
                fontWeight: 700,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              Set
            </button>
          </form>
        </div>
      )}

      {/* Info bar at BOTTOM of map */}
      {route && routeVenue && (
        <div
          className="glass"
          style={{
            position: "absolute",
            bottom: "1rem",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 500,
            display: "flex",
            alignItems: "center",
            gap: "1.25rem",
            padding: "12px 24px",
            borderRadius: "14px",
            boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
            border: "1px solid rgba(108, 99, 255, 0.3)",
            background: "rgba(18, 18, 26, 0.95)",
            backdropFilter: "blur(16px)",
            color: "#fff",
            fontFamily: "Inter, sans-serif",
            fontSize: "0.88rem",
            fontWeight: 600,
            whiteSpace: "nowrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ color: "var(--accent-light)" }}>📍</span>
            <span style={{ color: "var(--text-primary)" }}>{routeVenue.name}</span>
          </div>
          <div style={{ width: "1px", height: "16px", background: "rgba(255,255,255,0.15)" }} />
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ color: "var(--teal)" }}>🕐</span>
            <span>{formatDuration(route.duration)}</span>
          </div>
          <div style={{ width: "1px", height: "16px", background: "rgba(255,255,255,0.15)" }} />
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ color: "var(--rose)" }}>📏</span>
            <span>{formatDistance(route.distance)}</span>
          </div>
          {onClearRoute && (
            <>
              <div style={{ width: "1px", height: "16px", background: "rgba(255,255,255,0.15)" }} />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onClearRoute();
                }}
                style={{
                  background: "rgba(255, 107, 107, 0.15)",
                  border: "1px solid rgba(255, 107, 107, 0.3)",
                  color: "#FF6B6B",
                  padding: "5px 12px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255, 107, 107, 0.3)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255, 107, 107, 0.15)")}
              >
                Clear Route ✕
              </button>
            </>
          )}
        </div>
      )}

      <style>{`
        .ws-popup .leaflet-popup-content-wrapper {
          background: transparent !important;
          border: none !important;
          box-shadow: 0 8px 32px rgba(0,0,0,0.6) !important;
          border-radius: 12px !important;
          padding: 0 !important;
        }
        .ws-popup .leaflet-popup-content {
          margin: 0 !important;
        }
        .ws-popup .leaflet-popup-tip-container {
          display: none;
        }
      `}</style>
    </>
  );
}
