import { ExternalLink } from "lucide-react";
import { FundTabs, SchemeList, Source } from "@/components/FundParts";
import { MarketLine } from "@/components/HeroArt";
import { Note, PageHero, wrap } from "@/components/Page";
import { StockChart, StockNote, StockTable, StockTape } from "@/components/Stocks";
import { getDirectory, searchSchemes } from "@/lib/server/funds";
import { getContent, metaFor } from "@/lib/server/settings";

export const generateMetadata = () => metaFor("market");

const official = { NSE: "https://www.nseindia.com", BSE: "https://www.bseindia.com" };

export default async function MarketPage() {
  const c = await getContent("market");
  const data = await Promise.all([getDirectory(), searchSchemes({ q: "nifty 50 index fund", plan: "Regular", option: "Growth", group: "Index", size: 12 })]).catch((e) => { console.error("Market page failed.", e.message); return null; });
  return (
    <main id="main">
      <PageHero tone="midnight" cols="md:grid-cols-[1.1fr_1fr] md:min-h-[24rem] xl:min-h-[29rem]" backdrop={<MarketLine src={c.hero.photo} />} {...c.hero} trail={[["Mutual Funds", "/mutual-funds-sip"], ["NAV & Search", "/mutual-funds"]]}><a href="#market-watch" className="btn btn-gold">{c.hero.button}</a></PageHero>
      <div className={`${wrap} grid gap-8 pt-8 pb-14 xl:pb-24`}>
        <div className="min-w-0"><FundTabs current="/mutual-funds/market" />
          <section id="market-watch" className="panel min-w-0 scroll-mt-10 p-5 md:p-8">
            <h2 className="h2">{c.watch.title}</h2><p className="mt-2 text-[1.03rem] font-medium">{c.watch.text}</p>
            <div className="mt-6 overflow-hidden rounded-xl border border-[#e4e3f0] bg-white"><StockTape /></div>
            <div className="mt-4 overflow-hidden rounded-xl border border-[#e4e3f0] bg-white p-2 md:p-4"><StockChart className="h-[30rem]" /></div>
            <div className="mt-4 overflow-hidden rounded-xl border border-[#e4e3f0] bg-white p-2 md:p-4"><StockTable /></div>
            <div className="mt-5"><StockNote /></div>
          </section>
        </div>
        <div><h2 className="h2 mb-6">{c.indices.title}</h2>
          <ul className="grid gap-5 sm:grid-cols-2">
            {c.indices.items.map(({ title: n, text: d, exchange: x }) => <li key={n} className="card p-6 xl:p-8"><h3 className="text-[1.35rem] font-extrabold text-navy">{n}</h3><p className="mt-2 text-[1.03rem] leading-relaxed font-medium">{d}</p><a href={official[x]} target="_blank" rel="noopener noreferrer" className="btn btn-line mt-5">Official Value on {x} <ExternalLink className="size-3.5 text-gold" /><span className="sr-only">(opens in a new tab)</span></a></li>)}
          </ul>
        </div>
        <Note>{c.note.text}</Note>
        {data && data[1].total > 0 && <section><h2 className="h2">{c.index.title}</h2><p className="mt-2 mb-5 text-[1.03rem] font-medium">{c.index.text}</p><SchemeList items={data[1].items} /><div className="mt-6"><Source fetchedAt={data[0].fetchedAt} /></div></section>}
      </div>
    </main>
  );
}
