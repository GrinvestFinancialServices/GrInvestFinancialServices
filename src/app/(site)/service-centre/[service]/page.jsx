import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { icons } from "@/components/icons";
import { ContactButtons, PageHero, wrap } from "@/components/Page";
import ServiceForm from "@/components/ServiceForm";
import { findDesk, services } from "@/lib/service-desk";
import { getContent } from "@/lib/server/settings";

export const dynamicParams = false;
export const generateStaticParams = () => services.map((s) => ({ service: s.slug }));
export async function generateMetadata({ params }) {
  const s = findDesk((await params).service);
  return { title: `${s.name} Request`, description: `${s.blurb} Send a request to the GRINVEST Mutual Fund Service Centre and see what you may need.`, alternates: { canonical: `/service-centre/${s.slug}` } };
}

export default async function ServiceRequestPage({ params }) {
  const s = findDesk((await params).service), c = await getContent("service-centre"), others = services.filter((x) => x.slug !== s.slug);
  return (
    <main id="main">
      <PageHero tone="navy" overlap kicker={s.name} title={s.name} accent="Request" text={s.blurb} trail={[[c.hero.kicker, "/service-centre"]]}><ContactButtons book={false} light /></PageHero>
      <div className={`${wrap} relative z-10 -mt-20 grid gap-6 pb-14 lg:grid-cols-[2.2fr_1fr] lg:items-start xl:-mt-24 xl:gap-8 xl:pb-24`}>
        <section aria-label={`${s.name} form`} className="panel min-w-0 !shadow-lift p-4 sm:p-6 md:p-8 xl:p-10"><ServiceForm key={s.slug} start={s.slug} /></section>
        <aside className="grid gap-6">
          <section className="panel p-6"><h2 className="font-serif text-[1.35rem] font-extrabold text-navy">{c.safety.title}</h2><ul className="mt-4 grid gap-3.5">{c.safety.items.map((t) => <li key={t} className="flex gap-3 leading-relaxed font-medium"><ShieldCheck className="mt-0.5 size-5 shrink-0 text-gold" />{t}</li>)}</ul></section>
          <nav aria-label="Other services" className="panel p-6"><h2 className="font-serif text-[1.35rem] font-extrabold text-navy">Other services</h2><ul className="mt-3">{others.map((x) => { const Icon = icons[x.icon]; return <li key={x.slug}><Link href={`/service-centre/${x.slug}`} className="flex min-h-11 items-center gap-3 font-semibold text-navy hover:text-gold"><Icon className="size-5 shrink-0 text-gold" />{x.name}</Link></li>; })}</ul></nav>
        </aside>
      </div>
    </main>
  );
}
