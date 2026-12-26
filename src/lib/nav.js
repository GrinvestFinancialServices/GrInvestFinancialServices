// Reading and calculating mutual fund NAV data. No network access here, so it is easy to test.

const MONTHS = "janfebmaraprmayjunjulaugsepoctnovdec";
export function isoDate(text) {
  const m = /^(\d{1,2})-([A-Za-z]{3})-(\d{4})$/.exec(String(text).trim());
  const at = m ? MONTHS.indexOf(m[2].toLowerCase()) : -1;
  return at < 0 || at % 3 ? null : `${m[3]}-${String(at / 3 + 1).padStart(2, "0")}-${m[1].padStart(2, "0")}`;
}

export const groups = ["Equity", "ELSS", "Sectoral & Thematic", "Index", "ETF", "Hybrid", "Debt", "Liquid", "Overnight", "International", "Solution-Oriented", "Fund of Funds", "Other"];

export function groupOf(category) {
  const c = category.toLowerCase();
  const rules = [
    [/overnight/, "Overnight"], [/liquid/, "Liquid"], [/elss|tax sav/, "ELSS"],
    [/overseas|international/, "International"], [/etf|exchange traded/, "ETF"], [/index fund/, "Index"],
    [/fund of funds|fof/, "Fund of Funds"], [/solution|retirement|children|life cycle/, "Solution-Oriented"],
    [/hybrid|arbitrage|balanced|equity savings|multi asset/, "Hybrid"],
    [/^(income|debt)|debt scheme/, "Debt"], [/sectoral|thematic/, "Sectoral & Thematic"], [/equity|growth/, "Equity"], [/income|gilt|money market|bond/, "Debt"],
  ];
  return rules.find(([re]) => re.test(c))?.[1] || "Other";
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const optionOf = (t) => (/idcw|dividend|income dist|payout|reinvest/i.test(t) ? "IDCW" : /growth|cumulative/i.test(t) ? "Growth" : "Other");

/** Parses AMFI's NAVAll.txt: headings, fund house names, and one line per scheme. */
export function parseDirectory(file) {
  const all = [];
  let type = "", category = "", amc = "", newest = "";
  for (const raw of file.split(/\r?\n/)) {
    const row = raw.trim();
    if (!row) continue;
    if (!row.includes(";")) {
      const h = /^(Open Ended|Close Ended|Interval Fund)[^(]*\(\s*(.*?)\s*\)$/i.exec(row);
      if (h) { type = h[1]; category = h[2]; } else amc = row;
      continue;
    }
    const c = row.split(";").map((x) => x.trim());
    const code = Number(c[0]);
    if (!Number.isInteger(code) || c.length < 8) continue;
    const nav = Number(c[6].replace(/,/g, "")), date = isoDate(c[7]);
    if (!(nav > 0) || !date) continue;
    // Liquid funds can carry a date a few days ahead for holidays; ignore those when finding "today".
    all.push({ code, isin: [c[1], c[2]].filter((x) => /^INF/.test(x)), name: c[3], planText: c[4], optionText: c[5], nav, date, type, category, amc });
  }
  const count = {};
  for (const s of all) count[s.date] = (count[s.date] || 0) + 1;
  // The current day is the date that most schemes carry.
  newest = Object.entries(count).sort((a, b) => b[1] - a[1])[0]?.[0] || "";
  const limit = newest && new Date(Date.parse(newest) - 12 * 86_400_000).toISOString().slice(0, 10);
  const schemes = all.filter((s) => s.date >= limit).map((s) => {
    const label = s.category.split(" - ").slice(1).join(" - ") || s.category;
    const plan = /direct/i.test(s.planText || s.name) ? "Direct" : "Regular", option = optionOf(s.optionText || s.name);
    const house = s.amc.replace(/\s*mutual fund\s*(\(idf\))?$/i, "").trim();
    return {
      code: s.code, isin: s.isin, name: s.name, plan, option, optionText: s.optionText, nav: s.nav, date: s.date, type: s.type,
      category: label.replace(/\s+/g, " "), group: groupOf(s.category), amc: s.amc, amcSlug: slug(house),
      search: `${s.name} ${s.amc} ${plan} ${s.optionText} ${label}`.toLowerCase(),
    };
  }).sort((a, b) => a.name.localeCompare(b.name) || a.plan.localeCompare(b.plan) || a.option.localeCompare(b.option));
  return { date: newest, schemes };
}

/** Parses AMFI's one-day report into Map(code → NAV). */
export function parseHistoryFile(file) {
  const map = new Map();
  for (const row of file.split(/\r?\n/)) {
    const c = row.split(";");
    const code = Number(c[0]), nav = Number(c[6]);
    if (c.length >= 8 && Number.isInteger(code) && code > 0 && nav > 0) map.set(code, nav);
  }
  return map;
}

const shift = (iso, months) => {
  const [y, m, d] = iso.split("-").map(Number);
  const last = new Date(Date.UTC(y, m - months, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 - months, Math.min(d, last))).toISOString().slice(0, 10);
};
export const periods = [["1M", 1, "1 month"], ["3M", 3, "3 months"], ["6M", 6, "6 months"], ["1Y", 12, "1 year"], ["3Y", 36, "3 years"], ["5Y", 60, "5 years"], ["10Y", 120, "10 years"]];

/** NAV on a date, or the last one before it (up to 10 days earlier for holidays). */
export function navOn(points, date) {
  let lo = 0, hi = points.length - 1, hit = -1;
  while (lo <= hi) { const mid = (lo + hi) >> 1; if (points[mid][0] <= date) { hit = mid; lo = mid + 1; } else hi = mid - 1; }
  if (hit < 0) return null;
  return Date.parse(date) - Date.parse(points[hit][0]) > 10 * 86_400_000 ? null : points[hit];
}

/** Simple growth up to one year; yearly compounded growth (CAGR) for longer periods. */
export function returnsFrom(points) {
  if (points.length < 2) return [];
  const [end, nav] = points.at(-1), out = [];
  for (const [key, months, label] of periods) {
    const from = navOn(points, shift(end, months));
    out.push({ key, label, from: from?.[0] || null, value: from ? (months > 12 ? ((nav / from[1]) ** (12 / months) - 1) * 100 : (nav / from[1] - 1) * 100) : null, yearly: months > 12 });
  }
  const [start, first] = points[0], y = (Date.parse(end) - Date.parse(start)) / (365.25 * 86_400_000);
  out.push({ key: "All", label: "Since first NAV", from: start, value: y > 1 ? ((nav / first) ** (1 / y) - 1) * 100 : (nav / first - 1) * 100, yearly: y > 1 });
  return out;
}
