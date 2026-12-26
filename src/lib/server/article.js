import "server-only";
import sanitizeHtml from "sanitize-html";
import { blocks } from "@/components/Markdown";

// Articles are HTML from the editor, or Markdown from the AI assistant and older articles.
// HTML is cleaned when it is saved and again when it is shown: only the tags below can pass.
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const isHtml = (t) => /^\s*<(?:h[1-6]|p|ul|ol|blockquote|img|br|strong|em)\b/i.test(t);
const ownPicture = /^\/(?:api\/media\/[a-f0-9]{32}|images\/[\w-]+\.(?:webp|jpg|png))$/;

export const cleanArticle = (html) => sanitizeHtml(String(html), {
  allowedTags: ["h2", "h3", "h4", "p", "br", "strong", "em", "u", "s", "blockquote", "ul", "ol", "li", "a", "img"],
  allowedAttributes: { a: ["href", "target", "rel"], img: ["src", "alt", "loading"] },
  allowedClasses: Object.fromEntries(["h2", "h3", "h4", "p", "li"].map((t) => [t, ["ql-align-center", "ql-align-right", "ql-align-justify"]])),
  allowedSchemes: ["https", "http", "mailto", "tel"], allowProtocolRelative: false,
  transformTags: {
    h1: "h2", h5: "h4", h6: "h4", b: "strong", i: "em",
    a: (tagName, { href = "" }) => ({ tagName, attribs: /^https?:/i.test(href) ? { href, target: "_blank", rel: "noopener noreferrer" } : { href } }),
    img: (tagName, { src = "", alt = "" }) => ({ tagName, attribs: { src, alt: alt.slice(0, 200), loading: "lazy" } }),
  },
  exclusiveFilter: (f) => f.tag === "img" && !ownPicture.test(f.attribs.src || ""),
}).replace(/(?:<p>(?:<br \/>|\s)*<\/p>\s*)+$/, "").trim();

const inline = (text) => esc(text).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');
const fromMarkdown = (text) => blocks(text).map((b) => (b.items ? `<${b.type}>${b.items.map((t) => `<li>${inline(t)}</li>`).join("")}</${b.type}>` : `<${b.type}>${inline(b.text)}</${b.type}>`)).join("");

export const articleHtml = (body) => cleanArticle(isHtml(body) ? body : fromMarkdown(body));
const textOf = (html) => sanitizeHtml(html.replace(/<\/(?:h\d|p|li|blockquote)>|<br \/>/g, " "), { allowedTags: [], allowedAttributes: {} }).replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
export const articleText = (body) => textOf(articleHtml(body));

/** Everything the article page needs: safe HTML with ids on the main headings, the headings, and the reading time. */
export function readArticle(body) {
  const heads = [], used = new Set();
  const html = articleHtml(body).replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/g, (all, rest, inner) => {
    const text = textOf(inner);
    if (!text) return "";
    const base = text.toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, "-").replace(/^-|-$/g, "") || "part";
    let id = base;
    for (let i = 2; used.has(id); i++) id = `${base}-${i}`;
    used.add(id); heads.push({ id, text });
    return `<h2 id="${id}"${rest}>${inner}</h2>`;
  });
  return { html, heads, minutes: Math.max(1, Math.round(textOf(html).split(" ").length / 200)) };
}
/** Ids of uploaded pictures inside an article. */
export const picturesIn = (body) => [...new Set([...String(body).matchAll(/\/api\/media\/([a-f0-9]{32})/g)].map((m) => m[1]))];
