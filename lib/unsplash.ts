// lib/unsplash.ts
import { UnsplashPhoto } from "@/types";

const UNSPLASH_BASE = "https://api.unsplash.com";
const ACCESS_KEY = process.env.NEXT_PUBLIC_UNSPLASH_ACCESS_KEY;

const categoryKeywords: Record<string, string> = {
  cafe: "coffee cafe cozy workspace",
  library: "library books reading quiet",
  coworking: "coworking office modern workspace",
  other: "workspace office work",
};

const photoCache: Record<string, string> = {};

export async function fetchVenueImage(
  category: string,
  venueName?: string
): Promise<string> {
  const cacheKey = `${category}-${venueName ?? ""}`;
  if (photoCache[cacheKey]) return photoCache[cacheKey];

  const query = categoryKeywords[category] ?? categoryKeywords.other;

  try {
    const url = `${UNSPLASH_BASE}/photos/random?query=${encodeURIComponent(query)}&orientation=landscape&client_id=${ACCESS_KEY}`;
    const res = await fetch(url);

    if (!res.ok) throw new Error("Unsplash API error");

    const photo: UnsplashPhoto = await res.json();
    const imageUrl = photo.urls.regular;
    photoCache[cacheKey] = imageUrl;
    return imageUrl;
  } catch {
    return getFallbackImage(category);
  }
}

export function getFallbackImage(category: string): string {
  const fallbacks: Record<string, string> = {
    cafe: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800",
    library: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=800",
    coworking: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800",
    other: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800",
  };
  return fallbacks[category] ?? fallbacks.other;
}
