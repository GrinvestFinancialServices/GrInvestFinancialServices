import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { calculatorIcons } from "@/components/icons";
import { AskButton } from "@/components/ChatWidget";
import { CalculatorWidgets } from "@/components/HeroArt";
import { Item, Stagger } from "@/components/Motion";
import { Note, PageHero, gap, wrap } from "@/components/Page";
import { calculators } from "@/lib/calculators";
import { getContent, metaFor } from "@/lib/server/settings";

export const generateMetadata = () => metaFor("calculators");

const groups = ["Investment", "Planning", "Loan"];

export default async function CalculatorsPage() {
  const c = await getContent("calculators");
  return (
    <main id="main">
      <PageHero {...c.hero} tone="navy" cols="lg:grid-cols-[1fr_1.45fr] xl:gap-10" aside={<CalculatorWidgets picture={c.hero.picture} />}>
        <AskButton question="Which calculator is right for me?" className="btn btn-gold">{c.hero.button}</AskButton>
      </PageHero>
      {groups.map((g) => (
        <section key={g} className={`${wrap} ${gap}`}>
          <h2 className="h2">{c.groups[g]}</h2>
          <Stagger gap={0.03} className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {calculators.filter((x) => x.group === g).map((x) => {
              const Icon = calculatorIcons[x.slug];
              return <Item key={x.slug}><Link href={`/calculators/${x.slug}`} className="card group flex h-full flex-col p-5 transition duration-300 hover:-translate-y-1 hover:border-gold-2 hover:shadow-lift xl:p-6"><span className="flex items-center justify-between"><span className="grid size-12 place-items-center rounded-2xl transition group-hover:scale-110 group-hover:-rotate-6 tile"><Icon className="size-6" strokeWidth={1.9} /></span><ArrowRight className="size-4 text-gold transition group-hover:translate-x-1" /></span><h3 className="mt-4 text-[1.15rem] font-extrabold text-navy">{x.name}</h3><p className="mt-1 text-[0.98rem] leading-snug font-medium">{c.each[`${x.slug}-blurb`]}</p></Link></Item>;
            })}
          </Stagger>
        </section>
      ))}
      <div className={`${wrap} pt-10 pb-14 xl:pb-24`}><Note>{c.groups.note}</Note></div>
    </main>
  );
}
