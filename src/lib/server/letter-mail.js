import "server-only";
import { articleHtml, articleText } from "./article";
import { riskLine, site } from "@/lib/site";

// The look of every GRINVEST newsletter. Mail programs need tables and styles on each element.
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const font = "font-family:Arial,Helvetica,sans-serif;", navy = "#0d1440", gold = "#a96b08", ink = "#33375c";
const looks = {
  h2: `margin:26px 0 10px;font-family:Georgia,serif;font-size:23px;line-height:1.3;color:${navy};`, h3: `margin:22px 0 8px;${font}font-size:18px;line-height:1.35;color:${navy};`, h4: `margin:18px 0 6px;${font}font-size:16px;color:${navy};`,
  p: `margin:0 0 14px;${font}font-size:16px;line-height:1.65;color:${ink};`, ul: "margin:0 0 14px;padding-left:22px;", ol: "margin:0 0 14px;padding-left:22px;", li: `margin:0 0 7px;${font}font-size:16px;line-height:1.6;color:${ink};`,
  blockquote: `margin:18px 0;padding:12px 18px;border-left:4px solid #e9b549;background:#fffaf0;${font}font-size:16px;line-height:1.6;color:${ink};`, a: `color:${gold};font-weight:bold;`, img: "display:block;width:100%;max-width:536px;height:auto;margin:16px 0;border:0;border-radius:12px;",
};
/** Cleans the text again and adds the styles. Addresses on this website become full addresses. */
const styled = (html, base) => articleHtml(html).replace(/<(h2|h3|h4|p|ul|ol|li|blockquote|a|img)\b([^>]*)>/g, (_, tag, rest) => {
  const align = rest.match(/ql-align-(center|right|justify)/)?.[1];
  return `<${tag}${rest.replace(/ class="[^"]*"| loading="[^"]*"/g, "").replace(/ (href|src)="\/(?!\/)/g, ` $1="${base}/`)} style="${looks[tag]}${align ? `text-align:${align};` : ""}">`;
}).replace(/^(<h[2-4]\b[^>]*style="margin:)\d+px/, (_, start) => `${start}0`);
const button = (href, text) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 6px;"><tr><td style="border-radius:10px;background:#e9b549;"><a href="${esc(href)}" style="display:inline-block;padding:13px 26px;${font}font-size:16px;font-weight:bold;color:${navy};text-decoration:none;">${esc(text)}</a></td></tr></table>`;

/** The frame around every email: logo, navy title, text, contact details. `base` is empty for the preview in the admin panel. */
export function frame({ title, intro = "", inside, foot = "", s, base = site.url }) {
  const phone = s.phone.replace(/^(\+91)(\d{5})(\d{5})$/, "$1 $2 $3");
  const contact = [s.phone && `<a href="tel:${esc(s.phone)}" style="color:#fbe3a8;text-decoration:none;">${esc(phone)}</a>`, `<a href="mailto:${esc(s.email)}" style="color:#fbe3a8;text-decoration:none;">${esc(s.email)}</a>`, `<a href="${site.url}" style="color:#fbe3a8;text-decoration:none;">${site.website}</a>`].filter(Boolean).join(" &nbsp;|&nbsp; ");
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title></head><body style="margin:0;padding:0;background:#f3f1fb;">
<div style="display:none;max-height:0;overflow:hidden;">${esc(intro)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f1fb;"><tr><td align="center" style="padding:24px 10px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:18px;overflow:hidden;">
<tr><td align="center" style="padding:22px 32px;border-bottom:4px solid #e9b549;"><a href="${site.url}"><img src="${base}/images/logo-report.png" width="210" alt="GRINVEST Financial Services LLP" style="display:block;width:210px;height:auto;border:0;${font}font-size:20px;font-weight:bold;color:${navy};"></a></td></tr>
<tr><td style="padding:30px 32px;background:${navy};"><h1 style="margin:0;font-family:Georgia,serif;font-size:28px;line-height:1.25;color:#ffffff;">${esc(title)}</h1>${intro ? `<p style="margin:10px 0 0;${font}font-size:16px;line-height:1.55;color:#e7e5f5;">${esc(intro)}</p>` : ""}</td></tr>
<tr><td style="padding:28px 32px 30px;">${inside}</td></tr>
<tr><td align="center" style="padding:22px 28px;background:${navy};${font}font-size:14px;line-height:1.7;color:#ffffff;"><b>${esc(site.name)}</b><br>${contact}${s.arn ? `<br>AMFI Registered Mutual Fund Distributor: ${esc(s.arn)}` : ""}</td></tr>
</table>
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;"><tr><td align="center" style="padding:16px 20px;${font}font-size:13px;line-height:1.6;color:#4b4f70;">${foot}</td></tr></table>
</td></tr></table></body></html>`;
}
/** A plain text email as HTML, for Brevo. Only links to this website can be clicked, because the text may hold words of a visitor. */
export const textHtml = (text) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:20px 10px;background:#f3f1fb;"><div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;border-top:5px solid #e9b549;"><div style="padding:20px 28px 0;"><img src="${site.url}/images/logo-report.png" width="180" alt="GRINVEST Financial Services LLP" style="display:block;width:180px;height:auto;border:0;${font}font-size:18px;font-weight:bold;color:${navy};"></div><div style="padding:18px 28px 26px;${font}font-size:16px;line-height:1.6;color:${ink};overflow-wrap:anywhere;">${esc(text).split(`${esc(site.url)}/`).map((t, i) => { if (!i) return t; const [path] = t.match(/^[\w\-./#?=&;%]*/), url = `${site.url}/${path}`; return `<a href="${url}" style="color:${gold};font-weight:bold;">${url}</a>${t.slice(path.length)}`; }).join("").replace(/\r?\n/g, "<br>")}</div></div></body></html>`;
const signature = (s) => [site.name, [s.phone, s.email].filter(Boolean).join(" | "), site.website].join("\n");

/** One newsletter as { html, text }. `links` holds the addresses for this reader. */
export function letterMail({ letter, posts = [], s, links, base = site.url }) {
  const list = posts.map((p) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 14px;border:1px solid #e4e3f0;border-radius:12px;"><tr><td style="padding:16px 18px;"><a href="${site.url}/blog/${encodeURIComponent(p.slug)}" style="${font}font-size:17px;font-weight:bold;line-height:1.35;color:${navy};text-decoration:none;">${esc(p.title)}</a><p style="margin:6px 0 8px;${font}font-size:15px;line-height:1.55;color:${ink};">${esc(p.excerpt)}</p><a href="${site.url}/blog/${encodeURIComponent(p.slug)}" style="${font}font-size:15px;font-weight:bold;color:${gold};">Read the article</a></td></tr></table>`).join("");
  return {
    html: frame({
      title: letter.subject, intro: letter.intro, s, base,
      inside: `${styled(letter.body, base)}${list && `<h2 style="${looks.h2}">New on our website</h2>${list}`}${button(`${site.url}/book`, "Book a Free Consultation")}`,
      foot: `This newsletter is for general education and is not personal investment advice. ${esc(riskLine)}<br><br>You get this email because you confirmed your subscription on ${site.website}.<br><a href="${esc(links.manage)}" style="color:${navy};">Choose your topics</a> &nbsp;|&nbsp; <a href="${esc(links.leave)}" style="color:${navy};">Unsubscribe</a>`,
    }),
    text: [letter.subject, letter.intro, articleText(letter.body), ...(posts.length ? ["New on our website:", ...posts.map((p) => `${p.title}\n${site.url}/blog/${p.slug}`)] : []), `Book a free consultation: ${site.url}/book`, `This newsletter is for general education and is not personal investment advice. ${riskLine}`, `Choose your topics: ${links.manage}\nUnsubscribe: ${links.leave}`, signature(s)].filter(Boolean).join("\n\n"),
  };
}
/** A short email with one button, for example to confirm an address. */
export const noticeMail = ({ title, lines, link, label, s }) => ({
  html: frame({ title, s, inside: `${lines.map((t) => `<p style="${looks.p}">${esc(t)}</p>`).join("")}${button(link, label)}`, foot: "If you did not ask for this email, you can ignore it." }),
  text: [title, ...lines, `${label}: ${link}`, "If you did not ask for this email, you can ignore it.", signature(s)].join("\n\n"),
});
