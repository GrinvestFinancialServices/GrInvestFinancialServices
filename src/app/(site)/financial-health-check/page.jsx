import PlanningTool from "@/components/PlanningTool";
import { Note, PageHero, wrap } from "@/components/Page";
import { getContent, metaFor } from "@/lib/server/settings";

export const generateMetadata = () => metaFor("financial-health-check");

export default async function FinancialHealthPage() {
  const c = await getContent("financial-health-check");
  return (
    <main id="main">
      <PageHero tone="navy" overlap art={c.hero.picture} kicker={c.hero.kicker} title={c.hero.title} accent={c.hero.accent} text={c.hero.text} trail={[["Calculators", "/calculators"]]} />
      <div className={`${wrap} relative z-10 -mt-20 grid gap-8 pb-14 xl:-mt-24 xl:pb-24`}><PlanningTool /><Note>{c.note.text}</Note></div>
    </main>
  );
}
