"use client";
import { RouteInfo, RouteMode } from "@/types";
import { formatDistance, formatDuration } from "@/lib/osrm";
import { Navigation, Clock, MapPin, X, ChevronRight, Loader2 } from "lucide-react";

interface RoutePanelProps {
  route: RouteInfo | null;
  loading: boolean;
  venueName: string | null;
  onClose: () => void;
  activeMode: RouteMode;
  onModeChange: (mode: RouteMode) => void;
  onClear: () => void;
}

export default function RoutePanel({
  route,
  loading,
  venueName,
  onClose,
  activeMode,
  onModeChange,
  onClear,
}: RoutePanelProps) {
  if (!loading && !route) return null;

  return (
    <div
      className="glass"
      style={{
        position: "absolute",
        bottom: "1.25rem",
        left: "50%",
        transform: "translateX(-50%)",
        width: "min(500px, calc(100vw - 2rem))",
        borderRadius: "var(--radius-lg)",
        overflow: "hidden",
        zIndex: 1000,
        boxShadow: "0 16px 48px rgba(0,0,0,0.6)",
        animation: "fadeInUp 0.35s ease",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "1rem 1.25rem",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, rgba(108,99,255,0.12), rgba(0,212,255,0.08))",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: "linear-gradient(135deg, var(--accent), var(--teal))",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Navigation size={17} color="#fff" />
          </div>
          <div>
            <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Route to</p>
            <p
              style={{
                fontSize: "0.95rem",
                fontWeight: 700,
                maxWidth: 240,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {venueName ?? "Destination"}
            </p>
          </div>
        </div>
        <button
          id="close-route-panel"
          onClick={onClose}
          style={{
            background: "rgba(255,255,255,0.07)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            width: 32,
            height: 32,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            color: "var(--text-secondary)",
            transition: "all 0.2s",
          }}
          onMouseEnter={(e) =>
            ((e.currentTarget as HTMLButtonElement).style.background = "rgba(244,63,94,0.15)")
          }
          onMouseLeave={(e) =>
            ((e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.07)")
          }
        >
          <X size={15} />
        </button>
      </div>

      {/* Mode Selector */}
      <div
        style={{
          display: "flex",
          background: "rgba(255, 255, 255, 0.03)",
          borderBottom: "1px solid var(--border)",
          padding: "8px",
          gap: "8px",
        }}
      >
        {(["driving", "walking", "cycling"] as RouteMode[]).map((m) => {
          const isActive = m === activeMode;
          const icon = m === "driving" ? "🚗" : m === "walking" ? "🚶" : "🚴";
          const label = m.charAt(0).toUpperCase() + m.slice(1);
          return (
            <button
              key={m}
              onClick={() => onModeChange(m)}
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
                padding: "8px 12px",
                borderRadius: "8px",
                border: isActive ? "1px solid var(--accent)" : "1px solid transparent",
                background: isActive ? "rgba(108, 99, 255, 0.15)" : "transparent",
                color: isActive ? "var(--text-primary)" : "var(--text-muted)",
                fontSize: "0.8rem",
                fontWeight: 600,
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              <span>{icon}</span>
              {label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div
          style={{
            padding: "2rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.75rem",
            color: "var(--text-muted)",
          }}
        >
          <Loader2 size={20} color="var(--accent)" className="animate-spin-slow" />
          Calculating route…
        </div>
      ) : route ? (
        <>
          {/* Summary stats */}
          <div
            style={{
              display: "flex",
              gap: "0",
              borderBottom: "1px solid var(--border)",
            }}
          >
            <StatBox
              icon={<MapPin size={16} color="var(--accent)" />}
              label="Distance"
              value={formatDistance(route.distance)}
            />
            <div style={{ width: 1, background: "var(--border)" }} />
            <StatBox
              icon={<Clock size={16} color="var(--teal)" />}
              label="Duration"
              value={formatDuration(route.duration)}
            />
          </div>

          {/* Steps */}
          {route.steps.length > 0 && (
            <div style={{ maxHeight: 180, overflowY: "auto", padding: "0.75rem 1rem" }}>
              {route.steps
                .filter((s) => s.instruction)
                .map((step, i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      gap: "0.75rem",
                      alignItems: "flex-start",
                      padding: "0.5rem 0",
                      borderBottom:
                        i < route.steps.length - 1
                          ? "1px solid rgba(255,255,255,0.04)"
                          : "none",
                    }}
                  >
                    <div
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: "50%",
                        background: "rgba(108, 99, 255, 0.15)",
                        border: "1px solid rgba(108, 99, 255, 0.3)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        marginTop: 1,
                      }}
                    >
                      <ChevronRight size={11} color="var(--accent)" />
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: "0.82rem", color: "var(--text-primary)", lineHeight: 1.4 }}>
                        {step.instruction}
                      </p>
                      <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: 2 }}>
                        {formatDistance(step.distance)}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* Footer Action */}
          <div
            style={{
              padding: "10px 16px",
              borderTop: "1px solid var(--border)",
              display: "flex",
              justifyContent: "flex-end",
              background: "rgba(0, 0, 0, 0.2)",
            }}
          >
            <button
              onClick={onClear}
              style={{
                background: "rgba(244, 63, 94, 0.1)",
                border: "1px solid rgba(244, 63, 94, 0.2)",
                borderRadius: "8px",
                padding: "6px 14px",
                color: "#fda4af",
                fontSize: "0.78rem",
                fontWeight: 600,
                cursor: "pointer",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(244, 63, 94, 0.2)";
                e.currentTarget.style.borderColor = "rgba(244, 63, 94, 0.4)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(244, 63, 94, 0.1)";
                e.currentTarget.style.borderColor = "rgba(244, 63, 94, 0.2)";
              }}
            >
              Clear Route
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}

function StatBox({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 4,
        padding: "0.875rem",
      }}
    >
      {icon}
      <span style={{ fontSize: "1.2rem", fontWeight: 700 }}>{value}</span>
      <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>{label}</span>
    </div>
  );
}
