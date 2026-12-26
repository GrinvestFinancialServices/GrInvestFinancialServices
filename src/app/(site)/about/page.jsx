import Pic, { Lines } from "@/components/Pic";
import { HeartHandshake } from "lucide-react";
import Art from "@/components/Art";
import { Item, Reveal, Stagger } from "@/components/Motion";
import { FamilyBackdrop } from "@/components/HeroArt";
import { ContactButtons, EnquirySection, Heading, More, PageHero, gap, wrap } from "@/components/Page";
import { getContent, metaFor } from "@/lib/server/settings";

export const generateMetadata = () => metaFor("about");

export default async function AboutPage() {
  const c = await getContent("about");
  return (
    <main id="main">
      <PageHero {...c.hero} tone="cream" card cols="md:grid-cols-[1.15fr_1fr] xl:grid-cols-[1fr_1.15fr]" backdrop={<FamilyBackdrop src={c.hero.photo} alt={c.hero.alt} />}>
        <ContactButtons />
      </PageHero>

      {c.guide.on && <section className={`${wrap} ${gap} grid items-center gap-9 md:grid-cols-[minmax(0,22rem)_1fr] xl:gap-20`}>
        <Reveal dir="left">
          <figure className="relative mx-auto max-w-[22rem] overflow-hidden rounded-[2rem] bg-linear-to-b from-[#fff3d8] to-[#f3c969] shadow-lift">
            <Pic src={c.guide.photo} alt={c.guide.name} width={1086} height={1448} sizes="22rem" className="h-auto w-full" />
            <figcaption className="absolute inset-x-4 bottom-4 rounded-2xl bg-white/95 px-5 py-3"><span className="block font-serif text-[1.4rem] font-extrabold text-navy">{c.guide.name}</span><span className="font-semibold">{c.guide.role}</span></figcaption>
          </figure>
        </Reveal>
        <div>
          <Heading pill={c.guide.pill} title={c.guide.title} accent={c.guide.accent} />
          <Reveal className="mt-5 max-w-[44rem] space-y-4 text-[1.08rem] leading-[1.75] font-medium">
            {c.guide.text.map((t) => <p key={t}>{t}</p>)}
          </Reveal>
          <div className="mt-7"><More href="/our-process">{c.guide.button}</More></div>
        </div>
      </section>}

      {c.values.on && <section className={`${wrap} ${gap}`}>
        <Heading center pill={c.values.pill} title={c.values.title} accent={c.values.accent} />
        <Stagger className="mt-9 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {c.values.items.map(({ picture, title, text }) => <Item key={title} className="card p-6 xl:p-8"><Art name={picture} sizes="7rem" float={false} className="h-20 w-auto" /><h3 className="mt-4 text-[1.2rem] font-extrabold text-navy">{title}</h3><p className="mt-1.5 text-[1.03rem] leading-relaxed font-medium">{text}</p></Item>)}
        </Stagger>
      </section>}

      {c.promise.on && <section className={`${wrap} ${gap}`}>
        <Reveal className="grid items-center gap-6 rounded-[1.6rem] bg-linear-to-br from-navy to-navy-2 p-7 text-white shadow-lift md:grid-cols-[auto_1fr] md:p-10 xl:gap-10">
          <HeartHandshake className="size-16 text-sand" strokeWidth={1.4} />
          <div><h2 className="h2 !text-white"><Lines>{c.promise.title}</Lines> {c.promise.accent && <em className="text-gold-2">{c.promise.accent}</em>}</h2><p className="mt-3 text-[1.08rem] font-medium text-white/90">{c.promise.text}</p></div>
        </Reveal>
      </section>}
      <EnquirySection {...c.enquiry} />
      <div className="h-14 xl:h-24" />
    </main>
  );
}
