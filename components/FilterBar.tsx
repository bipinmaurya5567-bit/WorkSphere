"use client";
import { Coffee, BookOpen, Building2, SlidersHorizontal } from "lucide-react";
import { VenueFilter } from "@/types";

interface FilterBarProps {
  active: VenueFilter[];
  onChange: (filters: VenueFilter[]) => void;
  radius: number;
  onRadiusChange: (r: number) => void;
  total: number;
}

const FILTERS: { key: VenueFilter; label: string; icon: any; color: string }[] = [
  { key: "cafe",       label: "Cafes",      icon: Coffee,    color: "#f59e0b" },
  { key: "library",    label: "Libraries",  icon: BookOpen,  color: "#14b8a6" },
  { key: "coworking",  label: "Coworking",  icon: Building2, color: "#8b5cf6" },
];

const RADII = [500, 1000, 2000, 5000];

export default function FilterBar({
  active,
  onChange,
  radius,
  onRadiusChange,
  total,
}: FilterBarProps) {
  const toggle = (key: VenueFilter) => {
    if (active.includes(key)) {
      onChange(active.filter((f) => f !== key));
    } else {
      onChange([...active, key]);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "0.75rem",
        padding: "0.875rem 1rem",
        borderBottom: "1px solid var(--border)",
      }}
    >
      {/* Category filters */}
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
        <SlidersHorizontal size={15} color="var(--text-muted)" style={{ marginRight: 4 }} />
        {FILTERS.map((f) => {
          const isActive = active.includes(f.key);
          return (
            <button
              key={f.key}
              onClick={() => toggle(f.key)}
              className="filter-chip"
              style={{
                borderColor: isActive ? f.color : undefined,
                background: isActive ? `${f.color}18` : undefined,
                color: isActive ? f.color : undefined,
              }}
            >
              <f.icon size={13} />
              {f.label}
            </button>
          );
        })}

        {/* Result count */}
        {total > 0 && (
          <span
            style={{
              marginLeft: "auto",
              fontSize: "0.78rem",
              color: "var(--text-muted)",
              whiteSpace: "nowrap",
            }}
          >
            {total} found
          </span>
        )}
      </div>

      {/* Radius slider */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <span style={{ fontSize: "0.78rem", color: "var(--text-muted)", whiteSpace: "nowrap" }}>
          Radius
        </span>
        <div style={{ display: "flex", gap: "0.375rem" }}>
          {RADII.map((r) => (
            <button
              key={r}
              onClick={() => onRadiusChange(r)}
              style={{
                padding: "3px 10px",
                borderRadius: 99,
                border: `1px solid ${radius === r ? "var(--accent)" : "var(--border)"}`,
                background: radius === r ? "rgba(139,92,246,0.15)" : "transparent",
                color: radius === r ? "var(--accent-light)" : "var(--text-muted)",
                fontSize: "0.75rem",
                fontWeight: 500,
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              {r >= 1000 ? `${r / 1000}km` : `${r}m`}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
