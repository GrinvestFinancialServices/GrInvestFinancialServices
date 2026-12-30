import { checkRequest } from "@/lib/service-desk";
import { tooMany } from "@/lib/server/db";
import { jsonRequest, reply, visitor } from "@/lib/server/request";
import { client, clientState, submitRequests } from "@/lib/server/service-desk";

const failed = (e) => { console.error("Service Centre failed.", e.message); return reply(503, { error: "unavailable" }); };

/** The state of this browser. Personal details only after the email was verified. */
export async function GET(request) {
  try {
    if (await tooMany(`service-state:${visitor(request.headers)}`, 120, 600_000)) return reply(429, { error: "too_many" });
    return reply(200, await clientState());
  } catch (e) { return failed(e); }
}
/** Receives a request. It is public on purpose, like the enquiry form, so it is limited per visitor and per site. */
export async function POST(request) {
  const { body, error } = await jsonRequest(request, 40_000);
  if (error) return error;
  if (body.website) return reply(200, { ok: true, items: [] }); // hidden field that only bots fill in
  const { contact, items, errors } = checkRequest(body);
  if (Object.keys(errors).length) return reply(422, { error: "invalid", errors });
  try {
    if (await tooMany(`service:${visitor(request.headers)}`, 6, 3_600_000) || await tooMany("service:all", 60, 3_600_000)) return reply(429, { error: "too_many" });
    return reply(200, { ok: true, ...(await submitRequests(contact, items, await client())) });
  } catch (e) { return failed(e); }
}
