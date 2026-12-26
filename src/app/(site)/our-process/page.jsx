import { ClipboardList, MessagesSquare } from "lucide-react";
import Art, { Ribbon } from "@/components/Art";
import { StepStrip } from "@/components/HeroArt";
import { Item, Stagger } from "@/components/Motion";
import { ContactButtons, EnquirySection, PageHero, gap, wrap } from "@/components/Page";
import { Lines } from "@/components/Pic";
import { getContent, metaFor } from "@/lib/server/settings";

export const generateMetadata = () => metaFor("our-process");

export default async function ProcessPage() {
  const c = await getContent("our-process"), steps = c.steps.items;
  return (
    <main id="main">
      <PageHero {...c.hero} tone="cream" center below={<StepStrip steps={steps} />}><ContactButtons /></PageHero>
      <section className={`${wrap} ${gap} relative isolate`}>
        <Ribbon className="top-24 right-0 h-40 w-[70%] opacity-70 max-md:hidden" />
        <Ribbon flip className="bottom-32 left-0 h-40 w-[70%] opacity-70 max-md:hidden" />
        <Stagger className="relative grid gap-6 before:absolute before:inset-y-10 before:left-1/2 before:w-[3px] before:-translate-x-1/2 before:rounded-full before:bg-linear-to-b before:from-sand before:via-gold-2 before:to-sand max-md:before:hidden md:gap-10">
          {steps.map(({ picture, title, text, get }, i) => (
            <Item key={title} id={`step-${i + 1}`} className="relative grid scroll-mt-28 items-center gap-5 md:grid-cols-2 md:gap-28">
              <span aria-hidden="true" className="absolute top-1/2 left-1/2 z-10 grid size-16 -translate-1/2 place-items-center rounded-full border-4 border-white bg-linear-to-br from-navy to-navy-2 font-serif text-[1.6rem] font-extrabold text-sand italic shadow-lift max-md:hidden">{i + 1}</span>
              <Art name={picture} sizes="16rem" className={`mx-auto w-[9rem] md:w-[13rem] ${i % 2 ? "" : "md:order-2"}`} />
              <div className="panel p-6 xl:p-9"><h2 className="font-serif text-[1.55rem] font-extrabold text-navy"><span className="md:sr-only">{i + 1}. </span>{title}</h2><p className="mt-2 text-[1.05rem] leading-relaxed font-medium">{text}</p><p className="mt-4 rounded-xl bg-[#fff6e0] px-4 py-3 font-bold text-navy">{get}</p></div>
            </Item>
          ))}
        </Stagger>
      </section>
      {(c.meet.on || c.never.on) && <section className={`${wrap} ${gap} grid gap-5 ${c.meet.on && c.never.on ? "md:grid-cols-2" : ""}`}>
        {c.meet.on && <div className="panel p-6 xl:p-9"><ClipboardList className="size-9 text-gold" /><h2 className="h2 mt-4"><Lines>{c.meet.title}</Lines> {c.meet.accent && <em className="text-gold">{c.meet.accent}</em>}</h2><ul className="mt-4 list-disc space-y-2 pl-6 text-[1.05rem] font-medium marker:text-gold">{c.meet.items.map((b) => <li key={b}>{b}</li>)}</ul></div>}
        {c.never.on && <div className="panel p-6 xl:p-9"><MessagesSquare className="size-9 text-gold" /><h2 className="h2 mt-4"><Lines>{c.never.title}</Lines> {c.never.accent && <em className="text-gold">{c.never.accent}</em>}</h2><ul className="mt-4 list-disc space-y-2 pl-6 text-[1.05rem] font-medium marker:text-gold">{c.never.items.map((b) => <li key={b}>{b}</li>)}</ul></div>}
      </section>}
      <EnquirySection {...c.enquiry} />
      <div className="h-14 xl:h-24" />
    </main>
  );
}
