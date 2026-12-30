import "server-only";
import sitemap from "@/app/sitemap";
import { findCalculator } from "@/lib/calculators";
import { indiaDay } from "@/lib/booking";
import { pageName, pdfKinds, statKinds } from "@/lib/stats";
import { label } from "./crypto";
import { first, query } from "./db";

let known = { at: 0, pages: new Set() };
/** Only addresses that exist are counted, so nobody can fill the table with made-up ones. */
async function isPage(path) {
  if (["/mutual-funds/[scheme]", "/mutual-funds/amcs/[house]"].includes(path)) return true;
  if (Date.now() - known.at > 600_000) known = { at: Date.now(), pages: new Set((await sitemap()).map((x) => new URL(x.url).pathname)) };
  return known.pages.has(path);
}
const add = (kind, name) => query("INSERT INTO stats (day,kind,name,n) VALUES (?,?,?,1) ON CONFLICT(day,kind,name) DO UPDATE SET n = stats.n + 1", [indiaDay(Date.now()), kind, name]);

export async function count(kind, raw, headers, who) {
  if (!statKinds.includes(kind) || typeof raw !== "string" || raw.length > 200 || /bot|crawl|spider|headless|preview/i.test(headers.get("user-agent") || "")) return;
  const name = kind === "calculator" ? (findCalculator(raw) ? raw : "") : kind === "pdf" ? (Object.hasOwn(pdfKinds, raw) ? raw : "") : pageName(raw);
  if (!name || (["view", "whatsapp", "call"].includes(kind) && !(await isPage(name)))) return;
  await add(kind, name);
  if (kind !== "view") return;
  // A visitor counts once a day. The coded key cannot be turned back into an address, and it is deleted after about a day.
  const day = indiaDay(Date.now()), r = await first("INSERT INTO hits (key,start,count) VALUES (?,?,1) ON CONFLICT(key) DO UPDATE SET count = hits.count + 1 RETURNING count", [`seen:${day}:${label(`${who}|${headers.get("user-agent") || ""}|${day}`)}`, Date.now()]);
  if (r.count === 1) await add("visitor", "all");
}

/** Everything for the dashboard, from `from` to `to` (Indian dates, both included). */
export async function readStats(from, to) {
  const start = new Date(`${from}T00:00:00+05:30`).toISOString(), end = new Date(Date.parse(`${to}T00:00:00+05:30`) + 86_400_000).toISOString();
  const [totals, days, enquiries, booked, since, all, requests] = await Promise.all([
    query("SELECT kind, name, SUM(n) n FROM stats WHERE day >= ? AND day <= ? GROUP BY kind, name ORDER BY SUM(n) DESC", [from, to]), query("SELECT day, kind, SUM(n) n FROM stats WHERE day >= ? AND day <= ? AND kind IN ('view','visitor') GROUP BY day, kind", [from, to]),
    query("SELECT service, COUNT(*) n FROM enquiries WHERE at >= ? AND at < ? GROUP BY service ORDER BY COUNT(*) DESC", [start, end]), query("SELECT topic, COUNT(*) n FROM appointments WHERE at >= ? AND at < ? GROUP BY topic ORDER BY COUNT(*) DESC", [start, end]),
    first("SELECT MIN(day) AS day FROM stats"), query("SELECT at FROM enquiries WHERE at >= ?", [new Date(Date.now() - 366 * 86_400_000).toISOString()]),
    query("SELECT service, COUNT(*) n FROM service_requests WHERE at >= ? AND at < ? GROUP BY service ORDER BY COUNT(*) DESC", [start, end]),
  ]);
  const of = (kind) => totals.filter((r) => r.kind === kind).map((r) => [r.name, Number(r.n)]), months = {};
  for (const { at } of all) { const m = indiaDay(Date.parse(at)).slice(0, 7); months[m] = (months[m] || 0) + 1; }
  return { of, sum: (kind) => of(kind).reduce((n, [, v]) => n + v, 0), days, enquiries, booked, requests, since: since?.day || null, months };
}
