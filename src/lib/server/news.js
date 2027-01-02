import "server-only";
import { cache } from "react";
import { chooseNews, newsPages, readListing } from "@/lib/news";

/** Official updates for the home page. The list is read again every three hours. When SEBI does not answer, it is empty. */
export const getNews = cache(async (max = 6) => {
  const lists = await Promise.all(newsPages.map(async ([kind, url]) => {
    try {
      const res = await fetch(url, { next: { revalidate: 10_800 }, signal: AbortSignal.timeout(6000) });
      if (!res.ok) throw new Error(`SEBI answered ${res.status}`);
      return readListing(await res.text(), kind);
    } catch (e) { console.error("Official updates not loaded.", kind, e.message); return []; }
  }));
  return chooseNews(lists.flat(), new Date().toISOString().slice(0, 10), max);
});
