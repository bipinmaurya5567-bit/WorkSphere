"use client";
import { Map, Navigation, Filter, Wifi, Clock, Star } from "lucide-react";

const features = [
  {
    icon: Map,
    color: "#8b5cf6",
    title: "Interactive Live Map",
    description:
      "Explore a fully interactive OpenStreetMap powered by Leaflet.js with thousands of workspace venues rendered as live markers.",
  },
  {
    icon: Navigation,
    color: "#14b8a6",
    title: "Real Road Routing",
    description:
      "Get turn-by-turn driving directions via the OSRM routing engine — real roads, real distances, real timing.",
  },
  {
    icon: Filter,
    color: "#f59e0b",
    title: "Smart Filters",
    description:
      "Filter by cafes, libraries, and coworking spaces. Instantly update the map to show only what matters to you.",
  },
  {
    icon: Wifi,
    color: "#f43f5e",
    title: "Overpass API Data",
    description:
      "Venue data sourced from OpenStreetMap via the Overpass API — always fresh, always accurate.",
  },
  {
    icon: Clock,
    color: "#a78bfa",
    title: "Distance & ETA",
    description:
      "Know exactly how far each workspace is and how long it'll take to get there before you leave.",
  },
  {
    icon: Star,
    color: "#10b981",
    title: "Venue Imagery",
    description:
      "Beautiful venue images sourced from the Unsplash API to give you a feel for each space before you arrive.",
  },
];

export default function FeaturesSection() {
  return (
    <section
      id="features"
      style={{ padding: "6rem 1.5rem", maxWidth: 1200, margin: "0 auto" }}
    >
      {/* Section header */}
      <div style={{ textAlign: "center", marginBottom: "4rem" }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "5px 16px",
            borderRadius: 99,
            background: "rgba(139,92,246,0.12)",
            border: "1px solid rgba(139,92,246,0.25)",
            color: "#a78bfa",
            fontSize: "0.78rem",
            fontWeight: 600,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            marginBottom: "1rem",
          }}
        >
          Features
        </div>
        <h2
          style={{
            fontSize: "clamp(1.75rem, 4vw, 2.75rem)",
            fontWeight: 800,
            marginBottom: "1rem",
            letterSpacing: "-0.02em",
          }}
        >
          Everything you need to{" "}
          <span className="gradient-text">work anywhere</span>
        </h2>
        <p style={{ color: "var(--text-secondary)", maxWidth: 520, margin: "0 auto", lineHeight: 1.7 }}>
          WorkSphere combines real-time mapping, live venue data, and intelligent
          routing into one seamless experience.
        </p>
      </div>

      {/* Feature grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "1.5rem",
        }}
      >
        {features.map((f, i) => (
          <FeatureCard key={f.title} {...f} delay={i * 100} />
        ))}
      </div>
    </section>
  );
}

function FeatureCard({
  icon: Icon,
  color,
  title,
  description,
  delay,
}: {
  icon: any;
  color: string;
  title: string;
  description: string;
  delay: number;
}) {
  return (
    <div
      className="glass glass-hover"
      style={{
        padding: "1.75rem",
        borderRadius: "var(--radius-lg)",
        cursor: "default",
        animationDelay: `${delay}ms`,
        transition: "all 0.3s ease",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLDivElement).style.transform = "translateY(-4px)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
      }}
    >
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: 12,
          background: `${color}18`,
          border: `1px solid ${color}30`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: "1.25rem",
        }}
      >
        <Icon size={22} color={color} />
      </div>
      <h3
        style={{
          fontSize: "1.05rem",
          fontWeight: 700,
          marginBottom: "0.625rem",
          color: "var(--text-primary)",
        }}
      >
        {title}
      </h3>
      <p
        style={{
          fontSize: "0.9rem",
          color: "var(--text-secondary)",
          lineHeight: 1.65,
        }}
      >
        {description}
      </p>
    </div>
  );
}
