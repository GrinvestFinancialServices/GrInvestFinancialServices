import Art from "@/components/Art";
import { QuoteStack } from "@/components/HeroArt";
import ReviewForm from "@/components/ReviewForm";
import ReviewGallery from "@/components/ReviewGallery";
import VideoGallery from "@/components/VideoGallery";
import { PageHero, gap, wrap } from "@/components/Page";
import { Lines } from "@/components/Pic";
import { getReviews } from "@/lib/server/content";
import { getVideos } from "@/lib/server/videos";
import { getContent, metaFor } from "@/lib/server/settings";

export const generateMetadata = () => metaFor("reviews");

export default async function ReviewsPage() {
  const [reviews, c, videos] = await Promise.all([getReviews(), getContent("reviews"), getVideos()]), clips = videos.filter((v) => ["feedback", "stories"].includes(v.category)), average = reviews.length ? reviews.reduce((n, r) => n + r.rating, 0) / reviews.length : 0;
  return (
    <main id="main">
      <PageHero tone="gold" {...(reviews.length ? { cols: "md:grid-cols-2 xl:gap-20", aside: <QuoteStack reviews={reviews} average={average} /> } : { art: c.hero.picture })} kicker={c.hero.kicker} title={c.hero.title} accent={c.hero.accent} text={c.hero.text}>
        <a href="#write" className="btn btn-navy">{c.hero.button}</a>
      </PageHero>
      <section className={`${wrap} ${gap}`} aria-label="Reviews">
        {reviews.length ? (<>
          <p className="mb-6 text-[1.1rem] font-semibold"><b className="font-serif text-[2rem] text-navy">{average.toFixed(1)}</b> out of 5, from {reviews.length} {reviews.length === 1 ? "review" : "reviews"}</p>
          <ReviewGallery reviews={reviews} />
        </>) : <p className="card p-8 text-center text-[1.05rem] font-semibold">{c.list.empty}</p>}
      </section>
      {clips.length > 0 && <section className={`${wrap} ${gap}`}><h2 className="h2 mb-7">Clients <em className="text-gold">on video</em></h2><VideoGallery videos={clips} /></section>}
      <section id="write" className={`${wrap} ${gap} scroll-mt-8 pb-14 xl:pb-24`}>
        <div className="panel grid overflow-hidden lg:grid-cols-[2fr_3fr]">
          <div className="bg-linear-to-br from-navy to-navy-2 p-6 text-white md:p-8 xl:p-[2.8rem]"><h2 className="h2 !text-white"><Lines>{c.write.title}</Lines> {c.write.accent && <em className="text-gold-2">{c.write.accent}</em>}</h2><p className="mt-4 text-[1.05rem] leading-relaxed font-medium text-white/90">{c.write.text}</p><p className="mt-5 font-medium text-white/85">{c.write.note}</p><Art name={c.write.picture} sizes="17rem" className="mx-auto mt-12 hidden w-64 md:block" /></div>
          <div className="p-5 md:p-8 xl:p-[2.8rem]"><ReviewForm /></div>
        </div>
      </section>
    </main>
  );
}
