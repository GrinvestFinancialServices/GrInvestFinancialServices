import { checkReview, reviewLimits, topicsFor } from "@/lib/review";
import { query, tooMany } from "@/lib/server/db";
import { savePicture } from "@/lib/server/media";
import { readBody, reply, sameSite, visitor } from "@/lib/server/request";
import { getOffer } from "@/lib/server/settings";

// Receives reviews from the website. Nothing is public until an admin approves it.
export async function POST(request) {
  const type = request.headers.get("content-type") || "";
  if (!sameSite(request)) return reply(403, { error: "forbidden" });
  if (!type.startsWith("multipart/form-data")) return reply(415, { error: "bad_request" });
  try {
    // Count first: reading and redrawing a picture costs more than a text form.
    if (await tooMany(`review:${visitor(request.headers)}`, 5, 3_600_000) || await tooMany("review:all", 40, 3_600_000)) return reply(429, { error: "too_many" });
    const raw = await readBody(request, reviewLimits.photo + 20_000).catch(() => undefined);
    if (raw === null) return reply(413, { error: "invalid", errors: { photo: "Please choose a photo smaller than 3 MB." } });
    const form = await new Response(raw, { headers: { "Content-Type": type } }).formData().catch(() => null);
    if (!form) return reply(400, { error: "bad_request" });
    if (form.get("website")) return reply(200, { ok: true }); // hidden field that only bots fill in
    const { data, errors } = checkReview(Object.fromEntries(["name", "role", "topic", "rating", "text"].map((k) => [k, form.get(k)])), topicsFor(await getOffer()));
    if (form.get("consent") !== "on") errors.consent = "Please tick this box so we can publish your review.";
    const photo = form.get("photo"), hasPhoto = typeof photo === "object" && photo?.size > 0;
    if (hasPhoto && photo.size > reviewLimits.photo) errors.photo = "Please choose a photo smaller than 3 MB.";
    if (Object.keys(errors).length) return reply(422, { error: "invalid", errors });
    const id = hasPhoto ? await savePicture(Buffer.from(await photo.arrayBuffer()), { width: 400, height: 400 }) : null;
    if (hasPhoto && !id) return reply(422, { error: "invalid", errors: { photo: "Please choose a JPG, PNG or WebP photo." } });
    await query("INSERT INTO reviews (at,name,topic,rating,text,photo,role) VALUES (?,?,?,?,?,?,?)", [new Date().toISOString(), data.name, data.topic, data.rating, data.text, id, data.role]);
    return reply(200, { ok: true });
  } catch (e) {
    console.error("Review form failed.", e.message);
    return reply(503, { error: "unavailable" });
  }
}
