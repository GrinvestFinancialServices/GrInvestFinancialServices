import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { icons } from "@/components/icons";
import { Reveal } from "@/components/Motion";
import { ContactButtons, FaqSection, Note, PageHero, gap, wrap } from "@/components/Page";
import { Lines } from "@/components/Pic";
import ServiceResume from "@/components/ServiceResume";
import { ACTION_NOTE, PROOF_NOTE, groups, services } from "@/lib/service-desk";
import { getContent, metaFor } from "@/lib/server/settings";

export const generateMetadata = () => metaFor("service-centre");

export default async function ServiceCentrePage() {
  const c = await getContent("service-centre");
  return (
    <main id="main">
      <PageHero tone="navy" art={c.hero.picture} kicker={c.hero.kicker} title={c.hero.title} accent={c.hero.accent} text={c.hero.text}><a href="#services" className="btn btn-gold">Choose a Service <ArrowRight className="go size-4" /></a><ContactButtons book={false} light /></PageHero>
      <div id="services" className={`${wrap} ${gap} grid scroll-mt-16 gap-10`}>{Object.entries(groups).map(([k, name]) => (
        <section key={k} aria-label={name}><h2 className="font-serif text-[1.6rem] font-extrabold text-navy">{name}</h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{services.filter((s) => s.group === k).map((s) => { const Icon = icons[s.icon]; return (
            <li key={s.slug}><Link href={`/service-centre/${s.slug}`} className="group card flex h-full items-start gap-4 p-5 transition hover:-translate-y-1 hover:shadow-lift"><span className="tile grid size-12 shrink-0 place-items-center rounded-xl"><Icon className="size-6" /></span><span className="min-w-0"><span className="block text-[1.1rem] leading-snug font-extrabold text-navy group-hover:text-gold">{s.name}</span><span className="mt-1 block leading-snug font-medium">{s.blurb}</span></span></Link></li>); })}</ul></section>))}
      </div>
      <section className={`${wrap} ${gap}`}><div className="panel grid overflow-hidden lg:grid-cols-[1fr_1.5fr]">
        <div className="bg-linear-to-br from-navy to-navy-2 p-6 text-white md:p-8 xl:p-[2.8rem]"><h2 className="h2 !text-white"><Lines>{c.steps.title}</Lines> {c.steps.accent && <em className="text-gold-2">{c.steps.accent}</em>}</h2>
          <ol className="mt-6 space-y-5">{c.steps.items.map((t, i) => <li key={t} className="flex gap-4"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/10 font-serif text-[1.15rem] font-extrabold text-sand">{i + 1}</span><span className="pt-1.5 text-[1.03rem] leading-relaxed font-medium">{t}</span></li>)}</ol></div>
        <div className="min-w-0 p-5 md:p-8 xl:p-[2.8rem]"><h2 className="h2"><Lines>{c.resume.title}</Lines> {c.resume.accent && <em className="text-gold">{c.resume.accent}</em>}</h2><p className="mt-3 mb-5 text-[1.05rem] leading-relaxed font-medium">{c.resume.text}</p><ServiceResume /></div>
      </div></section>
      <section className={`${wrap} ${gap}`}><Reveal className="panel p-6 md:p-8"><h2 className="font-serif text-[1.6rem] font-extrabold text-navy">{c.safety.title}</h2><ul className="mt-5 grid gap-4 md:grid-cols-2">{c.safety.items.map((t) => <li key={t} className="flex gap-3 text-[1.02rem] leading-relaxed font-medium"><ShieldCheck className="mt-0.5 size-6 shrink-0 text-gold" />{t}</li>)}</ul></Reveal></section>
      <FaqSection items={c.faq.items.map((x) => [x.q, x.a])} />
      <div className={`${wrap} pt-10 pb-14 xl:pb-24`}><Note>{ACTION_NOTE} {PROOF_NOTE}</Note></div>
    </main>
  );
}
