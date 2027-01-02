import "server-only";
import { cache } from "react";
import { readPlace } from "@/lib/google";
import { getSettings } from "./settings";

/**
 * Rating and reviews of the Google Business Profile, or null. It needs GOOGLE_PLACES_API_KEY on the server and the Place ID in Website Settings > Google.
 * The answer is kept for one hour, which is at most about 740 requests in a month.
 */
export const getGoogle = cache(async () => {
  const key = process.env.GOOGLE_PLACES_API_KEY, { place } = await getSettings();
  if (!key || !place) return null;
  try {
    const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(place)}?languageCode=en`, { headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": "rating,userRatingCount,googleMapsUri,reviews" }, next: { revalidate: 3600 }, signal: AbortSignal.timeout(6000) });
    if (!res.ok) throw new Error(`Google answered ${res.status}`);
    return readPlace(await res.json());
  } catch (e) { console.error("Google reviews not loaded.", e.message); return null; }
});
