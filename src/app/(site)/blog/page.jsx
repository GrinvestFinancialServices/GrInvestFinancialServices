import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import { DeskBackdrop, FeaturedPost } from "@/components/HeroArt";
import { Item, Stagger } from "@/components/Motion";
import { PageHero, wrap } from "@/components/Page";
import { Lines } from "@/components/Pic";
import { getPosts } from "@/lib/server/content";
import { getContent, metaFor } from "@/lib/server/settings";
import { longDate } from "@/lib/format";

export const generateMetadata = () => metaFor("blog");

export default async function BlogPage() {
  const [[first, ...posts], c] = await Promise.all([getPosts(), getContent("blog")]);
  return (
    <main id="main">
      <PageHero tone="cream" backdrop={<DeskBackdrop src={c.hero.photo} />} {...(first ? { cols: "lg:grid-cols-[1fr_1.9fr] xl:gap-14", aside: <FeaturedPost post={first} label={c.hero.newest} /> } : { art: "book" })} kicker={c.hero.kicker} title={c.hero.title} accent={c.hero.accent} text={c.hero.text} />
      <div className={`${wrap} pt-10 pb-14 xl:pt-16 xl:pb-24`}>
        {first ? posts.length > 0 && (<>
          <h2 className="h2 mb-7"><Lines>{c.list.title}</Lines> {c.list.accent && <em className="text-gold">{c.list.accent}</em>}</h2>
          <Stagger className={`grid gap-6 sm:grid-cols-2 ${posts.length % 3 === 0 || posts.length > 4 ? "xl:grid-cols-3" : ""}`}>
            {posts.map((p) => (
              <Item key={p.id}>
                <Link href={`/blog/${p.slug}`} className="card group flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1.5 hover:shadow-lift">
                  <span className="block overflow-hidden"><Image src={p.image || "/images/family.webp"} alt="" width={800} height={409} unoptimized={p.image.startsWith("/api/")} sizes="(min-width:1280px) 30vw, (min-width:640px) 45vw, 95vw" className="aspect-[2/1] w-full object-cover transition duration-700 group-hover:scale-105" /></span>
                  <span className="flex flex-1 flex-col p-6">
                    {p.category && <span className="mb-3 self-start rounded-full bg-[#f0eefb] px-3 py-1 text-[0.85rem] font-bold text-navy">{p.category}</span>}
                    <h3 className="text-[1.3rem] leading-[1.3] font-extrabold text-balance text-navy">{p.title}</h3>
                    <span className="mt-2 text-[1.02rem] leading-relaxed font-medium">{p.excerpt}</span>
                    <span className="mt-auto flex items-center justify-between pt-5 text-[0.95rem] font-semibold"><span className="flex items-center gap-1.5"><CalendarDays className="size-4 text-gold" />{longDate(p.published)}</span><ArrowRight className="size-4 text-gold transition group-hover:translate-x-1" /></span>
                  </span>
                </Link>
              </Item>
            ))}
          </Stagger>
        </>) : <p className="card p-8 text-center text-[1.05rem] font-semibold">{c.list.empty}</p>}
      </div>
    </main>
  );
}
