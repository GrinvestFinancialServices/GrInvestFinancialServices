import NewsletterDesk from "@/components/NewsletterDesk";
import { PageHero, wrap } from "@/components/Page";
import { mailReady } from "@/lib/server/outbox";
import { getContent, metaFor } from "@/lib/server/settings";

export const generateMetadata = () => metaFor("newsletter");

export default async function NewsletterPage() {
  const c = await getContent("newsletter");
  return (
    <main id="main">
      <PageHero tone="cream" center overlap kicker={c.hero.kicker} title={c.hero.title} accent={c.hero.accent} text={c.hero.text} />
      <div className={`${wrap} relative z-10 -mt-20 pb-14 xl:-mt-24 xl:pb-24`}><section aria-label="Newsletter" className="panel mx-auto max-w-[46rem] !shadow-lift p-5 md:p-9"><NewsletterDesk ready={mailReady()} /></section></div>
    </main>
  );
}
