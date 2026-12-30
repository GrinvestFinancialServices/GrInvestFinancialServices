import { tooMany } from "@/lib/server/db";
import { manage } from "@/lib/server/newsletter";
import { reply, visitor } from "@/lib/server/request";
import { site } from "@/lib/site";

const read = (request) => { const q = new URL(request.url).searchParams; return { id: Number(q.get("id")), key: q.get("key") || "" }; };

/** The "Unsubscribe" button of Gmail and other mail programs (RFC 8058). They call this address themselves, so only the key counts. */
export async function POST(request) {
  try {
    if (await tooMany(`newsletter-leave:${visitor(request.headers)}`, 200, 3_600_000)) return reply(429, { error: "too_many" });
    const r = await manage({ ...read(request), action: "leave" });
    return r.ok ? reply(200, { ok: true }) : reply(404, { error: r.problem });
  } catch (e) { console.error("Newsletter: unsubscribing failed.", e.message); return reply(503, { error: "unavailable" }); }
}
/** Opened in a browser: only shows the page with the button, because mail scanners open links too. */
export function GET(request) {
  const { id, key } = read(request), valid = Number.isSafeInteger(id) && /^[a-f0-9]{32,64}$/.test(key);
  return new Response(null, { status: 303, headers: { Location: `${site.url}/newsletter${valid ? `#leave.${id}.${key}` : ""}`, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
}
