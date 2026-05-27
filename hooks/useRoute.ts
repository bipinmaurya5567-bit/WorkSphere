"use client";
import { useState, useCallback } from "react";
import { RouteInfo, RouteMode } from "@/types";
import { fetchRoute } from "@/lib/osrm";

export function useRoute() {
  const [route, setRoute] = useState<RouteInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getRoute = useCallback(
    async (fromLat: number, fromLng: number, toLat: number, toLng: number, mode: RouteMode = "driving") => {
      setLoading(true);
      setError(null);
      try {
        const result = await fetchRoute(fromLat, fromLng, toLat, toLng, mode);
        if (!result) throw new Error("No route found");
        setRoute(result);
      } catch (err: any) {
        setError(err.message ?? "Route fetch failed");
        setRoute(null);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const clearRoute = useCallback(() => {
    setRoute(null);
    setError(null);
  }, []);

  return { route, loading, error, getRoute, clearRoute };
}
