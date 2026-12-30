import { checkDraft } from "@/lib/service-desk";
import { tooMany } from "@/lib/server/db";
import { jsonRequest, reply, sameSite } from "@/lib/server/request";
import { client, dropDraft, saveDraft } from "@/lib/server/service-desk";

const failed = (e) => { console.error("Service Centre: the form was not saved.", e.message); return reply(503, { error: "unavailable" }); };

/** Keeps an unfinished form of a verified client. */
export async function POST(request) {
  const { body, error } = await jsonRequest(request, 40_000);
  if (error) return error;
  try {
    const me = await client();
    if (!me) return reply(401, { error: "verify" });
    if (await tooMany(`service-draft:${me.who}`, 40, 3_600_000)) return reply(429, { error: "too_many" });
    const { value, error: problem } = checkDraft(body);
    if (problem) return reply(422, { error: "invalid", message: problem });
    await saveDraft(me, value);
    return reply(200, { ok: true });
  } catch (e) { return failed(e); }
}
export async function DELETE(request) {
  if (!sameSite(request)) return reply(403, { error: "forbidden" });
  try {
    const me = await client();
    if (!me) return reply(401, { error: "verify" });
    await dropDraft(me);
    return reply(200, { ok: true });
  } catch (e) { return failed(e); }
}
