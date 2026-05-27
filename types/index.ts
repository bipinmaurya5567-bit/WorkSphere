// types/index.ts

export interface Venue {
  id: string;
  name: string;
  category: "cafe" | "library" | "coworking" | "other";
  lat: number;
  lng: number;
  address?: string;
  distance?: number; // in meters
  imageUrl?: string;
  tags?: Record<string, string>;
  openingHours?: string;
  website?: string;
  phone?: string;
  rating?: number;
}

export interface RouteInfo {
  distance: number; // meters
  duration: number; // seconds
  geometry: {
    coordinates: [number, number][];
    type: string;
  };
  steps: RouteStep[];
}

export interface RouteStep {
  instruction: string;
  distance: number;
  duration: number;
  name: string;
}

export interface SearchState {
  query: string;
  location: [number, number] | null;
  radius: number;
  filters: VenueFilter[];
}

export type VenueFilter = "cafe" | "library" | "coworking";

export interface UnsplashPhoto {
  id: string;
  urls: {
    small: string;
    regular: string;
    thumb: string;
  };
  alt_description: string;
  user: {
    name: string;
  };
}

export interface WeatherData {
  temp: number;
  description: string;
  icon: string;
  city: string;
}

export type RouteMode = "driving" | "walking" | "cycling";
