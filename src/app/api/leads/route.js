import { createHash, timingSafeEqual } from "node:crypto";
import { tooMany } from "@/lib/server/db";
import { exportEnquiries } from "@/lib/server/enquiries";
import { reply, visitor } from "@/lib/server/request";

const hash = (v) => createHash("sha256").update(v).digest();

/** Read-only list of leads for a CRM: GET /api/leads?after=<last id>, with "Authorization: Bearer <LEADS_API_KEY>". Without a key on the server it does not exist. */
export async function GET(request) {
  const key = process.env.LEADS_API_KEY || "";
  if (key.length < 32) return reply(404, { error: "not_found" });
  try {
    const sent = (request.headers.get("authorization") || "").replace(/^Bearer /, "");
    if (!timingSafeEqual(hash(sent), hash(key))) return reply((await tooMany(`leads:${visitor(request.headers)}`, 10, 900_000)) ? 429 : 401, { error: "unauthorized" });
    const q = new URL(request.url).searchParams, after = Number(q.get("after") || 0), limit = Number(q.get("limit") || 100);
    if (!Number.isSafeInteger(after) || after < 0 || !Number.isInteger(limit) || limit < 1 || limit > 500) return reply(400, { error: "bad_request" });
    const leads = await exportEnquiries({ after, limit });
    return reply(200, { leads, next_after: leads.at(-1)?.id ?? after });
  } catch (e) { console.error("Leads interface failed.", e.message); return reply(503, { error: "unavailable" }); }
}
