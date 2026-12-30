import { remind } from "@/lib/server/appointments";
import { same } from "@/lib/server/crypto";
import { cleanUp, query, tooMany } from "@/lib/server/db";
import { sendDue } from "@/lib/server/newsletter";
import { reply, visitor } from "@/lib/server/request";

export const maxDuration = 60;

/** Called every few minutes by the scheduler of the hosting, with "Authorization: Bearer <CRON_SECRET>": sends due newsletters and appointment reminders. */
export async function GET(request) {
  const key = process.env.CRON_SECRET || "";
  if (key.length < 32) return reply(404, { error: "not_found" });
  try {
    if (!same((request.headers.get("authorization") || "").replace(/^Bearer /, ""), key)) return reply((await tooMany(`cron:${visitor(request.headers)}`, 10, 900_000)) ? 429 : 401, { error: "unauthorized" });
    await query("INSERT INTO settings (key,value) VALUES ('scheduler',?) ON CONFLICT (key) DO UPDATE SET value = excluded.value", [new Date().toISOString()]);
    const reminders = await remind(), newsletter = await sendDue({ ms: 40_000 });
    await cleanUp();
    return reply(200, { ok: true, reminders, newsletter });
  } catch (e) { console.error("Scheduler run failed.", e.message); return reply(503, { error: "unavailable" }); }
}
export const POST = GET;
