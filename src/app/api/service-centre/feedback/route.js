import { checkFeedback } from "@/lib/service-desk";
import { tooMany } from "@/lib/server/db";
import { jsonRequest, reply, visitor } from "@/lib/server/request";
import { saveFeedback } from "@/lib/server/service-desk";

/** Feedback for one finished request. The key in the link is the permission, and it works once. */
export async function POST(request) {
  const { body, error } = await jsonRequest(request, 5_000);
  if (error) return error;
  const { data, errors } = checkFeedback(body);
  if (Object.keys(errors).length) return reply(422, { error: "invalid", errors });
  try {
    if (await tooMany(`service-feedback:${visitor(request.headers)}`, 10, 3_600_000)) return reply(429, { error: "too_many" });
    const problem = await saveFeedback(String(body.ref || ""), String(body.key || ""), data);
    return problem ? reply(problem === "again" ? 409 : 404, { error: problem }) : reply(200, { ok: true });
  } catch (e) { console.error("Service Centre: feedback failed.", e.message); return reply(503, { error: "unavailable" }); }
}
