import { notFound } from "next/navigation";
import { JsonLd, Note, PageHero, wrap } from "@/components/Page";
import { appData } from "@/lib/seo";
import ToolDesk from "@/components/ToolDesk";
import { findTool, tools } from "@/lib/tools";
import { riskLine } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = () => tools.map((t) => ({ tool: t.slug }));
export async function generateMetadata({ params }) {
  const t = findTool((await params).tool);
  return t ? { title: `${t.name}: Free Online Tool`, description: `${t.text} Free, with a PDF report.`, alternates: { canonical: `/tools/${t.slug}` } } : {};
}

export default async function ToolPage({ params }) {
  const t = findTool((await params).tool);
  if (!t) notFound();
  return (
    <main id="main">
      <JsonLd data={appData(t.name, t.text, `/tools/${t.slug}`)} />
      <PageHero tone={t.tone} overlap art={t.art} kicker={t.name} title={t.title} accent={t.accent} text={t.text} trail={[["Financial Tools", "/tools"]]} />
      <div className={`${wrap} relative z-10 -mt-20 grid gap-8 pb-14 xl:-mt-24 xl:pb-24`}><ToolDesk slug={t.slug} /><Note>The results are estimates and general education based on your own figures. They are not investment advice and not a promise of returns. {riskLine}</Note></div>
    </main>
  );
}
