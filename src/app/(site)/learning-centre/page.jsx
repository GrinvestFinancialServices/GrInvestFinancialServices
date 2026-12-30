import Link from "next/link";
import { ArrowRight, CircleCheck, CircleX } from "lucide-react";
import Glossary from "@/components/Glossary";
import { JsonLd, Note, PageHero, gap, wrap } from "@/components/Page";
import { Lines } from "@/components/Pic";
import { getContent, metaFor } from "@/lib/server/settings";
import { riskLine } from "@/lib/site";

export const generateMetadata = () => metaFor("learning-centre");
const Title = ({ c }) => <h2 className="h2 mb-7"><Lines>{c.title}</Lines> {c.accent && <em className="text-gold">{c.accent}</em>}</h2>;

export default async function LearningPage() {
  const c = await getContent("learning-centre"), words = c.words.list.map((l) => { const i = l.indexOf(":"); return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : null; }).filter(Boolean);
  return (
    <main id="main">
      <PageHero tone="lavender" art="book" kicker={c.hero.kicker} title={c.hero.title} accent={c.hero.accent} text={c.hero.text}><a href="#glossary" className="btn btn-gold">Open the Glossary</a><a href="#myths" className="btn btn-line">Myth or Fact?</a></PageHero>
      <section className={`${wrap} ${gap}`}><Title c={c.steps} />
        <ol className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{c.steps.items.map((s, i) => <li key={s.title} className="card flex flex-col p-6"><span aria-hidden="true" className="tile grid size-11 place-items-center rounded-xl font-serif text-[1.35rem] font-extrabold">{i + 1}</span><h3 className="mt-4 text-[1.25rem] font-extrabold text-navy">{s.title}</h3><p className="mt-1.5 mb-5 font-medium">{s.text}</p>{/^\/(?!\/)[\w\-/#]*$/.test(s.link) && <Link href={s.link} className="btn btn-line mt-auto self-start">{s.button} <ArrowRight className="go size-4 text-gold" /></Link>}</li>)}</ol>
      </section>
      <section id="myths" className={`${wrap} ${gap} scroll-mt-10`}><Title c={c.myths} />
        <ul className="grid gap-5 md:grid-cols-2">{c.myths.items.map((m) => <li key={m.title} className="card overflow-hidden"><p className="flex items-start gap-3 bg-[#fdf1f0] px-5 py-4 font-extrabold text-[#8c1f17]"><CircleX aria-hidden="true" className="mt-0.5 size-5 shrink-0" /><span><span className="sr-only">Myth: </span>{m.title}</span></p><p className="flex items-start gap-3 px-5 py-4 font-medium"><CircleCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-[#1a8a3e]" /><span><span className="sr-only">Fact: </span>{m.text}</span></p></li>)}</ul>
      </section>
      <section id="glossary" className={`${wrap} ${gap} scroll-mt-10`}><Title c={c.words} /><p className="-mt-4 mb-6 max-w-[42rem] text-[1.05rem] font-medium">{c.words.text}</p><Glossary words={words} /></section>
      <div className={`${wrap} pt-8 pb-14 xl:pb-24`}><Note>This page is for education only and is not personal investment advice. {riskLine}</Note></div>
      <JsonLd data={{ "@type": "DefinedTermSet", name: "GRINVEST financial glossary", hasDefinedTerm: words.map(([name, description]) => ({ "@type": "DefinedTerm", name, description })) }} />
    </main>
  );
}
