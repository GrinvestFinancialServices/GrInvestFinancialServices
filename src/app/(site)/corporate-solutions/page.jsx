import { CircleCheck } from "lucide-react";
import Art from "@/components/Art";
import { MeetingBackdrop } from "@/components/HeroArt";
import { icons } from "@/components/icons";
import { Item, Stagger } from "@/components/Motion";
import { EnquirySection, FaqSection, Heading, Note, PageHero, gap, wrap } from "@/components/Page";
import Link from "next/link";
import { CalendarDays, Presentation } from "lucide-react";
import ContactForm from "@/components/ContactForm";
import Popup from "@/components/Popup";
import { PdfButton } from "@/components/ReportBar";
import { corporateBrochure } from "@/lib/server/company";
import { getContent, metaFor } from "@/lib/server/settings";

export const generateMetadata = () => metaFor("corporate-solutions");

export default async function CorporatePage() {
  const [c, brochure] = await Promise.all([getContent("corporate-solutions"), corporateBrochure()]), light = "btn !border !border-white/40 !bg-white/10 !text-white hover:!bg-white/20";
  return (
    <main id="main">
      <PageHero {...c.hero} trail={[["Services", "/services"]]} tone="navy" cols="md:grid-cols-[1fr_1.1fr] md:min-h-[27rem] xl:min-h-[32rem]" backdrop={<MeetingBackdrop src={c.hero.photo} alt={c.hero.alt} />}>
        <a href="#enquiry" className="btn btn-gold">{c.hero.button}</a>
        <Link href="/book?topic=corporate" className={light}><CalendarDays className="size-4" /> {c.hero.meeting}</Link>
        <Popup label={<><Presentation className="size-4" /> {c.hero.present}</>} title={c.hero.present} text="Tell us about your company, and we will contact you with a date for the presentation." className={light}><ContactForm kind="corporate" service="Corporate Presentation" /></Popup>
        <PdfButton report={brochure} kind="brochure" className={light}>{c.hero.brochure}</PdfButton>
      </PageHero>
      <section className={`${wrap} ${gap}`}>
        <Heading {...c.solutions} />
        <Stagger className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4 xl:gap-5">
          {c.solutions.items.map(({ icon, title, text }) => { const I = icons[icon]; return <Item key={title} className="card p-5 xl:p-6"><span className="grid size-12 place-items-center rounded-2xl bg-linear-to-br from-navy to-navy-2 text-gold-2"><I className="size-6" strokeWidth={1.9} /></span><h3 className="mt-4 text-[1.12rem] leading-snug font-extrabold text-navy">{title}</h3><p className="mt-1.5 text-[1rem] leading-relaxed font-medium">{text}</p></Item>; })}
        </Stagger>
      </section>
      <section className={`${wrap} ${gap}`}>
        <Heading pill={c.ways.pill} title={c.ways.title} accent={c.ways.accent} />
        <Stagger className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-6">
          {c.ways.items.map(({ title: t, text: d, points, picture }, i) => {
            return <Item key={t} className={`panel p-6 xl:p-8 ${c.ways.items.length === 5 && i > 2 ? "xl:col-span-3" : "xl:col-span-2"}`}><Art name={picture} float={false} sizes="8rem" className="w-[6.5rem]" /><h3 className="mt-3 text-[1.25rem] font-extrabold text-navy">{t}</h3><p className="mt-1.5 text-[1.03rem] font-medium">{d}</p><ul className="mt-4 space-y-2 text-[1rem] font-semibold text-navy">{points.map((x) => <li key={x} className="flex gap-2.5"><CircleCheck className="mt-0.5 size-5 shrink-0 fill-[#168a3a] text-white" />{x}</li>)}</ul></Item>;
          })}
        </Stagger>
      </section>
      {c.faqs.on && <FaqSection items={c.faqs.items.map((x) => [x.q, x.a])} title={c.faqs.title} accent={c.faqs.accent} />}
      <EnquirySection kind="corporate" about="corporate-solutions" {...c.enquiry} />
      <div className={`${wrap} pt-8 pb-14 xl:pb-24`}><Note>{c.note.text}</Note></div>
    </main>
  );
}
