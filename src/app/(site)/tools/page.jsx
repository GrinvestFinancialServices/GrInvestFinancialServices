import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Art from "@/components/Art";
import { Note, PageHero, gap, wrap } from "@/components/Page";
import { icons } from "@/components/icons";
import { getContent, metaFor } from "@/lib/server/settings";
import { moreTools, tools } from "@/lib/tools";
import { riskLine } from "@/lib/site";

export const generateMetadata = () => metaFor("tools");

export default async function ToolsPage() {
  const { hero: c } = await getContent("tools");
  return (
    <main id="main">
      <PageHero tone="midnight" art="chart" kicker={c.kicker} title={c.title} accent={c.accent} text={c.text} />
      <section aria-label="Tools" className={`${wrap} ${gap}`}><ul className="grid gap-5 md:grid-cols-2">{tools.map((t) => <li key={t.slug}><Link href={`/tools/${t.slug}`} className="card group grid h-full grid-cols-[1fr_7rem] items-center gap-4 p-6 transition duration-300 hover:-translate-y-1.5 hover:shadow-lift sm:grid-cols-[1fr_10rem] md:p-8"><span><b className="block font-serif text-[1.5rem] leading-tight font-extrabold text-navy">{t.name}</b><span className="mt-2 block font-medium">{t.text}</span><span className="mt-4 inline-flex items-center gap-2 font-bold text-gold">Open <ArrowRight className="go size-4" /></span></span><Art name={t.art} sizes="10rem" float={false} className="w-full" /></Link></li>)}</ul></section>
      <section className={`${wrap} ${gap}`}><h2 className="h2 mb-7">More tools <em className="text-gold">to compare and plan</em></h2><ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{moreTools.map(([name, href, icon]) => { const Icon = icons[icon]; return <li key={href}><Link href={href} className="card group flex h-full items-center gap-4 p-5 font-extrabold text-navy transition hover:-translate-y-1 hover:shadow-lift"><span className="tile grid size-12 shrink-0 place-items-center rounded-xl"><Icon className="size-6" /></span>{name}</Link></li>; })}</ul></section>
      <div className={`${wrap} pt-10 pb-14 xl:pb-24`}><Note>All tools are for education. They are not investment advice and not a promise of returns. {riskLine}</Note></div>
    </main>
  );
}
