import "server-only";
import { connect } from "./driver";
import { originals, sitePages } from "@/lib/content/pages";
import { seedFaqs, seedPosts } from "@/lib/content/seed";
import { defaults, readSettings } from "@/lib/settings";

const state = (globalThis.__grinvestDb ??= { db: null, ready: null });

/** Puts every section of every page and all settings into the database, so they can be changed there. What is already saved stays. */
async function seedPages(q) {
  if ((await q("SELECT 1 AS x FROM settings WHERE key = 'seeded-pages'")).rows.length) return;
  const put = (table, cols, rows) => q(`INSERT INTO ${table} (${cols}) VALUES ${rows.map((r) => `(${r.map(() => "?")})`)} ON CONFLICT DO NOTHING`, rows.flat());
  await put("settings", "key,value", Object.entries(defaults).map(([k, v]) => [k, typeof v === "boolean" ? (v ? "1" : "0") : String(v)]));
  const s = readSettings((await q("SELECT key,value FROM settings")).rows), at = new Date().toISOString();
  await put("pages", "page,part,value,updated", sitePages.flatMap((p) => p.sections.map((x) => [p.slug, x.id, JSON.stringify(originals(x, s)), at])));
  await put("settings", "key,value", [["seeded-pages", "1"]]);
}
/** First run only: the marker rows make later runs skip the starting content. */
async function seed(q) {
  await seedPages(q);
  if ((await q("SELECT 1 AS x FROM settings WHERE key = 'seeded'")).rows.length) return;
  const now = new Date().toISOString();
  for (const p of seedPosts) await q("INSERT INTO posts (slug,title,excerpt,body,category,image,seo_title,seo_desc,status,ai,published,updated) VALUES (?,?,?,?,?,?,?,?,'published',1,?,?) ON CONFLICT DO NOTHING", [p.slug, p.title, p.excerpt, p.body, p.category, p.image, p.seoTitle, p.seoDesc, p.published, now]);
  for (const [i, [question, answer]] of seedFaqs.entries()) await q("INSERT INTO faqs (pos,q,a) VALUES (?,?,?)", [i + 1, question, answer]);
  await q("INSERT INTO settings (key,value) VALUES ('seeded','1') ON CONFLICT DO NOTHING");
}
async function database() {
  if (state.db) return state.db;
  state.ready ??= connect(seed).then((db) => (state.db = db)).catch((e) => { state.ready = null; throw e; });
  return state.ready;
}

/** Runs one statement with bound values and returns plain row objects. */
export async function query(sql, args = []) {
  const r = await (await database()).query(sql, args);
  return Object.assign(r.rows, { changes: r.changes });
}
export const first = async (sql, args) => (await query(sql, args))[0] || null;

/** Counts an action and returns true when it happened more than max times in the window. */
export async function tooMany(key, max, windowMs) {
  const now = Date.now();
  const [r] = await query(
    `INSERT INTO hits (key,start,count) VALUES (?1,?2,1) ON CONFLICT(key) DO UPDATE SET count = CASE WHEN hits.start < ?3 THEN 1 ELSE hits.count + 1 END, start = CASE WHEN hits.start < ?3 THEN ?2 ELSE hits.start END RETURNING count`,
    [key, now, now - windowMs]);
  if (Math.random() < 0.01) await query("DELETE FROM hits WHERE start < ?", [now - 86_400_000]);
  return r.count > max;
}

export const audit = (who, action, detail = "") => query("INSERT INTO audit (at,who,action,detail) VALUES (?,?,?,?)", [new Date().toISOString(), who, action, String(detail).slice(0, 300)]);

/** Deletes old chats, sessions, unfinished service forms and log entries, at most once an hour. Enquiries and requests stay until an owner deletes them. */
export async function cleanUp() {
  if (Date.now() - (state.cleaned || 0) < 3_600_000) return;
  state.cleaned = Date.now();
  await query("DELETE FROM chats WHERE seen < ?", [Date.now() - 86_400_000]);
  await query("DELETE FROM sessions WHERE created < ?", [Date.now() - 86_400_000]);
  const ago = (days) => new Date(Date.now() - days * 86_400_000).toISOString();
  await query("DELETE FROM service_access WHERE created < ?", [Date.now() - 86_400_000]);
  await query("DELETE FROM service_drafts WHERE at < ?", [ago(14)]);
  await query("DELETE FROM subscribers WHERE status = 'pending' AND at < ?", [ago(7)]); // never confirmed
  // Files of a form that was never sent go after 14 days, files of a closed request after 30 days.
  await query("DELETE FROM service_files WHERE (ref = '' AND at < ?) OR ref IN (SELECT ref FROM service_requests WHERE closed <> '' AND closed < ?)", [ago(14), ago(30)]);
  await query("DELETE FROM audit WHERE at < ?", [new Date(Date.now() - 365 * 86_400_000).toISOString()]);
}
