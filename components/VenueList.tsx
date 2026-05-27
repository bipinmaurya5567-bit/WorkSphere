"use client";
import { Venue } from "@/types";
import VenueCard from "./VenueCard";
import { MapPin, Loader2, SearchX } from "lucide-react";

interface VenueListProps {
  venues: Venue[];
  loading: boolean;
  error: string | null;
  selectedId: string | null;
  userLocation: [number, number] | null;
  onSelect: (v: Venue) => void;
  onRoute: (v: Venue) => void;
  favorites?: any[];
  onToggleFavorite?: (v: Venue) => void;
  ratings?: any[];
  onRate?: (v: Venue, rating: number) => void;
}

export default function VenueList({
  venues,
  loading,
  error,
  selectedId,
  userLocation,
  onSelect,
  onRoute,
  favorites = [],
  onToggleFavorite,
  ratings = [],
  onRate,
}: VenueListProps) {
  if (loading) {
    return (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "1rem",
          color: "var(--text-muted)",
          padding: "2rem",
        }}
      >
        <Loader2 size={32} color="var(--accent)" className="animate-spin-slow" />
        <p style={{ fontSize: "0.9rem" }}>Discovering workspaces…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "0.75rem",
          padding: "2rem",
          textAlign: "center",
        }}
      >
        <SearchX size={36} color="var(--rose)" />
        <p style={{ color: "var(--text-primary)", fontWeight: 600 }}>Something went wrong</p>
        <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>{error}</p>
      </div>
    );
  }

  if (!userLocation) {
    return (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "1rem",
          padding: "2rem",
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: "50%",
            background: "rgba(139,92,246,0.12)",
            border: "1px solid rgba(139,92,246,0.3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            animation: "pulse-glow 2s ease-in-out infinite",
          }}
        >
          <MapPin size={28} color="var(--accent)" />
        </div>
        <p style={{ fontWeight: 600, color: "var(--text-primary)" }}>
          Enable Location Access
        </p>
        <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", lineHeight: 1.6 }}>
          Allow location access or search for a city above to discover nearby workspaces.
        </p>
      </div>
    );
  }

  if (venues.length === 0) {
    return (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "0.75rem",
          padding: "2rem",
          textAlign: "center",
        }}
      >
        <SearchX size={36} color="var(--text-muted)" />
        <p style={{ fontWeight: 600, color: "var(--text-primary)" }}>No venues found</p>
        <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
          Try increasing the search radius or adjusting your filters.
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        flex: 1,
        overflowY: "auto",
        padding: "0.875rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.875rem",
      }}
    >
      {venues.map((venue) => {
        const isFavorited = favorites.some((f) => f.venue_id === venue.id);
        const userRating = ratings.find((r) => r.venue_id === venue.id)?.rating ?? 0;
        return (
          <VenueCard
            key={venue.id}
            venue={venue}
            selected={venue.id === selectedId}
            onSelect={onSelect}
            onRoute={onRoute}
            favorited={isFavorited}
            onToggleFavorite={onToggleFavorite}
            personalRating={userRating}
            onRate={onRate}
          />
        );
      })}
    </div>
  );
}
