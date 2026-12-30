import Link from "next/link";
import { Fragment } from "react";

// A small Markdown reader that builds React elements. Raw HTML is shown as text, so nothing can be injected.
const link = "font-bold text-navy underline decoration-gold decoration-2 underline-offset-3 hover:text-gold";

function safeHref(href) {
  if (/^\/(?![/\\])/.test(href) || href.startsWith("#")) return href;
  try { const u = new URL(href); return ["https:", "mailto:", "tel:"].includes(u.protocol) ? u.href : null; } catch { return null; }
}

function inline(text) {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\)|(?<![\p{L}\p{N}*])\*(?!\s)[^*]+(?<!\s)\*(?![\p{L}\p{N}*]))/u).map((part, i) => {
    if (part.startsWith("**") && part.length > 4) return <strong key={i} className="font-bold text-navy">{inline(part.slice(2, -2))}</strong>;
    if (/^\*[^*]+\*$/.test(part)) return <em key={i}>{inline(part.slice(1, -1))}</em>;
    const m = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part.replace(/^\[\*+([^*\]]+)\*+\]/, "[$1]")), href = m && safeHref(m[2]);
    if (!m) return <Fragment key={i}>{part}</Fragment>;
    if (!href) return <Fragment key={i}>{m[1]}</Fragment>;
    return href.startsWith("/") || href.startsWith("#")
      ? <Link key={i} href={href} className={link}>{m[1]}</Link>
      : <a key={i} href={href} className={link} {...(href.startsWith("https:") && { target: "_blank", rel: "noopener noreferrer" })}>{m[1]}</a>;
  });
}

export function blocks(source) {
  const out = [];
  for (const raw of String(source).replace(/\r/g, "").split("\n")) {
    const row = raw.trim(), last = out.at(-1), item = /^(?:[-*•]|(\d+)[.)])\s+(.*)$/.exec(row), head = /^(#{1,4})\s+(.*)$/.exec(row);
    if (!row) { if (last && !last.items) last.done = true; continue; }
    if (head) out.push({ type: head[1].length <= 2 ? "h2" : "h3", text: head[2], done: true });
    else if (item) { const type = item[1] ? "ol" : "ul"; if (last?.type === type) last.items.push(item[2]); else out.push({ type, items: [item[2]] }); }
    else if (last?.type === "p" && !last.done) last.text += ` ${row}`;
    else out.push({ type: "p", text: row });
  }
  return out;
}
export const headingId = (t) => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");

export default function Markdown({ children, small }) {
  const list = small ? "space-y-1 pl-5" : "space-y-2.5 pl-6";
  return blocks(children).map((b, i) => {
    if (b.type === "h2" && !small) return <h2 key={i} id={headingId(b.text)} className="h2 !text-[1.55rem] not-first:mt-10 scroll-mt-24">{inline(b.text)}</h2>;
    if (b.type === "h2" || b.type === "h3") return <h3 key={i} className={small ? "font-bold text-navy" : "mt-7 text-[1.2rem] font-extrabold text-navy"}>{inline(b.text)}</h3>;
    if (b.type === "ul") return <ul key={i} className={`list-disc marker:text-gold ${list}`}>{b.items.map((t, k) => <li key={k}>{inline(t)}</li>)}</ul>;
    if (b.type === "ol") return <ol key={i} className={`list-decimal marker:font-bold marker:text-gold ${list}`}>{b.items.map((t, k) => <li key={k}>{inline(t)}</li>)}</ol>;
    return <p key={i}>{inline(b.text)}</p>;
  });
}
