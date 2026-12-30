import Link from "next/link";
import { Check, Info, Rocket } from "lucide-react";
import CalculatorTool from "@/components/CalculatorTool";
import { AskButton } from "@/components/ChatWidget";
import SipButton from "@/components/SipButton";
import { calculatorIcons } from "@/components/icons";
import { calcArt } from "@/lib/art";
import { ContactButtons, JsonLd, More, Note, PageHero, wrap } from "@/components/Page";
import { appData } from "@/lib/seo";
import { calculators, findCalculator } from "@/lib/calculators";
import { getContent } from "@/lib/server/settings";

export const dynamicParams = false;
export const generateStaticParams = () => calculators.map((c) => ({ slug: c.slug }));
export async function generateMetadata({ params }) {
  const c = findCalculator((await params).slug), { each } = await getContent("calculators");
  return { title: `${c.name} Calculator${c.name.length < 24 ? ": Free & Online" : ""}`, description: `${each[`${c.slug}-blurb`]} Free ${c.name} calculator with charts, a yearly table and clear assumptions.`, alternates: { canonical: `/calculators/${c.slug}` } };
}

export default async function CalculatorPage({ params }) {
  const c = findCalculator((await params).slug), loan = c.group === "Loan", { each, single: t } = await getContent("calculators");
  const others = calculators.filter((x) => x.group === c.group && x.slug !== c.slug).slice(0, 6);
  return (
    <main id="main">
      <JsonLd data={appData(`${c.name} Calculator`, each[`${c.slug}-blurb`], `/calculators/${c.slug}`)} />
      <PageHero tone="navy" overlap art={calcArt[c.slug] ?? "coins"} kicker={c.name} title={c.name} accent="Calculator" text={each[`${c.slug}-about`]} trail={[["Calculators", "/calculators"]]} />
      <div className={`${wrap} relative z-10 -mt-20 xl:-mt-24`}><CalculatorTool slug={c.slug} /></div>
      <div className={`${wrap} grid gap-5 pt-8 pb-14 lg:grid-cols-2 xl:gap-7 xl:pb-24`}>
        <section className="panel p-6 md:p-8">
          <h2 className="flex items-center gap-3 font-serif text-[1.5rem] font-extrabold text-navy"><span className="tile grid size-12 place-items-center rounded-2xl"><Info className="size-6" /></span>{t.assume}</h2>
          <ul className="mt-5 space-y-3 text-[1.02rem] leading-relaxed font-medium">{c.assumptions.map((a) => <li key={a} className="flex gap-3"><Check className="mt-1 size-5 shrink-0 text-gold" strokeWidth={2.6} />{a}</li>)}</ul>
          <div className="mt-6"><Note>{loan ? t.loan : t.note}</Note></div>
        </section>
        <section className="panel p-6 md:p-8">
          <h2 className="flex items-center gap-3 font-serif text-[1.5rem] font-extrabold text-navy"><span className="tile grid size-12 place-items-center rounded-2xl"><Rocket className="size-6" /></span>{t.next}</h2>
          <p className="mt-3 text-[1.02rem] leading-relaxed font-medium">{t.text}</p>
          <div className="mt-5 flex flex-wrap gap-3">{!loan && <SipButton />}<AskButton question={`Explain the ${c.name} calculator in simple words.`}>{t.ask}</AskButton><ContactButtons book={loan} /></div>
          <h3 className="mt-8 font-extrabold text-navy">{t.related}</h3>
          <ul className="mt-3 flex flex-wrap gap-2">{others.map((o) => { const I = calculatorIcons[o.slug]; return <li key={o.slug}><Link href={`/calculators/${o.slug}`} className="flex min-h-10 items-center gap-2 rounded-full border border-[#e4e3f0] bg-white px-4 font-bold text-navy hover:border-gold"><I className="size-4 text-gold" />{o.name}</Link></li>; })}</ul>
          <div className="mt-6"><More href="/calculators">{t.all}</More></div>
        </section>
      </div>
    </main>
  );
}
