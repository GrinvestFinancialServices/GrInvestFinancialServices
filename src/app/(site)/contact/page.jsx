import { AskButton } from "@/components/ChatWidget";
import { ContactCard } from "@/components/HeroArt";
import Link from "next/link";
import { CalendarDays, FileText, Scale } from "lucide-react";
import { EnquirySection, PageHero, wrap } from "@/components/Page";
import { getContent, getSite, metaFor } from "@/lib/server/settings";

export const generateMetadata = () => metaFor("contact");

export default async function ContactPage() {
  const [s, c] = await Promise.all([getSite(), getContent("contact")]);
  return (
    <main id="main">
      <PageHero tone="cream" cols="lg:grid-cols-[1fr_1.15fr] xl:gap-14" aside={<ContactCard site={s} c={c.card} />} {...c.hero}><a href="#enquiry" className="btn btn-gold">{s.labels.book}</a><AskButton className="btn btn-line">{c.hero.ask}</AskButton></PageHero>
      <EnquirySection {...c.enquiry} />
      <ul className={`${wrap} grid gap-4 pt-8 pb-14 md:grid-cols-3 xl:pb-24`}>{[[CalendarDays, "Book a Free Consultation", "Choose a date and time that suits you.", "/book"], [Scale, "Grievance Redressal", "How to send a complaint and what happens next.", "/grievance-redressal"], [FileText, "Company Profile", "Read about GRINVEST and download the profile as a PDF.", "/about#gaurav-thakur"]].map(([Icon, t, d, href]) => <li key={href}><Link href={href} className="card flex h-full items-start gap-4 p-5 transition hover:-translate-y-1 hover:shadow-lift xl:p-6"><span className="tile grid size-12 shrink-0 place-items-center rounded-2xl"><Icon className="size-6" /></span><span><b className="block text-[1.12rem] text-navy">{t}</b><span className="mt-1 block font-medium">{d}</span></span></Link></li>)}</ul>
    </main>
  );
}
