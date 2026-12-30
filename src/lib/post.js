import { manyLines, oneLine } from "./enquiry";

// Rules for blog posts, used by the editor and the server.
export const postLimits = { title: 120, slug: 80, excerpt: 300, body: 100_000, category: 40, seo_title: 70, seo_desc: 170, image: 4 * 1024 * 1024 };
/** The topics of the Knowledge Centre. Other names are possible too. */
export const postTopics = ["Mutual Fund Basics", "SIP Education", "Investment Planning", "Wealth Creation", "Retirement Planning", "Child Education Planning", "Insurance Awareness", "Financial Literacy", "Tax Awareness", "Market Updates", "Personal Finance Tips", "Corporate Financial Wellness"];
export const slugify = (t) => String(t).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, postLimits.slug).replace(/-$/, "");

export function checkPost(src) {
  const data = { title: oneLine(src.title), slug: slugify(src.slug || src.title || ""), excerpt: oneLine(src.excerpt), category: oneLine(src.category), seo_title: oneLine(src.seo_title), seo_desc: oneLine(src.seo_desc), body: manyLines(src.body), status: src.status === "published" ? "published" : "draft", featured: src.featured === "on" ? 1 : 0 };
  if (data.title.length < 5) return { error: "Please write a title of at least 5 characters." };
  if (!data.slug) return { error: "Please write a web address with English letters, for example sip-for-beginners." };
  for (const [k, l] of [["title", "title"], ["excerpt", "short summary"], ["category", "category"], ["seo_title", "SEO title"], ["seo_desc", "SEO description"], ["body", "article"]]) if (data[k].length > postLimits[k]) return { error: `The ${l} is too long. The limit is ${postLimits[k]} characters.` };
  if (data.status === "published" && (data.body.length < 100 || !data.excerpt)) return { error: "Before you publish, please add a short summary and an article of at least 100 characters." };
  return { data };
}
