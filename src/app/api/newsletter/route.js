import { cleanEmail } from "@/lib/newsletter";
import { label } from "@/lib/server/crypto";
import { tooMany } from "@/lib/server/db";
import { subscribe } from "@/lib/server/newsletter";
import { jsonRequest, reply, visitor } from "@/lib/server/request";

/** Subscribes an email address. It gets no newsletter before the link in our email was clicked. */
export async function POST(request) {
  const { body, error } = await jsonRequest(request, 2000);
  if (error) return error;
  if (body.website) return reply(200, { ok: true }); // hidden field that only bots fill in
  try {
    // The limit per address protects other people from getting many emails from us.
    if (await tooMany(`newsletter:${visitor(request.headers)}`, 6, 3_600_000) || await tooMany(`newsletter-to:${label(cleanEmail(body.email))}`, 3, 86_400_000) || await tooMany("newsletter:all", 300, 86_400_000)) return reply(429, { error: "too_many" });
    const r = await subscribe(body);
    return r.errors ? reply(422, { error: "invalid", errors: r.errors }) : r.problem ? reply(503, { error: r.problem }) : reply(200, { ok: true });
  } catch (e) { console.error("Newsletter: subscription failed.", e.code || e.message); return reply(503, { error: "unavailable" }); }
}
