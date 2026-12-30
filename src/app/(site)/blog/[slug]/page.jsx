import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Clock, UserRoundCheck } from "lucide-react";
import { shareImage } from "@/lib/seo";
import { ContactButtons, JsonLd, Note, PageHero, wrap } from "@/components/Page";
import Share from "@/components/Share";
import { readArticle } from "@/lib/server/article";
import { getPost, getPosts } from "@/lib/server/content";
import { longDate } from "@/lib/format";
import { riskLine, site } from "@/lib/site";

export const generateStaticParams = async () => (await getPosts()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }) {
  const p = await getPost((await params).slug);
  if (!p) return {};
  const title = p.seo_title || p.title, description = p.seo_desc || p.excerpt;
  return { title, description, alternates: { canonical: `/blog/${p.slug}` }, openGraph: { siteName: "GRINVEST", locale: "en_IN", url: `/blog/${p.slug}`, type: "article", title, description, publishedTime: p.published, modifiedTime: p.updated, images: [p.image || shareImage] } };
}

const Contents = ({ heads }) => <ol className="space-y-1 border-l-2 border-[#ececf6]">{heads.map((h) => <li key={h.id}><a href={`#${h.id}`} className="-ml-0.5 block border-l-2 border-transparent py-1.5 pl-4 leading-snug font-semibold text-navy hover:border-gold hover:text-gold">{h.text}</a></li>)}</ol>;

export default async function PostPage({ params }) {
  const p = await getPost((await params).slug);
  if (!p) notFound();
  const more = (await getPosts()).filter((x) => x.id !== p.id).sort((a, b) => (b.category === p.category) - (a.category === p.category)).slice(0, 3), { html, heads, minutes } = readArticle(p.body), url = `${site.url}/blog/${p.slug}`;
  return (
    <main id="main">
      <PageHero tone="cream" narrow kicker={p.title} title={p.title} text={p.excerpt} trail={[["Blog", "/blog"]]} />
      <div className={`${wrap} grid gap-10 pt-10 pb-14 lg:grid-cols-[1fr_20rem] xl:gap-20 xl:pt-16 xl:pb-20`}>
        <article className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-5 gap-y-2 font-semibold"><span className="flex items-center gap-2"><CalendarDays className="size-4 text-gold" />{longDate(p.published)}</span><span className="flex items-center gap-2"><Clock className="size-4 text-gold" />{minutes} min read</span>{p.category && <span className="rounded-full bg-[#f0eefb] px-3 py-1 text-[0.88rem] text-navy">{p.category}</span>}{p.reviewed_by && <span className="flex items-center gap-2"><UserRoundCheck className="size-4 text-gold" /> Reviewed by {p.reviewed_by}</span>}</p>
          <Image src={p.image || "/images/family.webp"} alt="" width={1200} height={614} preload unoptimized={p.image.startsWith("/api/")} sizes="(min-width:1024px) 60vw, 95vw" className="mt-6 aspect-[2/1] w-full rounded-[1.6rem] object-cover shadow-card" />
          {heads.length > 1 && <details className="fold panel mt-6 p-5 lg:hidden"><summary className="cursor-pointer font-extrabold text-navy">In this article</summary><div className="mt-3"><Contents heads={heads} /></div></details>}
          {/* readArticle() lets only a short list of safe tags pass */}
          <div className="article mt-8 max-w-[48rem] text-[1.12rem]" dangerouslySetInnerHTML={{ __html: html }} />
          <div className="mt-10 max-w-[48rem] border-t border-[#e4e3f0] pt-6"><Share url={url} title={p.title} /></div>
          <div className="mt-6 max-w-[48rem]"><Note>This article is general information and not personal advice. {riskLine}{p.ai === 1 && " It was drafted with the help of AI."}</Note></div>
        </article>
        <aside><div className="space-y-6 lg:sticky lg:top-8">
          {heads.length > 1 && <nav aria-label="In this article" className="panel hidden max-h-[60vh] overflow-y-auto p-6 lg:block"><h2 className="mb-4 text-[1.2rem] font-extrabold text-navy">In this article</h2><Contents heads={heads} /></nav>}
          <div className="rounded-[1.6rem] bg-linear-to-br from-navy to-navy-2 p-6 text-white shadow-lift"><h2 className="text-[1.25rem] font-extrabold">Talk to our team</h2><p className="mt-2 mb-5 font-medium text-white/90">We will answer your questions in simple language.</p><div className="flex flex-col gap-3"><ContactButtons light /></div></div>
        </div></aside>
      </div>
      {more.length > 0 && <section className={`${wrap} pb-14 xl:pb-24`}><div className="mb-7 flex flex-wrap items-end justify-between gap-4"><h2 className="h2">Read <em className="text-gold">next</em></h2><Link href="/blog" className="btn btn-line">All Articles</Link></div>
        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{more.map((m) => <li key={m.id}><Link href={`/blog/${m.slug}`} className="card group flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1.5 hover:shadow-lift"><span className="block overflow-hidden"><Image src={m.image || "/images/family.webp"} alt="" width={800} height={409} unoptimized={m.image.startsWith("/api/")} sizes="(min-width:1280px) 30vw, (min-width:640px) 45vw, 95vw" className="aspect-[2/1] w-full object-cover transition duration-700 group-hover:scale-105" /></span><span className="flex flex-1 flex-col p-6">{m.category && <span className="mb-3 self-start rounded-full bg-[#f0eefb] px-3 py-1 text-[0.85rem] font-bold text-navy">{m.category}</span>}<span className="text-[1.2rem] leading-[1.3] font-extrabold text-navy">{m.title}</span></span></Link></li>)}</ul></section>}
      <JsonLd data={{ "@type": "BlogPosting", headline: p.title, description: p.excerpt, image: `${site.url}${p.image || "/images/family.webp"}`, datePublished: p.published, dateModified: p.updated, author: { "@type": "Organization", name: site.name, url: site.url }, publisher: { "@type": "Organization", name: site.name, logo: { "@type": "ImageObject", url: `${site.url}/images/logo.svg` } }, mainEntityOfPage: `${site.url}/blog/${p.slug}` }} />
    </main>
  );
}
