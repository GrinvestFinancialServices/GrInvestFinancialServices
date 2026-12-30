import BlogList from "@/components/BlogList";
import { DeskBackdrop, FeaturedPost } from "@/components/HeroArt";
import { PageHero, wrap } from "@/components/Page";
import { Lines } from "@/components/Pic";
import { getPosts } from "@/lib/server/content";
import { getContent, metaFor } from "@/lib/server/settings";

export const generateMetadata = () => metaFor("blog");

export default async function BlogPage() {
  const [posts, c] = await Promise.all([getPosts(), getContent("blog")]), top = posts.find((p) => p.featured === 1) || posts[0];
  return (
    <main id="main">
      <PageHero tone="cream" backdrop={<DeskBackdrop src={c.hero.photo} />} {...(top ? { cols: "lg:grid-cols-[1fr_1.9fr] xl:gap-14", aside: <FeaturedPost post={top} label={top.featured === 1 ? c.hero.featured : c.hero.newest} /> } : { art: "book" })} kicker={c.hero.kicker} title={c.hero.title} accent={c.hero.accent} text={c.hero.text} />
      <div className={`${wrap} pt-10 pb-14 xl:pt-16 xl:pb-24`}>
        <h2 className="h2 mb-7"><Lines>{c.list.title}</Lines> {c.list.accent && <em className="text-gold">{c.list.accent}</em>}</h2>
        <BlogList posts={posts} empty={c.list.empty} />
      </div>
    </main>
  );
}
