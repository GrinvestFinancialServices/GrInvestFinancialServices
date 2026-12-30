import "server-only";
import { cache } from "react";
import { query } from "./db";
import { site, withLinks } from "@/lib/site";
import { defaults, readSettings } from "@/lib/settings";
import { changes, fill } from "@/lib/content/check";
import { oldTitles, share } from "@/lib/seo";
import { completeOrder, findPage, oldTexts, originals, ownService, policyLines } from "@/lib/content/pages";
import { portfolio, services } from "@/lib/content/services";
import { withoutPlace } from "@/lib/content/place";

/** Defaults from the code are used only when the database does not answer. */
export const getSettings = cache(async () => {
  try { return readSettings(await query("SELECT key,value FROM settings")); } catch (e) { console.error("Settings: using defaults.", e.message); return { ...defaults }; }
});

/** The pages table: { page: { section: values } }. */
const savedPages = cache(async () => {
  const all = {};
  try {
    for (const r of await query("SELECT page,part,value FROM pages")) try { (all[r.page] ??= {})[r.part] = withoutPlace(JSON.parse(r.value)); } catch (e) { console.error("Page text is not readable.", r.page, r.part, e.message); }
  } catch (e) { console.error("Pages: using the original texts.", e.message); }
  for (const [page, parts] of Object.entries(oldTexts)) for (const [part, texts] of Object.entries(parts)) for (const [k, old] of Object.entries(texts)) if (all[page]?.[part]?.[k] === old) delete all[page][part][k];
  for (const [page, old] of Object.entries(oldTitles)) if (all[page]?.seo?.title === old) delete all[page].seo.title;
  const order = all.home?.layout?.order, policy = all["privacy-policy"]?.page;
  if (Array.isArray(order)) all.home.layout.order = completeOrder(order, findPage("home").sections.find((x) => x.id === "layout").fields[0].def);
  // The fourth role is newer than the saved list. The admin panel keeps the number of roles, so only an old list is shorter.
  const roles = all["join-our-team"]?.roles;
  if (Array.isArray(roles?.items)) roles.items = [...roles.items, ...findPage("join-our-team").sections.find((x) => x.id === "roles").fields.find((f) => f.key === "items").def.slice(roles.items.length)];
  if (typeof policy?.body === "string") for (const [old, now] of policyLines) if (!policy.body.includes(now)) policy.body = policy.body.replace(old, () => now);
  return all;
});
/** All services in their order: { slug, live, own }. The ones that were added in the admin panel (own) also hold their first texts. */
export const serviceList = cache(async () => {
  const saved = (await savedPages()).services?.list, list = (Array.isArray(saved) ? saved : []).filter((x) => x?.own ? !findPage(x.slug) : services.some((s) => s.slug === x?.slug));
  return [...list, ...services.filter((s) => !list.some((x) => x.slug === s.slug)).map((s) => ({ slug: s.slug, live: true }))];
});
/** The sections and fields of a page, also of an added service. */
export const getPage = cache(async (slug) => { const page = findPage(slug); if (page) return page; const own = (await serviceList()).find((x) => x.own && x.slug === slug); return own && ownService(own); });
/** The texts and pictures of a page as they are edited: { sectionId: { field: value } }. The code only fills fields that are not in the database. */
export const getRaw = cache(async (slug) => {
  const own = (await savedPages())[slug] || {}, s = await getSettings();
  return Object.fromEntries((await getPage(slug)).sections.map((part) => [part.id, { ...originals(part, s), ...own[part.id] }]));
});
/** The ids of the sections of a page that differ from the original. */
export async function changedSections(page) {
  const own = (await savedPages())[page.slug] || {}, s = await getSettings();
  return page.sections.filter((x) => { const first = originals(x, s), now = Object.entries(own[x.id] || {}).filter(([k]) => k in first); return Object.keys(changes(Object.fromEntries(now), first)).length; }).map((x) => x.id);
}
/** The same, ready to show: contact details are filled in. */
// Policy texts that were saved in the database before the change of the provider still have the old name.
const provider = (v) => JSON.parse(JSON.stringify(v).replaceAll("our AI provider, Anthropic,", "our AI provider, Groq,"));
export const getContent = cache(async (slug) => { const all = fill(await getRaw(slug), await getSettings()); return ["privacy-policy", "ai-usage-policy"].includes(slug) ? provider(all) : all; });

/** Title, description and address for search engines. */
export async function metaFor(slug) {
  const { seo } = await getContent(slug);
  return { title: slug === "home" ? { absolute: seo.title } : seo.title, description: seo.desc, alternates: { canonical: (await getPage(slug)).view }, ...(slug === "home" && { openGraph: { ...share, url: "/" } }) }; // on Vercel "./" would be /index here
}

async function serviceOf(slug, live) {
  const c = await getContent(slug), base = [...services, portfolio].find((x) => x.slug === slug);
  return { slug, live, own: !base, icon: c.card.icon, service: base?.service ?? c.card.title, calcs: c.calcs.list, sip: c.hero.sip, title: c.card.title, short: c.card.short, picture: c.card.picture, intro: c.hero.text, benefits: c.benefits.items, c };
}
/** All services with their texts, also the hidden ones. */
export const getAllServices = cache(async () => Promise.all((await serviceList()).map((x) => serviceOf(x.slug, x.live))));
/** The services on the website. */
export const getServices = cache(async () => (await getAllServices()).filter((s) => s.live));
export const getPortfolio = async () => serviceOf(portfolio.slug, (await getSettings()).portfolio);
/** One service, or null when visitors may not see it. */
export async function getService(slug) {
  const s = slug === portfolio.slug ? await getPortfolio() : (await getServices()).find((x) => x.slug === slug);
  return s?.live ? s : null;
}
/** What the forms offer besides the fixed choices: names of added services, without the hidden ones. */
export const getOffer = cache(async () => { const all = await getAllServices(); return { added: all.filter((s) => s.own && s.live).map((s) => s.service), hidden: all.filter((s) => !s.own && !s.live && !all.some((x) => x.live && x.service === s.service)).map((s) => s.service) }; });

/** Only what visitors may see. This is sent to the browser. */
export const getSite = cache(async () => {
  const [c, list, offer] = await Promise.all([getContent("shared"), getServices(), getOffer()]);
  return { ...withLinks(await getSettings()), name: site.name, website: site.website, menu: c.menu, notice: c.notice, offer, services: list.map((x) => [x.title, `/${x.slug}`]), labels: c.buttons, sipUrl: c.sip.link };
});
