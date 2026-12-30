import "server-only";
import { cache } from "react";
import { readFeed } from "@/lib/videos";
import { query } from "./db";
import { getSettings } from "./settings";

export const getVideos = cache(async () => (await query("SELECT id,yt,title,about,category,image,featured,at FROM videos WHERE live = 1 ORDER BY pos, id DESC LIMIT 300")));

/** The newest videos of the channel, from its public feed (no key, no cost). Videos that are in the gallery, also hidden ones, are left out. */
export const getLatest = cache(async (max = 6) => {
  const s = await getSettings();
  if (!s.latest || !s.channel) return [];
  try {
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(s.channel)}`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(6000) });
    if (!res.ok) throw new Error(`YouTube answered ${res.status}`);
    const known = new Set((await query("SELECT yt FROM videos")).map((v) => v.yt));
    return readFeed(await res.text()).filter((v) => !known.has(v.yt)).slice(0, max).map((v) => ({ ...v, id: v.yt, about: "", category: "", image: "" }));
  } catch (e) { console.error("Latest videos not loaded.", e.message); return []; }
});

/** Asks YouTube whether a video exists and may play on other websites. Returns { title } or { problem }. */
export async function lookUp(yt) {
  try {
    const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${yt}`)}`, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (res.status === 401 || res.status === 403) return { problem: "YouTube does not allow this video on other websites. In YouTube Studio, make it public or unlisted and allow embedding." };
    if (res.status === 400 || res.status === 404) return { problem: "YouTube does not know this video. Please check the link." };
    if (!res.ok) throw new Error(String(res.status));
    return { title: String((await res.json()).title || "").slice(0, 140) };
  } catch (e) { console.error("YouTube did not answer.", e.message); return { title: "" }; }
}
