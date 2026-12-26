import "server-only";
import https from "node:https";
import { parseDirectory, parseHistoryFile, returnsFrom } from "@/lib/nav";

// Latest NAVs come from the public file of AMFI (Association of Mutual Funds in India).
// Full history per scheme comes from mfapi.in, a free service built on the same AMFI data.
const LATEST = "https://portal.amfiindia.com/spages/NAVAll.txt";
const DAY_FILE = (d) => `https://portal.amfiindia.com/DownloadNAVHistoryReport_Po.aspx?frmdt=${d}&todt=${d}`;
const HISTORY = (code) => `https://api.mfapi.in/mf/${code}`;
export const sources = { latest: "AMFI (amfiindia.com)", history: "AMFI data through mfapi.in" };

const HOUR = 3_600_000;
const store = (globalThis.__grinvestFunds ??= { dir: null, dirAt: 0, dirTry: 0, loading: null, history: new Map() });

// Plain HTTPS instead of fetch: Next.js would treat an uncached fetch as "build this page on every visit".
// The copy in `store` is our cache.
const text = (url, ms, max = 12_000_000) => new Promise((ok, no) => {
  const req = https.get(url, { signal: AbortSignal.timeout(ms), headers: { Accept: "text/plain, application/json", "User-Agent": "Mozilla/5.0" } }, (res) => {
    if (res.statusCode !== 200) { res.resume(); return no(new Error(`Data source answered ${res.statusCode}`)); }
    const parts = [];
    let size = 0;
    res.on("data", (c) => { size += c.length; if (size > max) req.destroy(new Error("Data source answer is too large")); else parts.push(c); });
    res.on("end", () => ok(Buffer.concat(parts).toString("utf8")));
    res.on("error", no);
  });
  req.on("error", no);
});

const amfiDate = (iso) => { const d = new Date(`${iso}T00:00:00Z`); return `${String(d.getUTCDate()).padStart(2, "0")}-${d.toLocaleString("en-GB", { month: "short", timeZone: "UTC" }).slice(0, 3)}-${d.getUTCFullYear()}`; };
const back = (iso, days) => new Date(Date.parse(`${iso}T00:00:00Z`) - days * 86_400_000).toISOString().slice(0, 10);

// NAV of the business day before the latest one, to show the change. Optional: failures only hide it.
async function addPrevious(dir) {
  for (let i = 1; i <= 5; i++) {
    const day = back(dir.date, i);
    if ([0, 6].includes(new Date(`${day}T00:00:00Z`).getUTCDay())) continue;
    const navs = parseHistoryFile(await text(DAY_FILE(amfiDate(day)), 20_000));
    if (navs.size < 1000) continue;
    for (const s of dir.schemes) {
      const prev = s.date > day && navs.get(s.code);
      if (prev) { s.prev = prev; s.prevDate = day; s.change = (s.nav / prev - 1) * 100; }
    }
    return;
  }
}

async function load() {
  const dir = parseDirectory(await text(LATEST, 25_000));
  if (dir.schemes.length < 1000) throw new Error("The NAV file looks incomplete");
  await addPrevious(dir).catch((e) => console.error("Funds: previous NAV not loaded.", e.message));
  dir.byCode = new Map(dir.schemes.map((s) => [s.code, s]));
  dir.fetchedAt = new Date().toISOString();
  return dir;
}

/** All schemes with their latest NAV. Refreshes hourly and keeps the last good copy if the source fails. */
export async function getDirectory() {
  const age = Date.now() - store.dirAt;
  if (store.dir && age < HOUR) return store.dir;
  if (Date.now() - store.dirTry > 60_000 || !store.dir) {
    store.dirTry = Date.now();
    store.loading ??= load().then((d) => { store.dir = d; store.dirAt = Date.now(); return d; }).finally(() => { store.loading = null; });
  }
  if (store.dir) {
    store.loading?.catch((e) => console.error("Funds: refresh failed, showing the last copy.", e.message));
    return store.dir;
  }
  return store.loading;
}

export async function getScheme(code) {
  if (!/^\d{5,7}$/.test(String(code))) return null;
  return (await getDirectory()).byCode.get(Number(code)) || null;
}

/** Returns { points: [[isoDate, nav], …] oldest first, returns }. */
export async function getHistory(code) {
  const hit = store.history.get(code);
  if (hit && Date.now() - hit.at < 6 * HOUR) return hit.data;
  try {
    const raw = JSON.parse(await text(HISTORY(code), 15_000));
    const points = (Array.isArray(raw?.data) ? raw.data : [])
      .map((d) => [String(d.date).split("-").reverse().join("-"), Number(d.nav)])
      .filter(([d, n]) => /^\d{4}-\d\d-\d\d$/.test(d) && Number.isFinite(n) && n > 0)
      .sort((a, b) => (a[0] < b[0] ? -1 : 1));
    // Add the newest AMFI value if the history service has not picked it up yet.
    const s = await getScheme(code), last = points.at(-1);
    if (s && last && s.date > last[0]) points.push([s.date, s.nav]);
    const data = { points, returns: returnsFrom(points) };
    if (store.history.size >= 150) store.history.delete(store.history.keys().next().value);
    store.history.set(code, { at: Date.now(), data });
    return data;
  } catch (e) {
    console.error("Funds: history not loaded.", e.message);
    if (hit) return hit.data;
    return { points: [], returns: [], failed: true };
  }
}

/** Search used by the directory page and the AI assistant. */
export async function searchSchemes({ q = "", amc = "", group = "", plan = "", option = "", page = 1, size = 25 } = {}) {
  const dir = await getDirectory();
  const words = String(q).toLowerCase().slice(0, 80).split(/[^\p{L}\p{N}&]+/u).filter(Boolean);
  const list = dir.schemes.filter((s) =>
    (!amc || s.amcSlug === amc) && (!group || s.group === group) && (!plan || s.plan === plan) && (!option || s.option === option) &&
    words.every((w) => s.search.includes(w) || String(s.code) === w));
  const pages = Math.max(1, Math.ceil(list.length / size)), at = Math.min(Math.max(1, page), pages);
  return { total: list.length, pages, page: at, items: list.slice((at - 1) * size, at * size), date: dir.date, fetchedAt: dir.fetchedAt };
}

export async function getAmcs() {
  const map = new Map();
  for (const s of (await getDirectory()).schemes) {
    const a = map.get(s.amcSlug) || { name: s.amc, slug: s.amcSlug, funds: new Set(), groups: {} };
    if (!a.funds.has(s.name)) { a.funds.add(s.name); a.groups[s.group] = (a.groups[s.group] || 0) + 1; }
    map.set(s.amcSlug, a);
  }
  return [...map.values()].map((a) => ({ ...a, funds: a.funds.size })).sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));
}
