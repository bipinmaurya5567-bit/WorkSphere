"use client";
import { useEffect, useState } from "react";
import { Cloud, Sun, AlertTriangle, Clock, RefreshCw } from "lucide-react";

interface WeatherData {
  temp: number;
  description: string;
  icon: string;
  city: string;
  warning?: string | null;
  bestTime?: string;
  adverse?: boolean;
}

interface WeatherWidgetProps {
  lat: number;
  lng: number;
}

export default function WeatherWidget({ lat, lng }: WeatherWidgetProps) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchWeather = async () => {
      setLoading(true);
      setError(false);
      try {
        const response = await fetch(`/api/weather?lat=${lat}&lng=${lng}`);
        if (!response.ok) throw new Error("Failed to fetch weather");
        const data = await response.json();
        setWeather(data);
      } catch (err) {
        console.error("Error fetching weather:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, [lat, lng]);

  if (loading) {
    return (
      <div
        className="glass"
        style={{
          padding: "0.75rem 1rem",
          borderRadius: "var(--radius-md)",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          color: "var(--text-secondary)",
          fontSize: "0.78rem",
          border: "1px solid var(--border)",
        }}
      >
        <RefreshCw size={12} className="animate-spin-slow" />
        <span>Loading live weather insights...</span>
      </div>
    );
  }

  if (error || !weather) {
    return null; // Silent hide if error to avoid breaking layout
  }

  const iconUrl = `https://openweathermap.org/img/wn/${weather.icon}@2d.png`;

  return (
    <div
      className="glass"
      style={{
        padding: "0.85rem 1.1rem",
        borderRadius: "var(--radius-lg)",
        border: `1px solid ${weather.adverse ? "rgba(244,63,94,0.2)" : "var(--border)"}`,
        background: weather.adverse ? "rgba(244,63,94,0.02)" : "rgba(255,255,255,0.02)",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
      }}
    >
      {/* Current weather row */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {/* Weather Icon Box */}
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.03)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={iconUrl}
              alt={weather.description}
              style={{ width: "36px", height: "36px", objectFit: "contain" }}
              onError={(e) => {
                // Fallback to lucide cloud icon
                e.currentTarget.style.display = "none";
              }}
            />
          </div>
          <div>
            <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Live Weather ({weather.city})
            </div>
            <div style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-primary)", textTransform: "capitalize" }}>
              {weather.description}
            </div>
          </div>
        </div>

        <div style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--text-primary)", display: "flex", alignItems: "flex-start" }}>
          {weather.temp}
          <span style={{ fontSize: "0.7rem", fontWeight: 600, marginTop: "2px", color: "var(--accent-light)" }}>°C</span>
        </div>
      </div>

      {/* Warnings panel */}
      {weather.warning && (
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: "6px",
            background: "rgba(244,63,94,0.06)",
            border: "1px solid rgba(244,63,94,0.2)",
            borderRadius: "var(--radius-sm)",
            padding: "6px 10px",
            fontSize: "0.75rem",
            color: "#fca5a5",
            lineHeight: 1.3,
          }}
        >
          <AlertTriangle size={12} style={{ color: "#f43f5e", marginTop: "2px", flexShrink: 0 }} />
          <span>{weather.warning}</span>
        </div>
      )}

      {/* Best time to visit suggestion */}
      {weather.bestTime && (
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: "6px",
            background: "rgba(20,184,166,0.06)",
            border: "1px solid rgba(20,184,166,0.2)",
            borderRadius: "var(--radius-sm)",
            padding: "6px 10px",
            fontSize: "0.75rem",
            color: "#a7f3d0",
            lineHeight: 1.3,
          }}
        >
          <Clock size={12} style={{ color: "var(--teal)", marginTop: "2px", flexShrink: 0 }} />
          <div>
            <strong style={{ color: "var(--teal)", marginRight: "4px" }}>Schedule Recommendation:</strong>
            {weather.bestTime}
          </div>
        </div>
      )}
    </div>
  );
}
