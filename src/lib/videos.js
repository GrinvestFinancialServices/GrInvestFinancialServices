import { manyLines, oneLine } from "./enquiry.js";

// Video gallery rules, shared by the website, the server and the admin panel. The videos themselves stay on YouTube.
export const videoTopics = {
  feedback: "Client Feedback & Testimonials", stories: "Client Success Stories", company: "GRINVEST Company Videos", funds: "Mutual Fund & SIP Education",
  awareness: "Financial Awareness", insurance: "Insurance Awareness", investment: "Investment Knowledge",
};
export const videoLimits = { title: 140, about: 600, image: 4 * 1024 * 1024 };
export const isVideoId = (v) => /^[\w-]{11}$/.test(v);
export const poster = (v) => v.image || `https://i.ytimg.com/vi/${v.yt}/hqdefault.jpg`;

/** The video ID from a YouTube link or from the ID itself, or "" when it is neither. */
export function videoId(raw) {
  const v = oneLine(raw);
  if (isVideoId(v)) return v;
  try {
    const u = new URL(/^https?:/i.test(v) ? v : `https://${v}`), host = u.hostname.replace(/^(www|m)\./, ""), [, a, b] = u.pathname.split("/");
    const id = host === "youtu.be" ? a : ["youtube.com", "youtube-nocookie.com"].includes(host) ? (a === "watch" ? u.searchParams.get("v") : ["shorts", "embed", "live"].includes(a) ? b : "") : "";
    return isVideoId(id || "") ? id : "";
  } catch { return ""; }
}

export function checkVideo(src) {
  const data = { yt: videoId(src.link), title: oneLine(src.title), about: manyLines(src.about), category: oneLine(src.category), pos: Number(src.pos || 0), featured: src.featured === "on" ? 1 : 0, live: src.live === "on" ? 1 : 0 };
  if (!data.yt) return { error: "Please paste the link of a YouTube video, or its 11-character ID." };
  if (!Object.hasOwn(videoTopics, data.category)) return { error: "Please choose a category." };
  if (data.title.length > videoLimits.title) return { error: `The title is too long. The limit is ${videoLimits.title} characters.` };
  if (data.about.length > videoLimits.about) return { error: `The description is too long. The limit is ${videoLimits.about} characters.` };
  if (!Number.isInteger(data.pos) || data.pos < 0 || data.pos > 9999) return { error: "The position is a number from 0 to 9999." };
  return { data };
}

const plain = (t) => t.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
/** Channel titles often end with a row of hashtags. */
export const tidyTitle = (t) => { const clean = t.replace(/\s*#[\p{L}\p{N}\p{M}_#]+/gu, "").replace(/\s+/g, " ").replace(/[\s.|–-]+$/, "").trim(); return clean.length > 5 ? clean : t.trim(); };
/** The newest videos from the public feed of a channel. */
export const readFeed = (xml) => [...String(xml).matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
  yt: e.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/)?.[1], title: tidyTitle(plain(e.match(/<title>([\s\S]*?)<\/title>/)?.[1] || "")).slice(0, videoLimits.title), at: e.match(/<published>([^<]+)</)?.[1] || "",
})).filter((v) => v.yt && v.title);
