import { tooMany } from "@/lib/server/db";
import { manage } from "@/lib/server/newsletter";
import { jsonRequest, reply, visitor } from "@/lib/server/request";

/** Confirms an address, shows or saves its topics, or unsubscribes it. The key comes from our email. */
export async function POST(request) {
  const { body, error } = await jsonRequest(request, 2000);
  if (error) return error;
  try {
    if (await tooMany(`newsletter-manage:${visitor(request.headers)}`, 40, 3_600_000)) return reply(429, { error: "too_many" });
    const r = await manage({ action: body.action, id: Number(body.id), key: body.key, topics: body.topics });
    return r.ok ? reply(200, r) : reply(r.problem === "topics" ? 422 : 404, { error: r.problem });
  } catch (e) { console.error("Newsletter: request failed.", e.message); return reply(503, { error: "unavailable" }); }
}
