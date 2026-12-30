import BookingForm from "@/components/BookingForm";
import { ContactButtons, PageHero, gap, wrap } from "@/components/Page";
import { Lines } from "@/components/Pic";
import { getContent, metaFor } from "@/lib/server/settings";

export const generateMetadata = () => metaFor("book");

export default async function BookPage() {
  const c = await getContent("book");
  return (
    <main id="main">
      <PageHero tone="cream" art={c.hero.picture} kicker={c.hero.kicker} title={c.hero.title} accent={c.hero.accent} text={c.hero.text}><ContactButtons book={false} /></PageHero>
      <section className={`${wrap} ${gap} pb-14 xl:pb-24`}>
        <div className="panel grid overflow-hidden lg:grid-cols-[1fr_2.1fr]">
          <div className="bg-linear-to-br from-navy to-navy-2 p-6 text-white md:p-8 xl:p-[2.8rem]">
            <h2 className="h2 !text-white"><Lines>{c.steps.title}</Lines> {c.steps.accent && <em className="text-gold-2">{c.steps.accent}</em>}</h2>
            <ol className="mt-6 space-y-5">{c.steps.items.map((t, i) => <li key={t} className="flex gap-4"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/10 font-serif text-[1.15rem] font-extrabold text-sand">{i + 1}</span><span className="pt-1.5 text-[1.03rem] leading-relaxed font-medium">{t}</span></li>)}</ol>
            <p className="mt-8 border-t border-white/15 pt-6 text-[0.95rem] leading-relaxed font-medium text-white/85">{c.steps.note}</p>
          </div>
          <div className="min-w-0 p-5 md:p-8 xl:p-[2.8rem]"><BookingForm closed={c.closed.text} /></div>
        </div>
      </section>
    </main>
  );
}
