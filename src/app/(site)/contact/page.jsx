import { AskButton } from "@/components/ChatWidget";
import { ContactCard } from "@/components/HeroArt";
import { EnquirySection, PageHero } from "@/components/Page";
import { getContent, getSite, metaFor } from "@/lib/server/settings";

export const generateMetadata = () => metaFor("contact");

export default async function ContactPage() {
  const [s, c] = await Promise.all([getSite(), getContent("contact")]);
  return (
    <main id="main">
      <PageHero tone="cream" cols="lg:grid-cols-[1fr_1.15fr] xl:gap-14" aside={<ContactCard site={s} c={c.card} />} {...c.hero}><a href="#enquiry" className="btn btn-gold">{s.labels.book}</a><AskButton className="btn btn-line">{c.hero.ask}</AskButton></PageHero>
      <EnquirySection {...c.enquiry} />
      <div className="h-14 xl:h-24" />
    </main>
  );
}
