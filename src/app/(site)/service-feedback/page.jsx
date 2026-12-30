import { PageHero, wrap } from "@/components/Page";
import ServiceFeedback from "@/components/ServiceFeedback";

export const metadata = { title: "Service Feedback", description: "Tell GRINVEST how our service was.", robots: { index: false } };

export default function ServiceFeedbackPage() {
  return (
    <main id="main">
      <PageHero tone="cream" center overlap kicker="Service Feedback" title="How was" accent="our service?" text="Four short questions. It takes less than a minute." trail={[["Service Centre", "/service-centre"]]} />
      <div className={`${wrap} relative z-10 -mt-20 pb-14 xl:-mt-24 xl:pb-24`}><section className="panel mx-auto max-w-[46rem] !shadow-lift p-5 md:p-9"><ServiceFeedback /></section></div>
    </main>
  );
}
