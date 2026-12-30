import { calculators } from "@/lib/calculators";
import { legalPages } from "@/lib/content/legal";
import { getPosts } from "@/lib/server/content";
import { getService, getServices } from "@/lib/server/settings";
import { services as desk } from "@/lib/service-desk";
import { site } from "@/lib/site";
import { tools } from "@/lib/tools";

export const revalidate = 3600;

export default async function sitemap() {
  const [posts, services, portfolio] = await Promise.all([getPosts(), getServices(), getService("portfolio-management")]);
  const pages = ["", "/about", "/our-process", "/services", ...services.map((x) => `/${x.slug}`), ...(portfolio ? [`/${portfolio.slug}`] : []), "/corporate-solutions", "/join-our-team", "/mutual-funds", "/mutual-funds/compare", "/mutual-funds/amcs", "/mutual-funds/market", "/service-centre", ...desk.map((s) => `/service-centre/${s.slug}`), "/calculators", ...calculators.map((c) => `/calculators/${c.slug}`), "/tools", ...tools.map((t) => `/tools/${t.slug}`), "/financial-health-check", "/financial-plan", "/book", "/ai-assistant", "/blog", "/learning-centre", "/videos", "/reviews", "/newsletter", "/faq", "/contact", ...Object.keys(legalPages).map((k) => `/${k}`)];
  return [...pages.map((p) => ({ url: `${site.url}${p}`, priority: p === "" ? 1 : 0.7 })), ...posts.map((p) => ({ url: `${site.url}/blog/${p.slug}`, lastModified: p.updated, priority: 0.6 }))];
}
