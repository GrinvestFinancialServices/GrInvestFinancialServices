// Official updates of SEBI, the regulator of mutual funds and the share market. Only the title, the date and the link are used.
// No network access here, so it is easy to test.
export const newsPages = [
  ["SEBI circular", "https://www.sebi.gov.in/sebiweb/home/HomeAction.do?doListing=yes&sid=1&ssid=7&smid=0"],
  ["SEBI press release", "https://www.sebi.gov.in/sebiweb/home/HomeAction.do?doListing=yes&sid=6&ssid=23&smid=0"],
];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const named = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”" };
const plain = (t) => t.replace(/&(?:#(\d{1,6})|#x([\da-f]{1,5})|([a-z]+));/gi, (all, n, x, k) => { const c = n ? Number(n) : x ? parseInt(x, 16) : 0; return c ? (c <= 0x10ffff ? String.fromCodePoint(c) : "") : named[k?.toLowerCase()] ?? all; }).replace(/[\u200b\u200c\u200d\ufeff]/g, "").replace(/\s+/g, " ").trim();

/** The rows of a SEBI list: [{ title, href, at: "2027-01-01", kind }]. Links to other websites are left out. */
export function readListing(html, kind) {
  const out = [];
  for (const [, row] of String(html).matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const d = /<td[^>]*>\s*([A-Z][a-z]{2}) (\d{2}), (\d{4})\s*<\/td>/.exec(row), a = /<a\b[^>]*href="(https:\/\/www\.sebi\.gov\.in\/[^"\s<>]+)"[^>]*>([\s\S]*?)<\/a>/i.exec(row), m = d ? months.indexOf(d[1]) : -1;
    const title = a && plain(a[2].replace(/<[^>]*>/g, " "));
    if (m >= 0 && title) out.push({ title: title.length > 180 ? `${title.slice(0, 177).trim()}…` : title, href: a[1], at: `${d[3]}-${String(m + 1).padStart(2, "0")}-${d[2]}`, kind });
  }
  return out;
}

// What matters to people with a SIP, a fund or savings comes before notices for companies.
const useful = /mutual fund|investor|\bsip\b|systematic|\bkyc\b|nominat|nominee|distributor|\betfs?\b|index fund|demat|scam|fraud|caution|unregulated|insur|retirement|pension|board meeting|expense|riskometer|advertisement/i;
/** The newest updates, useful ones first, none older than 120 days. They are shown by date. */
export function chooseNews(items, today, max = 6) {
  const from = new Date(Date.parse(today) - 120 * 86_400_000).toISOString().slice(0, 10), byDate = (a, b) => b.at.localeCompare(a.at);
  const list = [...new Map(items.filter((x) => x.at >= from).map((x) => [x.href, x])).values()].sort((a, b) => useful.test(b.title) - useful.test(a.title) || byDate(a, b));
  return list.slice(0, max).sort(byDate);
}
