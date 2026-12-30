// Encrypted backups, and the move from the local file to Supabase and ImageKit. See README.md.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { gunzipSync, gzipSync } from "node:zlib";
import { configured, open, seal } from "../src/lib/server/crypto.js";
import { connect, usesSupabase } from "../src/lib/server/driver.js";
import { imagekit } from "../src/lib/server/imagekit.js";
import { knowledge } from "../src/lib/content/knowledge.js";
import { sampleReviews } from "../src/lib/content/sample-reviews.js";
import { tables } from "../src/lib/server/schema.js";

const stop = (text) => { console.error(text); process.exit(1); };
const [command, file, sure] = process.argv.slice(2);

/** All rows, with the pictures themselves, also those at ImageKit. Sessions, chats and counters are left out. */
async function read(db) {
  const all = {};
  for (const t of tables) {
    all[t] = (await db.query(`SELECT * FROM ${t}`)).rows;
    if (t === "settings") all[t] = all[t].filter((r) => r.key !== "schema");
    if (t === "media") for (const r of all[t]) {
      const bytes = r.remote_path ? (await (imagekit() || stop("The ImageKit settings are missing.")).download(r.remote_path)).bytes : Buffer.from(r.bytes);
      Object.assign(r, { bytes: bytes.toString("base64"), remote_id: null, remote_path: null });
    }
  }
  return all;
}
/** Replaces everything in the database with these rows, in one step: all of it or nothing. */
async function write(db, all) {
  const store = imagekit(), old = store ? (await db.query("SELECT remote_id FROM media WHERE remote_id IS NOT NULL")).rows : [];
  const media = [];
  for (const r of all.media) {
    const bytes = Buffer.from(r.bytes, "base64"), remote = store && (await store.upload(bytes, `${r.id}.webp`));
    media.push({ ...r, bytes: remote ? Buffer.alloc(0) : bytes, remote_id: remote?.id ?? null, remote_path: remote?.path ?? null });
  }
  await db.batch(async (q) => {
    for (const t of ["sessions", ...tables.toReversed()]) await q(`DELETE FROM ${t}${t === "settings" ? " WHERE key <> 'schema'" : ""}`);
    for (const t of tables) for (const r of t === "media" ? media : all[t] || []) {
      const keys = Object.keys(r);
      if (!keys.every((k) => /^[a-z_]+$/.test(k))) throw new Error("This backup has an unknown format.");
      await q(`INSERT INTO ${t} (${keys.join(",")}) VALUES (${keys.map(() => "?").join(",")})`, Object.values(r));
    }
    // New rows must continue after the highest copied number.
    if (db.kind === "supabase") for (const t of ["users", "audit", "enquiries", "reviews", "posts", "faqs", "knowledge", "appointments", "service_requests", "videos", "subscribers", "letters", "deliveries"]) await q(`SELECT setval(pg_get_serial_sequence('${t}','id'), COALESCE((SELECT MAX(id) FROM ${t}), 0) + 1, false)`);
  });
  const kept = new Set(media.map((m) => m.remote_id));
  for (const { remote_id } of old) if (!kept.has(remote_id)) await store.remove(remote_id).catch((e) => console.error(e.message));
}
const count = (all) => tables.map((t) => `${t} ${all[t]?.length || 0}`).join(", ");
async function backup(db) {
  if (!configured()) stop("APP_SECRET is missing. Backups are encrypted with it.");
  const all = await read(db), name = `backups/grinvest-${new Date().toISOString().replace(/[:.]/g, "-")}.backup`;
  mkdirSync("backups", { recursive: true });
  writeFileSync(name, seal(gzipSync(JSON.stringify(all)).toString("base64"), "backup"), { mode: 0o600 });
  console.log(`Saved ${name} (${count(all)})`);
}

if (command === "backup") {
  const db = await connect();
  await backup(db); await db.close();
} else if (command === "restore") {
  if (!file || sure !== "--replace") stop("This replaces everything in the database. Use: npm run data -- restore backups/<file> --replace");
  let all;
  try { all = JSON.parse(gunzipSync(Buffer.from(open(readFileSync(file, "utf8"), "backup"), "base64"))); } catch { stop("This backup cannot be opened. It needs the same APP_SECRET as when it was made."); }
  const db = await connect();
  await backup(db); // the state before the restore
  await write(db, all); await db.close();
  console.log(`Restored (${count(all)}). Please restart the website.`);
} else if (command === "move") {
  if (!usesSupabase()) stop("SUPABASE_DB_URL is not set.");
  const link = process.env.SUPABASE_DB_URL;
  delete process.env.SUPABASE_DB_URL;
  const from = await connect(), all = await read(from);
  await from.close();
  process.env.SUPABASE_DB_URL = link;
  const to = await connect(), [used] = (await to.query("SELECT (SELECT COUNT(*) FROM users) + (SELECT COUNT(*) FROM enquiries) + (SELECT COUNT(*) FROM reviews) AS n")).rows;
  if (used.n > 0) { await to.close(); stop("Supabase already has people, enquiries or reviews. Nothing was changed."); }
  await write(to, all); await to.close();
  console.log(`Moved to Supabase${imagekit() ? " and ImageKit" : ""} (${count(all)}). The local file is unchanged.`);
} else if (command === "samples") {
  const db = await connect(), store = imagekit(), rows = [];
  if ((await db.query("SELECT id FROM reviews WHERE source = 'sample' LIMIT 1")).rows.length) { await db.close(); stop("The sample reviews are already there. Nothing was changed."); }
  for (const r of sampleReviews) {
    const id = randomBytes(16).toString("hex"), bytes = readFileSync(r.picture);
    rows.push({ ...r, id, bytes, remote: store && (await store.upload(bytes, `${id}.webp`)) });
  }
  const at = new Date().toISOString();
  await db.batch(async (q) => {
    for (const { id, bytes, remote, name, topic, rating, text } of rows) {
      await q("INSERT INTO media (id,at,bytes,public,remote_id,remote_path) VALUES (?,?,?,1,?,?)", [id, at, remote ? Buffer.alloc(0) : bytes, remote?.id ?? null, remote?.path ?? null]);
      await q("INSERT INTO reviews (at,name,topic,rating,text,photo,status,source) VALUES (?,?,?,?,?,?,'approved','sample')", [at, name, topic, rating, text, id]);
    }
  });
  await db.close();
  console.log(`Added ${rows.length} sample reviews.`);
} else if (command === "knowledge") {
  const db = await connect(), have = new Set((await db.query("SELECT title FROM knowledge")).rows.map((r) => r.title)), rows = knowledge.filter(([title]) => !have.has(title)), at = new Date().toISOString();
  await db.batch(async (q) => { for (const [title, body] of rows) await q("INSERT INTO knowledge (title,body,live,updated) VALUES (?,?,1,?)", [title, body, at]); });
  await db.close();
  console.log(`Added ${rows.length} knowledge entries. Entries with the same title were left as they are.`);
} else {
  console.log("Use: npm run data -- backup | restore backups/<file> --replace | move | samples | knowledge");
}
