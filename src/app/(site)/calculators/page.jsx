import CalculatorFinder from "@/components/CalculatorFinder";
import { AskButton } from "@/components/ChatWidget";
import { CalculatorWidgets } from "@/components/HeroArt";
import { Note, PageHero, gap, wrap } from "@/components/Page";
import { calculators } from "@/lib/calculators";
import { getContent, metaFor } from "@/lib/server/settings";

export const generateMetadata = () => metaFor("calculators");

const groups = ["SIP", "Investment", "Income", "Funds", "Planning", "Loan"];

export default async function CalculatorsPage() {
  const c = await getContent("calculators");
  return (
    <main id="main">
      <PageHero {...c.hero} tone="navy" cols="lg:grid-cols-[1fr_1.45fr] xl:gap-10" aside={<CalculatorWidgets picture={c.hero.picture} />}>
        <AskButton question="Which calculator is right for me?" className="btn btn-gold">{c.hero.button}</AskButton>
      </PageHero>
      <CalculatorFinder className={`${wrap} ${gap}`} groups={groups.map((g) => [g, c.groups[g]])} list={calculators.map(({ slug, name, group }) => ({ slug, name, group, blurb: c.each[`${slug}-blurb`] }))} />
      <div className={`${wrap} pt-10 pb-14 xl:pb-24`}><Note>{c.groups.note}</Note></div>
    </main>
  );
}
