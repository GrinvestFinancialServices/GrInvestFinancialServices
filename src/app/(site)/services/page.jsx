import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Art from "@/components/Art";
import { ServiceFan } from "@/components/HeroArt";
import { Item, Stagger } from "@/components/Motion";
import { ContactButtons, EnquirySection, PageHero, gap, wrap } from "@/components/Page";
import { getContent, getService, getServices, metaFor } from "@/lib/server/settings";

export const generateMetadata = () => metaFor("services");

export default async function ServicesPage() {
  const [c, services, corporate, portfolio] = await Promise.all([getContent("services"), getServices(), getContent("corporate-solutions"), getService("portfolio-management")]);
  const list = [...services, ...(portfolio ? [portfolio] : []), { slug: "corporate-solutions", title: c.corporate.title, short: c.corporate.text, picture: c.corporate.picture, benefits: corporate.ways.items.map((x) => x.title) }];
  return (
    <main id="main">
      <PageHero tone="navy" cols="lg:grid-cols-[1fr_1.12fr] xl:gap-10" aside={<ServiceFan services={services} corporate={{ title: corporate.hero.kicker, picture: c.corporate.picture }} stand={c.hero.stand} />} {...c.hero}><ContactButtons light /></PageHero>
      <section className={`${wrap} ${gap}`}>
        <Stagger className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((s) => {
            return (
              <Item key={s.slug}>
                <Link href={`/${s.slug}`} className="panel group relative flex h-full flex-col overflow-hidden p-6 transition duration-300 hover:-translate-y-1.5 hover:shadow-lift xl:p-8">
                  <span className="relative mb-1 block"><span aria-hidden="true" className="absolute inset-x-10 inset-y-6 rounded-full bg-[#ffd98a]/40 blur-2xl" /><Art name={s.picture} float={false} sizes="16rem" className="relative mx-auto w-[11rem] transition duration-500 group-hover:-translate-y-1 group-hover:scale-105 xl:w-[13rem]" /></span>
                  <h2 className="mt-4 text-[1.35rem] font-extrabold text-navy">{s.title}</h2>
                  <p className="mt-1.5 text-[1.02rem] font-medium">{s.short}.</p>
                  <ul className="mt-4 mb-5 space-y-1.5 text-[0.95rem] font-medium">{s.benefits.slice(0, 3).map((b) => <li key={b} className="flex gap-2"><span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-gold" />{b}</li>)}</ul>
                  <span className="mt-auto flex items-center gap-2 font-bold text-navy group-hover:text-gold">Learn more <ArrowRight className="size-4 text-gold transition group-hover:translate-x-1" /></span>
                </Link>
              </Item>
            );
          })}
        </Stagger>
      </section>
      <EnquirySection {...c.enquiry} />
      <div className="h-14 xl:h-24" />
    </main>
  );
}
