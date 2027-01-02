// The AI sometimes names a page only in bold, or writes its address as plain text. Here these become links, so that a visitor can open everything the chat names.
const link = /(\[[^\]\n]+\]\([^)\s]+\))/;
const own = /^(?:https?:\/\/)?(?:www\.)?grinvest\.co\.in(?=\/|$)/i;
// Only the sections of this website, so that words such as "/month" stay text.
const address = /(?<![\p{L}\p{N}/.:@-])(?:(?:https?:\/\/)?(?:www\.)?grinvest\.co\.in)?\/(?:calculators|tools|mutual-funds|service-centre|services|book|contact|blog|faq|videos|reviews|newsletter|learning-centre|financial-health-check|financial-plan|corporate-solutions|join-our-team|our-process|about)(?:\/[a-z0-9-]+)*(?![\p{L}\p{N}/-])/giu;
const name = (t) => t.replace(/\*/g, "").replace(/[\s:.,]+$/, "").trim().toLowerCase();

/** An address on this website as a path, for example "/calculators/sip". Other addresses stay as they are. */
function path(href) {
  if (own.test(href)) return href.replace(own, "") || "/";
  return /^[a-z][a-z0-9-]*(?:\/[a-z0-9-]+)*$/.test(href) ? `/${href}` : href;
}

const safe = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/[\s-]+/g, "[\\s\\u2010-\\u2013-]+");
const finder = (names) => new RegExp(`(?<![\\p{L}\\p{N}/-])(?:${names.map(([n]) => n).sort((a, b) => b.length - a.length).map(safe).join("|")})(?![\\p{L}\\p{M}\\p{N}/-])`, "giu");
const plain = (t) => t.replace(/[\s\u2010-\u2013-]+/g, " ").toLowerCase();
// "**SIP** calculator" is read as "**SIP calculator**".
const joined = (t) => t.replace(/\*\*(?!\s)([^*[\]\n]+)(?<!\s)\*\*( (?:calculator|कैलकुलेटर|(?:request )?form))(?![\p{L}\p{M}])/giu, "**$1$2**");

/** The pages of `all`, a list of [name, path], that the text names. */
export function namedPages(text, all) {
  const t = plain(joined(String(text)));
  const found = all.filter(([n]) => t.includes(plain(n)));
  return found.slice(0, 40);
}

/** The same Markdown text with links for the names in `names`, for bold names that are linked elsewhere in it, and for plain addresses of this website. */
export function linkPages(text, names = []) {
  const parts = (names.length ? joined(String(text)) : String(text)).split(link), pages = new Map(), known = new Map(names.map(([n, to]) => [plain(n), to]));
  for (let i = 1; i < parts.length; i += 2) {
    const [, label, href] = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(parts[i]), to = path(href);
    parts[i] = `[${label}](${to})`;
    if (to.startsWith("/")) pages.set(name(label), to);
  }
  return parts.map((p, i) => (i % 2 ? p : p
    .replace(address, (a) => `[${a}](${path(a)})`)
    .replace(names.length ? finder(names) : /(?!)/, (n) => `[${n}](${known.get(plain(n))})`)
    .replace(/\*\*(?!\s)([^*[\]\n]+)(?<!\s)\*\*/g, (all, t) => (pages.has(name(t)) ? `**[${t}](${pages.get(name(t))})**` : all)))).join("");
}
