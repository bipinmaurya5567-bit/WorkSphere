"use client";
import dynamic from "next/dynamic";
import { useState, useEffect, useCallback } from "react";
import { useUser } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { Venue, VenueFilter, RouteMode } from "@/types";
import { useGeolocation } from "@/hooks/useGeolocation";
import { useVenues } from "@/hooks/useVenues";
import { useRoute } from "@/hooks/useRoute";
import SearchBar from "@/components/SearchBar";
import FilterBar from "@/components/FilterBar";
import VenueList from "@/components/VenueList";
import AIAssistant from "@/components/AIAssistant";
import DashboardView from "@/components/DashboardView";
import WeatherWidget from "@/components/WeatherWidget";
import {
  MapPin,
  RefreshCw,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Bot,
  LayoutDashboard,
  List,
  Loader2,
} from "lucide-react";
import { SignOutButton } from "@clerk/nextjs";

// Dynamic import for Leaflet (SSR incompatible)
const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "#0d0d1a",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "var(--text-muted)",
        flexDirection: "column",
        gap: "1rem",
      }}
    >
      <div
        style={{
          width: 40,
          height: 40,
          border: "3px solid rgba(139,92,246,0.3)",
          borderTop: "3px solid #8b5cf6",
          borderRadius: "50%",
          animation: "spin 1s linear infinite",
        }}
      />
      <span style={{ fontSize: "0.9rem" }}>Loading map…</span>
    </div>
  ),
});

const DEFAULT_CENTER: [number, number] = [20.5937, 78.9629]; // India fallback

type SidebarTab = "venues" | "ai" | "dashboard";

