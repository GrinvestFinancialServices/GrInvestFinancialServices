import { ExternalLink } from "lucide-react";
import BrandIcon from "@/components/BrandIcons";
import { JsonLd, PageHero, gap, wrap } from "@/components/Page";
import { Lines } from "@/components/Pic";
import VideoGallery from "@/components/VideoGallery";
import { getContent, getSettings, metaFor } from "@/lib/server/settings";
import { getLatest, getVideos } from "@/lib/server/videos";
import { site } from "@/lib/site";
import { poster } from "@/lib/videos";

export const generateMetadata = () => metaFor("videos");

export default async function VideosPage() {
  const [videos, latest, c, s] = await Promise.all([getVideos(), getLatest(9), getContent("videos"), getSettings()]);
  return (
    <main id="main">
      <PageHero tone="navy" center kicker={c.hero.kicker} title={c.hero.title} accent={c.hero.accent} text={c.hero.text}>
        {s.youtube && <a href={s.youtube} target="_blank" rel="noopener noreferrer" className="btn btn-gold"><BrandIcon name="youtube" className="size-5" /> {c.hero.button} <ExternalLink aria-hidden="true" className="size-4" /></a>}
      </PageHero>
      {videos.length > 0 && <section aria-label="Videos" className={`${wrap} ${gap}`}><VideoGallery videos={videos} filter /></section>}
      {latest.length > 0 && <section className={`${wrap} ${gap}`}><h2 className="h2 mb-7"><Lines>{c.latest.title}</Lines> {c.latest.accent && <em className="text-gold">{c.latest.accent}</em>}</h2><VideoGallery videos={latest} /></section>}
      {!videos.length && !latest.length && <p className={`${wrap} ${gap} text-center text-[1.05rem] font-semibold`}>{c.latest.empty}</p>}
      <p className={`${wrap} pt-8 pb-14 text-[0.95rem] font-medium xl:pb-24`}>{c.latest.note}</p>
      {videos.filter((v) => v.about).map((v) => <JsonLd key={v.id} data={{ "@type": "VideoObject", name: v.title, description: v.about, thumbnailUrl: new URL(poster(v), site.url).href, uploadDate: v.at, embedUrl: `https://www.youtube.com/embed/${v.yt}` }} />)}
    </main>
  );
}
