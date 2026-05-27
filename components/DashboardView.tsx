"use client";
import { useEffect, useState } from "react";
import { Heart, Search, Star, Settings, Check, Sparkles, MapPin, Coffee, BookOpen, Briefcase } from "lucide-react";
import { Venue } from "@/types";

interface DashboardViewProps {
  venues: Venue[];
  onSelectVenue: (v: Venue) => void;
  onSearchQuery: (query: string) => void;
  favorites: any[];
  onToggleFavorite: (v: Venue) => void;
}

export default function DashboardView({
  venues,
  onSelectVenue,
  onSearchQuery,
  favorites,
  onToggleFavorite,
}: DashboardViewProps) {
  const [history, setHistory] = useState<any[]>([]);
  const [ratings, setRatings] = useState<any[]>([]);
  const [preferences, setPreferences] = useState({
    default_radius: 2000,
    default_filters: ["cafe", "library", "coworking"],
  });
  const [loading, setLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Fetch all user dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const [historyRes, ratingsRes, prefRes] = await Promise.all([
          fetch("/api/history"),
          fetch("/api/ratings"),
          fetch("/api/preferences"),
        ]);

        if (historyRes.ok) setHistory(await historyRes.json());
        if (ratingsRes.ok) setRatings(await ratingsRes.json());
        if (prefRes.ok) setPreferences(await prefRes.json());
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [favorites]);

  const handleSavePreferences = async () => {
    try {
      const response = await fetch("/api/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          defaultRadius: preferences.default_radius,
          defaultFilters: preferences.default_filters,
        }),
      });

      if (response.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error("Error saving preferences:", err);
    }
  };

  const handleFilterToggle = (category: string) => {
    setPreferences((prev) => {
      const filters = prev.default_filters.includes(category)
        ? prev.default_filters.filter((f) => f !== category)
        : [...prev.default_filters, category];
      return { ...prev, default_filters: filters };
    });
  };

  // Generate simple smart recommendations based on user history and favorites
  const getPersonalizedRecommendations = (): Venue[] => {
    if (!venues || venues.length === 0) return [];
    
    // Sort venues based on user favorites categories
    const favCategories = favorites.map((f) => f.category);
    const mostSavedCategory = favCategories.length > 0
      ? favCategories.reduce((a, b, i, arr) => arr.filter(v => v === a).length >= arr.filter(v => v === b).length ? a : b)
      : null;

    return venues
      .filter((v) => {
        // Exclude already favorited venues
        const isFavorited = favorites.some((f) => f.venue_id === v.id);
        if (isFavorited) return false;

        // If user has a favorite category, prioritize it
        if (mostSavedCategory) {
          return v.category === mostSavedCategory;
        }
        
        return true;
      })
      .slice(0, 3);
  };

  const recommendedVenues = getPersonalizedRecommendations();

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        background: "var(--bg-secondary)",
        padding: "1.25rem",
        overflowY: "auto",
        gap: "1.5rem",
      }}
    >
      {/* Title */}
      <div>
        <h2 style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--text-primary)", margin: 0 }}>
          Your Dashboard
        </h2>
        <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", margin: 0 }}>
          Personalized workspaces, search history, and settings
        </p>
      </div>

      {/* Favorites Section */}
      <div>
        <h3 style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: 6, marginBottom: "0.5rem" }}>
          <Heart size={13} style={{ color: "var(--rose)" }} />
          Saved Workspaces ({favorites.length})
        </h3>
        {favorites.length === 0 ? (
          <div className="glass" style={{ padding: "1rem", borderRadius: "var(--radius-md)", textAlign: "center", color: "var(--text-muted)", fontSize: "0.78rem" }}>
            No saved places yet. Click the heart icon on any venue to save it!
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {favorites.map((fav) => (
              <div
                key={fav.id}
                onClick={() => onSelectVenue({
                  id: fav.venue_id,
                  name: fav.name,
                  category: fav.category as any,
                  lat: fav.lat,
                  lng: fav.lng,
                  address: fav.address,
                })}
                className="glass glass-hover"
                style={{
                  padding: "10px 12px",
                  borderRadius: "var(--radius-md)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <div style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--text-primary)" }}>{fav.name}</div>
                  <div style={{ fontSize: "0.7rem", color: "var(--text-secondary)" }}>{fav.address || "Address unavailable"}</div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite({
                      id: fav.venue_id,
                      name: fav.name,
                      category: fav.category as any,
                      lat: fav.lat,
                      lng: fav.lng,
                      address: fav.address,
                    });
                  }}
                  style={{ background: "transparent", border: "none", cursor: "pointer", padding: 4 }}
                >
                  <Heart size={14} fill="var(--rose)" color="var(--rose)" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Personalized Recommendations Section */}
      {recommendedVenues.length > 0 && (
        <div>
          <h3 style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: 6, marginBottom: "0.5rem" }}>
            <Sparkles size={13} style={{ color: "var(--teal)" }} />
            AI Dynamic Picks
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {recommendedVenues.map((rec) => (
              <div
                key={rec.id}
                onClick={() => onSelectVenue(rec)}
                className="glass glass-hover"
                style={{
                  padding: "10px 12px",
                  borderRadius: "var(--radius-md)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <div style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--text-primary)" }}>{rec.name}</div>
                  <div style={{ fontSize: "0.7rem", color: "var(--text-secondary)" }}>
                    {rec.category === "cafe" && "☕ Recommended Cafe Spot"}
                    {rec.category === "library" && "📚 Recommended Library Study"}
                    {rec.category === "coworking" && "💼 Recommended Hotdesk Spot"}
                  </div>
                </div>
                <MapPin size={13} style={{ color: "var(--teal)" }} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search History Section */}
      <div>
        <h3 style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: 6, marginBottom: "0.5rem" }}>
          <Search size={13} style={{ color: "var(--accent-light)" }} />
          Recent Searches
        </h3>
        {history.length === 0 ? (
          <div className="glass" style={{ padding: "0.75rem", borderRadius: "var(--radius-md)", textAlign: "center", color: "var(--text-muted)", fontSize: "0.78rem" }}>
            No recent searches.
          </div>
        ) : (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {history.slice(0, 5).map((item) => (
              <button
                key={item.id}
                onClick={() => onSearchQuery(item.query)}
                className="glass glass-hover"
                style={{
                  padding: "6px 12px",
                  borderRadius: 99,
                  border: "1px solid var(--border)",
                  fontSize: "0.75rem",
                  color: "var(--text-secondary)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <Search size={10} />
                {item.query}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Preferences & Settings */}
      <div className="glass" style={{ padding: "1.1rem", borderRadius: "var(--radius-lg)", border: "1px solid var(--border)" }}>
        <h3 style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: 6, marginBottom: "0.85rem" }}>
          <Settings size={13} style={{ color: "var(--text-secondary)" }} />
          Search Preferences
        </h3>

        {/* Radius control */}
        <div style={{ marginBottom: "1rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: 4 }}>
            <span>Default Range:</span>
            <span style={{ fontWeight: 600, color: "var(--accent-light)" }}>{preferences.default_radius / 1000} km</span>
          </div>
          <input
            type="range"
            min="500"
            max="5000"
            step="500"
            value={preferences.default_radius}
            onChange={(e) => setPreferences((p) => ({ ...p, default_radius: parseInt(e.target.value) }))}
            style={{ width: "100%", accentColor: "var(--accent)" }}
          />
        </div>

        {/* Filters control */}
        <div style={{ marginBottom: "1.25rem" }}>
          <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: 6 }}>
            Default Categories:
          </div>
          <div style={{ display: "flex", gap: "6px" }}>
            {[
              { id: "cafe", emoji: "☕", label: "Cafe" },
              { id: "library", emoji: "📚", label: "Library" },
              { id: "coworking", emoji: "💼", label: "Office" },
            ].map((cat) => {
              const isActive = preferences.default_filters.includes(cat.id);
              return (
                <button
                  key={cat.id}
                  onClick={() => handleFilterToggle(cat.id)}
                  style={{
                    flex: 1,
                    padding: "6px 4px",
                    borderRadius: "8px",
                    border: `1px solid ${isActive ? "var(--accent)" : "var(--border)"}`,
                    background: isActive ? "rgba(139,92,246,0.12)" : "rgba(255,255,255,0.02)",
                    color: isActive ? "var(--accent-light)" : "var(--text-secondary)",
                    fontSize: "0.72rem",
                    fontWeight: isActive ? 600 : 500,
                    cursor: "pointer",
                    transition: "all 0.2s",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 3,
                  }}
                >
                  <span>{cat.emoji}</span>
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handleSavePreferences}
          style={{
            width: "100%",
            padding: "8px",
            background: saveSuccess ? "var(--teal)" : "linear-gradient(135deg, var(--accent) 0%, var(--accent-dark) 100%)",
            color: "#fff",
            fontWeight: 600,
            fontSize: "0.8rem",
            border: "none",
            borderRadius: "var(--radius-md)",
            cursor: "pointer",
            transition: "all 0.3s ease",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
          }}
        >
          {saveSuccess ? (
            <>
              <Check size={12} />
              Saved Defaults!
            </>
          ) : (
            "Save Default Settings"
          )}
        </button>
      </div>
    </div>
  );
}