export default function WorkspacePage() {
  const { isLoaded, isSignedIn } = useUser();
  const geo = useGeolocation();
  const { venues, loading: venuesLoading, error: venuesError, redirectInfo, loadVenues } = useVenues();
  const { route, loading: routeLoading, getRoute, clearRoute } = useRoute();

  const [mapCenter, setMapCenter] = useState<[number, number]>(DEFAULT_CENTER);
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null);
  const [routeVenue, setRouteVenue] = useState<Venue | null>(null);
  const [filters, setFilters] = useState<VenueFilter[]>(["cafe", "library", "coworking"]);
  const [radius, setRadius] = useState(2000);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<SidebarTab>("venues");

  // DB state
  const [favorites, setFavorites] = useState<any[]>([]);
  const [ratings, setRatings] = useState<any[]>([]);

  // AI-filtered venue IDs (null = show all)
  const [aiFilteredIds, setAiFilteredIds] = useState<string[] | null>(null);

  // Route travel mode
  const [routeMode, setRouteMode] = useState<RouteMode>("driving");

  // Manual starting location (when GPS is denied)
  const [manualStart, setManualStart] = useState<[number, number] | null>(null);
  const [manualStartName, setManualStartName] = useState<string>("");

  // Search input & Rural redirect banner state
  const [searchCityName, setSearchCityName] = useState("");
  const [redirectedCityName, setRedirectedCityName] = useState<string | null>(null);

  // Redirect if not signed in
  useEffect(() => {
    if (isLoaded && !isSignedIn) redirect("/sign-in");
  }, [isLoaded, isSignedIn]);

  // Fetch favorites & ratings on mount
  useEffect(() => {
    const loadUserData = async () => {
      try {
        const [favRes, ratRes] = await Promise.all([
          fetch("/api/favorites"),
          fetch("/api/ratings"),
        ]);
        if (favRes.ok) setFavorites(await favRes.json());
        if (ratRes.ok) setRatings(await ratRes.json());
      } catch (err) {
        console.error("Failed to load user data:", err);
      }
    };
    if (isSignedIn) loadUserData();
  }, [isSignedIn]);

  // When user location obtained, center map and load venues
  useEffect(() => {
    if (geo.location) {
      setMapCenter(geo.location);
      loadVenues(geo.location[0], geo.location[1], radius, filters);

      // Reverse geocode to set the city name in search bar by default
      const detectCity = async () => {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${geo.location![0]}&lon=${geo.location![1]}&zoom=12`,
            { headers: { "User-Agent": "WorkSphere-Workspace-App" } }
          );
          if (res.ok) {
            const data = await res.json();
            const city = data.address?.city || data.address?.town || data.address?.village || data.address?.suburb || "";
            if (city) {
              setSearchCityName(city);
            }
          }
        } catch (e) {
          console.error("Error reverse geocoding:", e);
        }
      };
      detectCity();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geo.location]);

  // Load initial venues for DEFAULT_CENTER if geolocation is slow/denied
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!geo.location && venues.length === 0 && !venuesLoading) {
        console.log("Geolocation slow or unavailable. Loading workspaces for default center...");
        loadVenues(DEFAULT_CENTER[0], DEFAULT_CENTER[1], radius, filters);
        setSearchCityName("Nagpur");
      }
    }, 3000);

    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geo.location]);

  // Watch for automatic rural area redirection
  useEffect(() => {
    if (redirectInfo) {
      setMapCenter([redirectInfo.lat, redirectInfo.lng]);
      setSearchCityName(redirectInfo.cityName);
      setRedirectedCityName(redirectInfo.cityName);
    } else {
      setRedirectedCityName(null);
    }
  }, [redirectInfo]);

  // Reload when filters/radius change
  const handleFiltersChange = useCallback(
    (newFilters: VenueFilter[]) => {
      setFilters(newFilters);
      setRedirectedCityName(null); // Clear warning banner
      const loc = geo.location ?? (mapCenter !== DEFAULT_CENTER ? mapCenter : null);
      if (loc) loadVenues(loc[0], loc[1], radius, newFilters);
    },
    [geo.location, mapCenter, radius, loadVenues]
  );

  const handleRadiusChange = useCallback(
    (r: number) => {
      setRadius(r);
      setRedirectedCityName(null); // Clear warning banner
      const loc = geo.location ?? (mapCenter !== DEFAULT_CENTER ? mapCenter : null);
      if (loc) loadVenues(loc[0], loc[1], r, filters);
    },
    [geo.location, mapCenter, filters, loadVenues]
  );

  // Search handler — also saves to history
  const handleSearch = useCallback(
    async (query: string, coords?: [number, number]) => {
      let loc: [number, number];
      setRedirectedCityName(null); // Clear redirection warning
      if (coords) {
        loc = coords;
        setSearchCityName(query.split(",")[0]);
      } else {
        try {
          let res = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`,
            { headers: { "User-Agent": "WorkSphere-Workspace-App" } }
          );
          let data = await res.json();

          // Fallback to query with India if no results (improves searching Indian city names)
          if (!data.length && !query.toLowerCase().includes("india")) {
            console.log(`No results for "${query}", retrying search with India...`);
            res = await fetch(
              `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query + ", India")}&limit=1`,
              { headers: { "User-Agent": "WorkSphere-Workspace-App" } }
            );
            data = await res.json();
          }

          if (!data.length) return;
          loc = [parseFloat(data[0].lat), parseFloat(data[0].lon)];
          setSearchCityName(query.split(",")[0]);
        } catch {
          return;
        }
      }
      setMapCenter(loc);
      clearRoute();
      setSelectedVenue(null);
      setRouteVenue(null);
      setAiFilteredIds(null);
      loadVenues(loc[0], loc[1], radius, filters);

      // Save to search history
      try {
        await fetch("/api/history", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query, lat: loc[0], lng: loc[1] }),
        });
      } catch { /* silent fail */ }
    },
    [radius, filters, clearRoute, loadVenues]
  );

  // Venue interactions
  const handleVenueSelect = useCallback((v: Venue) => {
    setSelectedVenue(v);
    setMapCenter([v.lat, v.lng]);
  }, []);

  const handleRoute = useCallback(
    async (v: Venue, mode?: RouteMode) => {
      setRouteVenue(v);
      setSelectedVenue(v);

      // Priority: geo.location > manualStart > try fresh GPS > mapCenter fallback
      let fromCoords: [number, number] | null = geo.location ?? manualStart ?? null;

      if (!fromCoords && navigator.geolocation) {
        try {
          const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              enableHighAccuracy: true,
              timeout: 6000,
            });
          });
          fromCoords = [pos.coords.latitude, pos.coords.longitude];
        } catch (e) {
          console.error("Auto GPS fetch failed, using center/manual fallback:", e);
        }
      }

      const from = fromCoords ?? mapCenter;
      getRoute(from[0], from[1], v.lat, v.lng, mode ?? routeMode);
    },
    [geo.location, manualStart, mapCenter, getRoute, routeMode]
  );

  // Called when user switches mode via on-map controls
  const handleModeChange = useCallback(
    (mode: RouteMode) => {
      setRouteMode(mode);
      if (routeVenue) {
        const from = geo.location ?? manualStart ?? mapCenter;
        getRoute(from[0], from[1], routeVenue.lat, routeVenue.lng, mode);
      }
    },
    [routeVenue, geo.location, manualStart, mapCenter, getRoute]
  );

  // Called when user sets a manual starting point via map input
  const handleManualStartChange = useCallback(
    (coords: [number, number], name: string) => {
      setManualStart(coords);
      setManualStartName(name);
      // If there's already a routeVenue, re-draw with new start
      if (routeVenue) {
        getRoute(coords[0], coords[1], routeVenue.lat, routeVenue.lng, routeMode);
      }
    },
    [routeVenue, routeMode, getRoute]
  );

  const handleCloseRoute = useCallback(() => {
    clearRoute();
    setRouteVenue(null);
  }, [clearRoute]);

  // Called from map popup "Get Directions" button OR marker click
  const handleGetDirections = useCallback(
    (v: Venue) => {
      handleRoute(v);
    },
    [handleRoute]
  );

  // Marker click: select venue AND immediately get directions
  const handleMarkerClick = useCallback(
    (v: Venue) => {
      handleVenueSelect(v);
      handleRoute(v);
    },
    [handleVenueSelect, handleRoute]
  );

  const handleRefresh = useCallback(() => {
    const loc = geo.location ?? (mapCenter !== DEFAULT_CENTER ? mapCenter : null);
    if (loc) loadVenues(loc[0], loc[1], radius, filters);
  }, [geo.location, mapCenter, radius, filters, loadVenues]);

  // Toggle favorite for a venue
  const handleToggleFavorite = useCallback(async (v: Venue) => {
    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          venueId: v.id,
          name: v.name,
          category: v.category,
          address: v.address,
          lat: v.lat,
          lng: v.lng,
        }),
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.status === "added") {
        setFavorites((prev) => [
          ...prev,
          {
            id: data.data?.id ?? `fav_${Date.now()}`,
            user_id: "me",
            venue_id: v.id,
            name: v.name,
            category: v.category,
            address: v.address,
            lat: v.lat,
            lng: v.lng,
            created_at: new Date().toISOString(),
          },
        ]);
      } else if (data.status === "removed") {
        setFavorites((prev) => prev.filter((f) => f.venue_id !== v.id));
      }
    } catch (err) {
      console.error("Toggle favorite failed:", err);
    }
  }, []);

  // Rate a venue
  const handleRate = useCallback(async (v: Venue, rating: number) => {
    try {
      const res = await fetch("/api/ratings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ venueId: v.id, rating }),
      });
      if (!res.ok) return;
      const data = await res.json();
      setRatings((prev) => {
        const existing = prev.findIndex((r) => r.venue_id === v.id);
        if (existing > -1) {
          const updated = [...prev];
          updated[existing] = data;
          return updated;
        }
        return [...prev, data];
      });
    } catch (err) {
      console.error("Rating failed:", err);
    }
  }, []);

  // AI recommended filter — filter displayed venues to only AI picks
  const displayedVenues =
    aiFilteredIds !== null
      ? venues.filter((v) => aiFilteredIds.includes(v.id))
      : venues;

  if (!isLoaded) {
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--bg-primary)",
          flexDirection: "column",
          gap: "1rem",
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            border: "3px solid rgba(139,92,246,0.3)",
            borderTop: "3px solid #8b5cf6",
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
          }}
        />
        <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Loading WorkSphere…</p>
      </div>
    );
  }

  const tabs: { id: SidebarTab; label: string; icon: React.ReactNode }[] = [
    { id: "venues", label: "Venues", icon: <List size={14} /> },
    { id: "ai", label: "AI Chat", icon: <Bot size={14} /> },
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={14} /> },
  ];

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "var(--bg-primary)",
        overflow: "hidden",
      }}
    >
      {/* ── Top bar ── */}
      <header
        style={{
          display: "flex",
          alignItems: "center",
          gap: "1rem",
          padding: "0.65rem 1.25rem",
          background: "var(--bg-primary)",
          borderBottom: "1px solid var(--border)",
          zIndex: 100,
          flexShrink: 0,
        }}
      >
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginRight: "0.5rem" }}>
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              background: "linear-gradient(135deg, var(--accent), var(--teal))",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 0 15px rgba(108,99,255,0.6)",
              border: "1px solid rgba(108,99,255,0.3)",
            }}
          >
            <MapPin size={15} color="#fff" />
          </div>
          <span
            style={{
              fontSize: "1rem",
              fontWeight: 800,
              background: "linear-gradient(135deg, var(--accent-light), var(--teal))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              whiteSpace: "nowrap",
            }}
          >
            WorkSphere
          </span>
        </div>

        {/* Search bar */}
        <div style={{ flex: 1, maxWidth: 480 }}>
          <SearchBar onSearch={handleSearch} loading={venuesLoading} initialValue={searchCityName} />
        </div>

        {/* AI filter badge */}
        {aiFilteredIds !== null && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "4px 12px",
              borderRadius: 99,
              background: "rgba(20,184,166,0.12)",
              border: "1px solid rgba(20,184,166,0.3)",
              fontSize: "0.72rem",
              color: "var(--teal)",
              fontWeight: 600,
              whiteSpace: "nowrap",
            }}
          >
            <Bot size={11} />
            AI Filter Active ({aiFilteredIds.length})
            <button
              onClick={() => setAiFilteredIds(null)}
              style={{ background: "none", border: "none", cursor: "pointer", color: "var(--teal)", padding: 0, marginLeft: 2 }}
            >
              ×
            </button>
          </div>
        )}

        {/* Actions */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginLeft: "auto" }}>
          <button
            id="refresh-venues-btn"
            onClick={handleRefresh}
            title="Refresh venues"
            style={{
              width: 34,
              height: 34,
              borderRadius: 8,
              background: "var(--bg-glass)",
              border: "1px solid var(--border)",
              color: "var(--text-secondary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.borderColor = "var(--accent)")}
            onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.borderColor = "var(--border)")}
          >
            <RefreshCw size={14} className={venuesLoading ? "animate-spin-slow" : ""} />
          </button>

          <button
            id="locate-me-btn"
            onClick={geo.requestLocation}
            title="Use my location"
            style={{
              height: 34,
              padding: "0 12px",
              borderRadius: 8,
              background: geo.loading ? "rgba(139,92,246,0.15)" : "var(--bg-glass)",
              border: `1px solid ${geo.loading ? "var(--accent)" : "var(--border)"}`,
              color: geo.loading ? "var(--accent-light)" : "var(--text-secondary)",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              cursor: "pointer",
              fontSize: "0.78rem",
              fontWeight: 500,
              transition: "all 0.2s",
              whiteSpace: "nowrap",
            }}
          >
            <MapPin size={12} />
            {geo.loading ? "Locating…" : "My Location"}
          </button>

          <SignOutButton>
            <button
              id="signout-btn"
              style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                background: "var(--bg-glass)",
                border: "1px solid var(--border)",
                color: "var(--text-muted)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
              title="Sign Out"
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = "#f43f5e";
                (e.currentTarget as HTMLButtonElement).style.color = "#f43f5e";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--border)";
                (e.currentTarget as HTMLButtonElement).style.color = "var(--text-muted)";
              }}
            >
              <LogOut size={14} />
            </button>
          </SignOutButton>
        </div>
      </header>

      {/* ── Main content ── */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden", position: "relative" }}>

        {/* ── Sidebar ── */}
        <div
          style={{
            width: sidebarOpen ? 370 : 0,
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            background: "var(--bg-secondary)",
            borderRight: "1px solid var(--border)",
            overflow: "hidden",
            transition: "width 0.3s cubic-bezier(0.4,0,0.2,1)",
            position: "relative",
            zIndex: 10,
          }}
        >
          {/* Tab navigation */}
          <div
            style={{
              display: "flex",
              borderBottom: "1px solid var(--border)",
              background: "rgba(0,0,0,0.2)",
              flexShrink: 0,
            }}
          >
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  flex: 1,
                  padding: "0.65rem 0.5rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 5,
                  background: "transparent",
                  border: "none",
                  borderBottom: `2px solid ${activeTab === tab.id ? "var(--accent)" : "transparent"}`,
                  color: activeTab === tab.id ? "var(--accent-light)" : "var(--text-muted)",
                  textShadow: activeTab === tab.id ? "0 0 10px rgba(108, 99, 255, 0.5)" : "none",
                  boxShadow: activeTab === tab.id ? "inset 0 -4px 10px -4px rgba(108, 99, 255, 0.4)" : "none",
                  fontSize: "0.75rem",
                  fontWeight: activeTab === tab.id ? 700 : 500,
                  cursor: "pointer",
                  transition: "all 0.2s",
                  whiteSpace: "nowrap",
                }}
              >
                {tab.icon}
                {tab.label}
                {tab.id === "ai" && aiFilteredIds !== null && (
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      background: "var(--teal)",
                      display: "inline-block",
                    }}
                  />
                )}
              </button>
            ))}
          </div>

          {/* ── Tab: Venues ── */}
          {activeTab === "venues" && (
            <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden" }}>
              {redirectedCityName && (
                <div
                  className="glass"
                  style={{
                    margin: "0.875rem 0.875rem 0 0.875rem",
                    padding: "10px 14px",
                    borderRadius: "10px",
                    border: "1px solid rgba(245,158,11,0.3)",
                    background: "rgba(245,158,11,0.06)",
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "8px",
                    fontSize: "0.75rem",
                    color: "#f59e0b",
                  }}
                >
                  <span style={{ fontSize: "14px" }}>⚠️</span>
                  <div>
                    <strong style={{ display: "block", marginBottom: "2px" }}>Rural / Underserved Location</strong>
                    No nearby workspaces found. Automatically showing results centered in the nearest town: <strong>{redirectedCityName}</strong>.
                  </div>
                </div>
              )}
              <FilterBar
                active={filters}
                onChange={handleFiltersChange}
                radius={radius}
                onRadiusChange={handleRadiusChange}
                total={displayedVenues.length}
              />
              <VenueList
                venues={displayedVenues}
                loading={venuesLoading}
                error={venuesError}
                selectedId={selectedVenue?.id ?? null}
                userLocation={geo.location || mapCenter}
                onSelect={handleVenueSelect}
                onRoute={handleRoute}
                favorites={favorites}
                onToggleFavorite={handleToggleFavorite}
                ratings={ratings}
                onRate={handleRate}
              />
            </div>
          )}

          {/* ── Tab: AI Chat ── */}
          {activeTab === "ai" && (
            <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
              <AIAssistant
                venues={venues}
                onSelectVenue={handleVenueSelect}
                onFilterRecommended={setAiFilteredIds}
                onNavigate={handleRoute}
                userLocation={geo.location}
              />
            </div>
          )}

          {/* ── Tab: Dashboard ── */}
          {activeTab === "dashboard" && (
            <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
              <DashboardView
                venues={venues}
                onSelectVenue={(v) => {
                  handleVenueSelect(v);
                  setActiveTab("venues");
                }}
                onSearchQuery={(q) => {
                  handleSearch(q);
                  setActiveTab("venues");
                }}
                favorites={favorites}
                onToggleFavorite={handleToggleFavorite}
              />
            </div>
          )}
        </div>

        {/* Sidebar toggle */}
        <button
          id="sidebar-toggle-btn"
          onClick={() => setSidebarOpen((o) => !o)}
          style={{
            position: "absolute",
            left: sidebarOpen ? 370 : 0,
            top: "50%",
            transform: "translateY(-50%)",
            width: 20,
            height: 52,
            borderRadius: "0 8px 8px 0",
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
            borderLeft: "none",
            color: "var(--text-muted)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            zIndex: 20,
            transition: "left 0.3s cubic-bezier(0.4,0,0.2,1)",
          }}
        >
          {sidebarOpen ? <ChevronLeft size={13} /> : <ChevronRight size={13} />}
        </button>

        {/* ── Map area ── */}
        <div style={{ flex: 1, position: "relative" }}>
          <MapView
            center={mapCenter}
            venues={displayedVenues}
            selectedVenue={selectedVenue}
            userLocation={geo.location ?? manualStart ?? undefined}
            route={route}
            routeMode={routeMode}
            routeVenue={routeVenue}
            onVenueClick={handleMarkerClick}
            onGetDirections={handleGetDirections}
            onClearRoute={handleCloseRoute}
            onModeChange={handleModeChange}
            onManualStartChange={handleManualStartChange}
            manualStartName={manualStartName}
          />

          {venuesLoading && (
            <div
              className="glass"
              style={{
                position: "absolute",
                top: "1rem",
                left: "50%",
                transform: "translateX(-50%)",
                zIndex: 999,
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "8px 16px",
                borderRadius: "12px",
                boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
                pointerEvents: "none",
              }}
            >
              <Loader2 size={16} color="var(--accent)" className="animate-spin-slow" />
              <span style={{ fontSize: "0.8rem", color: "var(--text-primary)", fontWeight: 500 }}>
                Updating map data...
              </span>
            </div>
          )}

          {/* ── Weather Widget for selected venue ── */}
          {selectedVenue && (
            <div
              style={{
                position: "absolute",
                top: "1rem",
                left: "1rem",
                width: 280,
                zIndex: 500,
              }}
            >
              <WeatherWidget lat={selectedVenue.lat} lng={selectedVenue.lng} />
            </div>
          )}

          {/* Geolocation error */}
          {geo.error && (
            <div
              className="glass"
              style={{
                position: "absolute",
                bottom: "1rem",
                left: "50%",
                transform: "translateX(-50%)",
                padding: "0.65rem 1.1rem",
                borderRadius: "var(--radius-md)",
                fontSize: "0.8rem",
                color: "#fca5a5",
                border: "1px solid rgba(244,63,94,0.3)",
                background: "rgba(244,63,94,0.08)",
                whiteSpace: "nowrap",
                zIndex: 500,
              }}
            >
              ⚠️ {geo.error} — Use the search bar to find a location
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
