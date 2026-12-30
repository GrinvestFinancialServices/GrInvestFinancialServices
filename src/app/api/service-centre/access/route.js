import { after } from "next/server";
import { tooMany } from "@/lib/server/db";
import { jsonRequest, reply, visitor } from "@/lib/server/request";
import { confirmAccess, endAccess, startAccess } from "@/lib/server/service-desk";

const problems = { invalid: [422, "invalid"], off: [503, "off"], busy: [429, "too_many"], expired: [410, "expired"], wrong: [422, "wrong"] };
const no = (k) => reply(problems[k][0], { error: problems[k][1] });

/** { action: "start", id } sends a code, { action: "confirm", code } checks it, { action: "end" } signs out. */
export async function POST(request) {
  const { body, error } = await jsonRequest(request, 2_000);
  if (error) return error;
  try {
    const who = visitor(request.headers);
    if (body.action === "start") {
      if (await tooMany(`service-start:${who}`, 8, 3_600_000) || await tooMany("service-start:all", 100, 3_600_000)) return no("busy");
      const r = await startAccess(body.id);
      if (r.problem) return no(r.problem);
      // For a mobile number the email goes out after the answer, so the waiting time does not show whether the number is known.
      if (r.byMail) await r.send(); else after(() => r.send().catch((e) => console.error("Service Centre: the code was not sent.", e.code || e.message)));
      return reply(200, { ok: true });
    }
    if (body.action === "confirm") {
      if (await tooMany(`service-confirm:${who}`, 30, 3_600_000)) return no("busy");
      const problem = await confirmAccess(body.code);
      return problem ? no(problem) : reply(200, { ok: true });
    }
    if (body.action === "end") { await endAccess(); return reply(200, { ok: true }); }
    return reply(400, { error: "bad_request" });
  } catch (e) { console.error("Service Centre: access failed.", e.code || e.message); return reply(503, { error: "unavailable" }); }
}
