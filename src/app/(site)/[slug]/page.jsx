import Pic from "@/components/Pic";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CircleCheck } from "lucide-react";
import Art, { Ribbon } from "@/components/Art";
import Markdown, { blocks, headingId } from "@/components/Markdown";
import SipButton from "@/components/SipButton";
import { calculatorIcons, icons } from "@/components/icons";
import { Item, Stagger } from "@/components/Motion";
import { ContactButtons, EnquirySection, FaqSection, Heading, JsonLd, More, Note, PageHero, gap, wrap } from "@/components/Page";
import { lookOf } from "@/lib/art";
import { findCalculator } from "@/lib/calculators";
import { legalPages } from "@/lib/content/legal";
import { getContent, getService, getServices, metaFor } from "@/lib/server/settings";
import { site as brand } from "@/lib/site";

// Service pages and legal pages. Any other address is a real 404.
const isLegal = (slug) => Object.hasOwn(legalPages, slug);
export const generateStaticParams = async () => [...(await getServices()).map((s) => s.slug), ...Object.keys(legalPages)].map((slug) => ({ slug }));

export async function generateMetadata({ params }) {
  const { slug } = await params;
  if (!isLegal(slug)) return (await getService(slug)) ? metaFor(slug) : { title: "Page not found", robots: { index: false } };
  const { page } = await getContent(slug);
  return { title: page.title, description: page.desc, alternates: { canonical: `/${slug}` } };
}

export default async function Page({ params }) {
  const { slug } = await params;
  if (isLegal(slug)) return <Legal page={(await getContent(slug)).page} />;
  const s = await getService(slug);
  if (!s) notFound();
  return <Service s={s} />;
}

function Service({ s }) {
  const { c } = s, Icon = icons[s.icon], look = lookOf(s.slug);
  return (
    <main id="main">
      <PageHero kicker={s.title} title={c.hero.title} accent={c.hero.accent} text={s.intro} trail={[["Services", "/services"]]} art={s.picture} {...look}
        aside={
          <div className="panel relative border-t-[3px] border-t-gold-2 p-6 text-ink md:p-8">
            <span className="grid size-14 place-items-center rounded-2xl bg-linear-to-br from-navy to-navy-2 shadow-lift"><Icon className="size-7 text-[#f0b844]" strokeWidth={1.7} /></span>
            <h2 className="mt-4 font-serif text-[1.45rem] font-extrabold text-navy">{c.benefits.title}</h2>
            <ul className="mt-4 space-y-3 text-[1.01rem] font-medium">{s.benefits.map((b) => <li key={b} className="flex gap-3"><CircleCheck className="mt-0.5 size-5 shrink-0 fill-[#168a3a] text-white" />{b}</li>)}</ul>
          </div>
        }>
        {s.sip && <SipButton />}<ContactButtons light={look.tone === "navy"} about={s.slug} />
      </PageHero>

      {c.details.on && <section className={`${wrap} ${gap} relative isolate`}>
        <Heading pill={c.details.pill} title={c.details.title} accent={c.details.accent} />
        <Stagger className="mt-8 grid gap-5 lg:grid-cols-2">
          {c.details.items.map(({ title: t, text: d, picture }, i) => (
            <Item key={t} className="panel group flex items-center gap-4 p-5 transition hover:-translate-y-1 hover:shadow-lift sm:gap-5 sm:p-6 xl:p-7">
              <span className="tile grid size-13 shrink-0 place-items-center self-start rounded-2xl font-serif text-[1.55rem] font-extrabold italic">{i + 1}</span>
              <div className="min-w-0 flex-1"><h3 className="text-[1.2rem] font-extrabold text-navy">{t}</h3><p className="mt-1.5 text-[1.02rem] leading-relaxed font-medium">{d}</p></div>
              <Art name={picture} float={false} sizes="8rem" className="w-[5.2rem] shrink-0 transition duration-500 group-hover:scale-110 group-hover:-rotate-3 max-sm:hidden xl:w-[7rem]" />
            </Item>
          ))}
        </Stagger>
        {s.sip && <div className="mt-8 flex flex-wrap gap-3"><More href="/mutual-funds">Search Funds & NAV</More><More href="/mutual-funds/compare">Compare Funds</More></div>}
      </section>}

      {c.calcs.on && s.calcs.length > 0 && <section className={`${wrap} ${gap} relative isolate`}>
        <Ribbon className="top-6 right-0 h-36 w-[62%] opacity-80 max-md:hidden" />
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.7fr] xl:gap-14">
          <div><Heading pill={c.calcs.pill} title={c.calcs.title} accent={c.calcs.accent} /><Pic src="/images/calculator.webp" width={1459} height={984} sizes="22rem" className="a-float mt-6 h-auto w-[17rem] drop-shadow-[0_1rem_1rem_rgb(43_41_105/.25)] max-lg:hidden xl:w-[23rem]" /></div>
          <Stagger className="grid gap-4 sm:grid-cols-2 xl:gap-5">
            {s.calcs.map((slug) => {
              const calc = findCalculator(slug), I = calculatorIcons[slug];
              return <Item key={slug}><Link href={`/calculators/${slug}`} className="panel group flex h-full items-center gap-4 p-5 transition hover:-translate-y-1 hover:shadow-lift xl:min-h-[7.5rem] xl:p-6"><span className="tile grid size-14 shrink-0 place-items-center rounded-full"><I className="size-7" strokeWidth={1.8} /></span><span className="flex-1 text-[1.12rem] leading-tight font-bold text-navy">{calc.name} Calculator</span><ArrowRight className="size-5 text-gold transition group-hover:translate-x-1" /></Link></Item>;
            })}
          </Stagger>
        </div>
      </section>}

      {c.faqs.on && <FaqSection items={c.faqs.items.map((x) => [x.q, x.a])} title={c.faqs.title} accent={c.faqs.accent} />}

      <EnquirySection service={s.service} about={s.slug} {...c.enquiry} />
      <div className={`${wrap} pt-8 pb-14 xl:pb-24`}><Note>{c.note.text}</Note></div>
      <JsonLd data={{ "@type": "Service", name: s.title, description: s.intro, url: `${brand.url}/${s.slug}`, areaServed: "India", provider: { "@type": "Organization", name: brand.name, url: brand.url } }} />
    </main>
  );
}

function Legal({ page }) {
  const { body } = page, heads = blocks(body).filter((b) => b.type === "h2");
  return (
    <main id="main">
      <PageHero kicker={page.title} title={page.title} text={page.desc} />
      <div className={`${wrap} grid gap-10 py-12 xl:grid-cols-[17rem_1fr] xl:gap-16 xl:py-20`}>
        <nav aria-label="On this page" className="max-xl:hidden"><div className="sticky top-28"><p className="font-extrabold text-navy">On this page</p><ul className="mt-3 space-y-1 border-l-2 border-sand text-[0.95rem] font-semibold">{heads.map((h) => <li key={h.text}><a href={`#${headingId(h.text)}`} className="block py-1.5 pl-4 hover:text-gold">{h.text}</a></li>)}</ul></div></nav>
        <article className="max-w-[52rem] space-y-4 text-[1.06rem] leading-[1.75] font-medium"><Markdown>{body}</Markdown></article>
      </div>
    </main>
  );
}
