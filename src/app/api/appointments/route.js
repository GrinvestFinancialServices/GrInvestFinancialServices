import { checkBooking } from "@/lib/booking";
import { book, openTimes } from "@/lib/server/appointments";
import { tooMany } from "@/lib/server/db";
import { jsonRequest, reply, visitor } from "@/lib/server/request";

const failed = (e) => { console.error("Appointments failed.", e.message); return reply(503, { error: "unavailable" }); };

/** The free times. Names or details of other bookings are never sent. */
export async function GET(request) {
  try {
    if (await tooMany(`times:${visitor(request.headers)}`, 60, 600_000)) return reply(429, { error: "too_many" });
    return reply(200, await openTimes());
  } catch (e) { return failed(e); }
}
/** Books a time. It is public on purpose, so it is limited per visitor and per site. */
export async function POST(request) {
  const { body, error } = await jsonRequest(request);
  if (error) return error;
  if (body.website) return reply(200, { ok: true }); // hidden field that only bots fill in
  const { data, errors } = checkBooking(body);
  if (Object.keys(errors).length) return reply(422, { error: "invalid", errors });
  try {
    if (await tooMany(`book:${visitor(request.headers)}`, 3, 3_600_000) || await tooMany("book:all", 30, 3_600_000)) return reply(429, { error: "too_many" });
    const r = await book(data);
    return r.ref ? reply(200, { ok: true, ref: r.ref }) : reply(409, { error: r.problem });
  } catch (e) { return failed(e); }
}
