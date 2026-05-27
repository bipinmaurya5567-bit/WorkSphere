// lib/osrm.ts
import { RouteInfo, RouteStep, RouteMode } from "@/types";

const OSRM_PROFILE: Record<RouteMode, string> = {
  driving: "driving",
  walking: "foot",
  cycling: "bike",
};

export async function fetchRoute(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
  mode: RouteMode = "driving"
): Promise<RouteInfo | null> {
  try {
    const profile = OSRM_PROFILE[mode] || "driving";
    const url = `https://router.project-osrm.org/route/v1/${profile}/${fromLng},${fromLat};${toLng},${toLat}?overview=full&geometries=geojson&steps=true`;
    const res = await fetch(url);

    if (!res.ok) throw new Error("OSRM API error");

    const data = await res.json();

    if (data.code !== "Ok" || !data.routes?.length) return null;

    const route = data.routes[0];
    const leg = route.legs[0];

    const steps: RouteStep[] = leg.steps.map((step: any) => ({
      instruction: step.maneuver?.instruction ?? formatManeuver(step.maneuver?.type, step.maneuver?.modifier, step.name),
      distance: step.distance,
      duration: step.duration,
      name: step.name ?? "",
    }));

    return {
      distance: route.distance,
      duration: route.duration,
      geometry: route.geometry,
      steps,
    };
  } catch (err) {
    console.error("OSRM fetch error:", err);
    return null;
  }
}

function formatManeuver(type: string, modifier: string, name: string): string {
  if (type === "depart") return `Head towards ${name || "destination"}`;
  if (type === "arrive") return "You have arrived at your destination";
  if (type === "turn") return `Turn ${modifier} onto ${name || "road"}`;
  if (type === "continue") return `Continue on ${name || "road"}`;
  if (type === "roundabout") return `Enter roundabout`;
  return `${type ?? "Continue"} ${modifier ?? ""}`.trim();
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

export function formatDuration(seconds: number): string {
  const mins = Math.round(seconds / 60);
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${m}m`;
}
