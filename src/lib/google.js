// Reads the answer of the Google Places API (New). No network access here, so it is easy to test.
const web = (v, host) => { try { const u = new URL(v); return u.protocol === "https:" && host.test(u.hostname) ? u.href : ""; } catch { return ""; } };
const google = /(^|\.)google\.(com|co\.in)$/, photos = /^lh\d\.googleusercontent\.com$/;

/** { rating, count, href, reviews } or null. Reviews stay as Google sends them: same words, same order, none left out because of its rating. */
export function readPlace(p) {
  const rating = Number(p?.rating), count = Number(p?.userRatingCount);
  if (!(rating >= 1 && rating <= 5) || !Number.isInteger(count) || count < 1) return null;
  const reviews = (Array.isArray(p.reviews) ? p.reviews : []).map((r, i) => ({
    id: String(r?.name || i), name: String(r?.authorAttribution?.displayName || "Google user"), href: web(r?.authorAttribution?.uri, google), photo: web(r?.authorAttribution?.photoUri, photos),
    rating: Math.round(Number(r?.rating)) || 0, text: String(r?.originalText?.text || r?.text?.text || ""), when: String(r?.relativePublishTimeDescription || ""),
  })).filter((r) => r.rating >= 1 && r.rating <= 5);
  return { rating, count, href: web(p.googleMapsUri, google), reviews };
}
