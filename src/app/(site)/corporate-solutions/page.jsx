import { CircleCheck } from "lucide-react";
import Art from "@/components/Art";
import { MeetingBackdrop } from "@/components/HeroArt";
import { Item, Stagger } from "@/components/Motion";
import { EnquirySection, FaqSection, Heading, Note, PageHero, gap, wrap } from "@/components/Page";
import { getContent, metaFor } from "@/lib/server/settings";

export const generateMetadata = () => metaFor("corporate-solutions");

export default async function CorporatePage() {
  const c = await getContent("corporate-solutions");
  return (
    <main id="main">
      <PageHero {...c.hero} trail={[["Services", "/services"]]} tone="navy" cols="md:grid-cols-[1fr_1.1fr] md:min-h-[27rem] xl:min-h-[32rem]" backdrop={<MeetingBackdrop src={c.hero.photo} alt={c.hero.alt} />}>
        <a href="#enquiry" className="btn btn-gold">{c.hero.button}</a>
      </PageHero>
      <section className={`${wrap} ${gap}`}>
        <Heading pill={c.ways.pill} title={c.ways.title} accent={c.ways.accent} />
        <Stagger className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-6">
          {c.ways.items.map(({ title: t, text: d, points, picture }, i) => {
            return <Item key={t} className={`panel p-6 xl:p-8 ${c.ways.items.length === 5 && i > 2 ? "xl:col-span-3" : "xl:col-span-2"}`}><Art name={picture} float={false} sizes="8rem" className="w-[6.5rem]" /><h3 className="mt-3 text-[1.25rem] font-extrabold text-navy">{t}</h3><p className="mt-1.5 text-[1.03rem] font-medium">{d}</p><ul className="mt-4 space-y-2 text-[1rem] font-semibold text-navy">{points.map((x) => <li key={x} className="flex gap-2.5"><CircleCheck className="mt-0.5 size-5 shrink-0 fill-[#168a3a] text-white" />{x}</li>)}</ul></Item>;
          })}
        </Stagger>
      </section>
      {c.faqs.on && <FaqSection items={c.faqs.items.map((x) => [x.q, x.a])} title={c.faqs.title} accent={c.faqs.accent} />}
      <EnquirySection corporate {...c.enquiry} />
      <div className={`${wrap} pt-8 pb-14 xl:pb-24`}><Note>{c.note.text}</Note></div>
    </main>
  );
}
