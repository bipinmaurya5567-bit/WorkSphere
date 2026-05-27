"use client";
import { useState } from "react";
import Image from "next/image";
import { MapPin, Clock, Navigation, ExternalLink, Coffee, BookOpen, Building2, HelpCircle, Heart, Star } from "lucide-react";
import { Venue } from "@/types";
import { formatDistance } from "@/lib/osrm";
import { getFallbackImage } from "@/lib/unsplash";

interface VenueCardProps {
  venue: Venue;
  selected: boolean;
  onSelect: (v: Venue) => void;
  onRoute: (v: Venue) => void;
  favorited?: boolean;
  onToggleFavorite?: (v: Venue) => void;
  personalRating?: number;
  onRate?: (v: Venue, rating: number) => void;
}

const categoryMeta: Record<string, { icon: any; label: string; badgeClass: string }> = {
  cafe:      { icon: Coffee,    label: "Cafe",       badgeClass: "badge-cafe" },
  library:   { icon: BookOpen,  label: "Library",    badgeClass: "badge-library" },
  coworking: { icon: Building2, label: "Coworking",  badgeClass: "badge-coworking" },
  other:     { icon: HelpCircle, label: "Other",     badgeClass: "badge-other" },
};

export default function VenueCard({
  venue,
  selected,
  onSelect,
  onRoute,
  favorited = false,
  onToggleFavorite,
  personalRating = 0,
  onRate,
}: VenueCardProps) {
  const meta = categoryMeta[venue.category] ?? categoryMeta.other;
  const img = venue.imageUrl ?? getFallbackImage(venue.category);
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  return (
    <div
      className={`venue-card ${selected ? "selected" : ""}`}
      onClick={() => onSelect(venue)}
      id={`venue-card-${venue.id}`}
    >
      {/* Image */}
      <div style={{ position: "relative", height: 140, overflow: "hidden" }}>
        <img
          src={img}
          alt={venue.name}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transition: "transform 0.4s ease",
          }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLImageElement).style.transform = "scale(1.05)")}
          onMouseLeave={(e) => ((e.currentTarget as HTMLImageElement).style.transform = "scale(1)")}
        />
        {/* Gradient overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to top, rgba(10,10,15,0.8) 0%, transparent 60%)",
          }}
        />
        {/* Badge */}
        <div style={{ position: "absolute", top: 10, left: 10 }}>
          <span className={`badge ${meta.badgeClass}`}>
            <meta.icon size={10} />
            {meta.label}
          </span>
        </div>

        {/* Favorite toggle heart icon */}
        {onToggleFavorite && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(venue);
            }}
            style={{
              position: "absolute",
              top: 10,
              right: 10,
              width: 28,
              height: 28,
              borderRadius: "50%",
              background: "rgba(0,0,0,0.5)",
              backdropFilter: "blur(4px)",
              border: "1px solid rgba(255,255,255,0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              transition: "all 0.2s",
              color: favorited ? "var(--rose)" : "rgba(255,255,255,0.8)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.1)";
              e.currentTarget.style.background = "rgba(0,0,0,0.7)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
              e.currentTarget.style.background = "rgba(0,0,0,0.5)";
            }}
          >
            <Heart size={14} fill={favorited ? "var(--rose)" : "none"} />
          </button>
        )}

        {/* Distance */}
        {venue.distance !== undefined && (
          <div
            style={{
              position: "absolute",
              bottom: 10,
              left: 10,
              background: "rgba(0,0,0,0.6)",
              backdropFilter: "blur(8px)",
              padding: "3px 10px",
              borderRadius: 99,
              fontSize: "0.75rem",
              color: "#fff",
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <MapPin size={11} />
            {formatDistance(venue.distance)}
          </div>
        )}
      </div>

      {/* Body */}
      <div style={{ padding: "0.875rem 1rem" }}>
        <h3
          style={{
            fontSize: "0.95rem",
            fontWeight: 700,
            marginBottom: "0.375rem",
            color: "var(--text-primary)",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {venue.name}
        </h3>

        {venue.address && venue.address !== "Address unavailable" && (
          <p
            style={{
              fontSize: "0.78rem",
              color: "var(--text-muted)",
              marginBottom: "0.5rem",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <MapPin size={11} />
            {venue.address}
          </p>
        )}

        {venue.openingHours && (
          <p
            style={{
              fontSize: "0.75rem",
              color: "var(--text-secondary)",
              marginBottom: "0.5rem",
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <Clock size={11} />
            {venue.openingHours.length > 30
              ? venue.openingHours.substring(0, 30) + "…"
              : venue.openingHours}
          </p>
        )}

        {/* Rating Stars Bar */}
        {onRate && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
              marginBottom: "0.75rem",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 500 }}>
              Your Rating:
            </span>
            <div style={{ display: "flex", gap: 2 }}>
              {[1, 2, 3, 4, 5].map((star) => {
                const filled = hoverRating !== null ? star <= hoverRating : star <= personalRating;
                return (
                  <button
                    key={star}
                    onClick={() => onRate(venue, star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(null)}
                    style={{
                      background: "transparent",
                      border: "none",
                      padding: 0,
                      cursor: "pointer",
                      color: filled ? "var(--amber)" : "rgba(255,255,255,0.15)",
                      transition: "color 0.15s ease",
                    }}
                  >
                    <Star size={13} fill={filled ? "var(--amber)" : "none"} />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem" }}>
          <button
            id={`route-btn-${venue.id}`}
            onClick={(e) => {
              e.stopPropagation();
              onRoute(venue);
            }}
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              padding: "0.55rem",
              borderRadius: "var(--radius-sm)",
              background: "linear-gradient(135deg, var(--accent), var(--teal))",
              border: "none",
              color: "#fff",
              fontSize: "0.8rem",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) =>
              ((e.currentTarget as HTMLButtonElement).style.opacity = "0.85")
            }
            onMouseLeave={(e) =>
              ((e.currentTarget as HTMLButtonElement).style.opacity = "1")
            }
          >
            <Navigation size={13} />
            Directions
          </button>

          {venue.website && (
            <a
              href={venue.website}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "0.55rem 0.75rem",
                borderRadius: "var(--radius-sm)",
                background: "transparent",
                border: "1px solid var(--border)",
                color: "var(--text-muted)",
                cursor: "pointer",
                transition: "all 0.2s",
                textDecoration: "none",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.borderColor = "var(--accent)";
                (e.currentTarget as HTMLAnchorElement).style.color = "var(--accent-light)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.borderColor = "var(--border)";
                (e.currentTarget as HTMLAnchorElement).style.color = "var(--text-muted)";
              }}
            >
              <ExternalLink size={13} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
