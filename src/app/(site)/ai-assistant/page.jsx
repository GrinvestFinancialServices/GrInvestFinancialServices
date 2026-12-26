import { AskButton } from "@/components/ChatWidget";
import { ChatWindow } from "@/components/HeroArt";
import { icons } from "@/components/icons";
import { Item, Stagger } from "@/components/Motion";
import { Heading, More, Note, PageHero, gap, wrap } from "@/components/Page";
import { getContent, metaFor } from "@/lib/server/settings";

export const generateMetadata = () => metaFor("ai-assistant");

export default async function AssistantPage() {
  const c = await getContent("ai-assistant");
  return (
    <main id="main">
      <PageHero {...c.hero} tone="lavender" cols="lg:grid-cols-[1fr_1.15fr] xl:gap-12" aside={<ChatWindow c={c.chat} picture={c.hero.picture} />}>
        <AskButton className="btn btn-gold">{c.hero.button}</AskButton><More href="/ai-usage-policy">AI Usage Policy</More>
      </PageHero>
      <section className={`${wrap} ${gap}`}>
        <Heading pill={c.topics.pill} title={c.topics.title} accent={c.topics.accent} />
        <Stagger className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {c.topics.items.map(({ icon, title: t, q }) => { const Icon = icons[icon]; return <Item key={t} className="card flex flex-col items-start p-6 xl:p-8"><span className="grid size-14 place-items-center rounded-2xl tile"><Icon className="size-7" strokeWidth={1.9} /></span><h3 className="mt-4 text-[1.2rem] font-extrabold text-navy">{t}</h3><p className="mt-2 mb-5 text-[1.05rem] font-medium">“{q}”</p><AskButton question={q} className="btn btn-line mt-auto">{c.topics.button}</AskButton></Item>; })}
        </Stagger>
      </section>
      <div className={`${wrap} pt-10 pb-14 xl:pb-24`}><Note><b className="text-navy">{c.note.title}</b> {c.note.text}</Note></div>
    </main>
  );
}
