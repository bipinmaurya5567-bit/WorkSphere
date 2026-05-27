"use client";
import { useState, useEffect, useRef } from "react";

interface GeolocationState {
  location: [number, number] | null;
  error: string | null;
  loading: boolean;
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    location: null,
    error: null,
    loading: false,
  });
  const watchIdRef = useRef<number | null>(null);

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setState((s) => ({ ...s, error: "Geolocation is not supported" }));
      return;
    }
    setState((s) => ({ ...s, loading: true, error: null }));

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setState({
          location: [pos.coords.latitude, pos.coords.longitude],
          error: null,
          loading: false,
        });
      },
      (err) => {
        setState({ location: null, error: err.message, loading: false });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  useEffect(() => {
    requestLocation();
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  return { ...state, requestLocation };
}
