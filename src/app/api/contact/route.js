import { checkEnquiry } from "@/lib/enquiry";
import { tooMany } from "@/lib/server/db";
import { deliverEnquiry } from "@/lib/server/enquiries";
import { getOffer } from "@/lib/server/settings";
import { jsonRequest, reply, visitor } from "@/lib/server/request";

// Receives the enquiry forms. It is public on purpose, so it is limited per visitor and per site.
export async function POST(request) {
  const { body, error } = await jsonRequest(request);
  if (error) return error;
  // Hidden field that people never see. Bots fill it in, so accept and drop.
  if (body.website) return reply(200, { ok: true });
  const { data, errors } = checkEnquiry(body, await getOffer());
  if (Object.keys(errors).length) return reply(422, { error: "invalid", errors });
  try {
    if (await tooMany(`enquiry:${visitor(request.headers)}`, 5, 600_000) || await tooMany("enquiry:all", 60, 600_000)) return reply(429, { error: "too_many" });
    const ref = await deliverEnquiry(data);
    return ref ? reply(200, { ok: true, ref }) : reply(503, { error: "unavailable" });
  } catch (e) {
    console.error("Contact form failed.", e.message);
    return reply(503, { error: "unavailable" });
  }
}
