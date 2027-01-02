import Art from "@/components/Art";
import { FaqProvider, FaqResults, FaqSearch } from "@/components/FaqSearch";
import { Reveal } from "@/components/Motion";
import { EnquirySection, JsonLd, PageHero, gap, wrap } from "@/components/Page";
import { getFaqs } from "@/lib/server/content";
import { getContent, metaFor } from "@/lib/server/settings";

export const generateMetadata = () => metaFor("faq");

// Speech bubbles at both sides of the search box, on wide screens only.
function HeroPictures({ left, right }) {
  return <div aria-hidden="true" className="absolute inset-0 -z-10 max-xl:hidden"><Art name={right} preload sizes="18rem" className="absolute top-1/2 right-[3%] w-[16rem] -translate-y-1/2" /><Art name={left} sizes="14rem" className="absolute bottom-[8%] left-[4%] w-[12rem] -rotate-6" /></div>;
}

export default async function FaqPage() {
  const [own, c, home] = await Promise.all([getFaqs(), getContent("faq"), getContent("home")]);
  const items = [...own, ...home.faq.more.filter((x) => !own.some(([q]) => q === x.q)).map((x) => [x.q, x.a])];
  return (
    <main id="main">
      <FaqProvider>
      <PageHero tone="lavender" center backdrop={<HeroPictures left={c.hero.left} right={c.hero.right} />} {...c.hero}><FaqSearch /></PageHero>
      <section id="answers" aria-label="Questions and answers" className={`${wrap} ${gap} scroll-mt-10`}><Reveal className="mx-auto max-w-[60rem]"><FaqResults items={items} /></Reveal></section>
      </FaqProvider>
      <JsonLd data={{ "@type": "FAQPage", mainEntity: items.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) }} />
      <EnquirySection {...c.enquiry} />
      <div className="h-14 xl:h-24" />
    </main>
  );
}
