import Link from "next/link";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { DataError, FundTabs, SchemeList, Source } from "@/components/FundParts";
import SipButton from "@/components/SipButton";
import { PageHero, wrap } from "@/components/Page";
import { getAmcs, searchSchemes } from "@/lib/server/funds";
import { getContent, metaFor } from "@/lib/server/settings";
import { groups } from "@/lib/nav";
import { longDate, number } from "@/lib/format";

export const generateMetadata = () => metaFor("mutual-funds");

const one = (v) => (typeof v === "string" ? v.slice(0, 80) : "");

export default async function FundsPage({ searchParams }) {
  const p = await searchParams, { hero } = await getContent("mutual-funds");
  const f = { q: one(p.q), amc: one(p.amc), group: groups.includes(p.group) ? p.group : "", plan: ["Direct", "Regular"].includes(p.plan) ? p.plan : "", option: ["Growth", "IDCW"].includes(p.option) ? p.option : "", page: Math.max(1, Number.parseInt(p.page, 10) || 1) };
  const data = await Promise.all([searchSchemes(f), getAmcs()]).catch((e) => { console.error("Fund search failed.", e.message); return null; });
  const link = (page) => `/mutual-funds?${new URLSearchParams(Object.entries({ ...f, page: page > 1 ? String(page) : "" }).filter(([, v]) => v))}`;
  const box = "min-h-12 w-full rounded-xl border border-[#d9d8ea] bg-white px-4 font-semibold text-navy";
  return (
    <main id="main">
      <PageHero tone="gold" overlap {...hero} art={hero.picture} trail={[["Mutual Funds", "/mutual-funds-sip"]]}><SipButton /></PageHero>
      <div className={`${wrap} relative z-10 -mt-20 pb-14 xl:-mt-24 xl:pb-24`}>
        {!data ? <DataError /> : (<>
          <form action="/mutual-funds" role="search" className="panel !shadow-lift grid gap-4 p-5 sm:grid-cols-2 md:p-6 xl:grid-cols-[2fr_1.5fr_1.2fr_.9fr_.9fr_auto] xl:items-end">
            <label className="font-bold text-navy sm:col-span-2 xl:col-span-1">Scheme name<input type="search" name="q" defaultValue={f.q} maxLength={80} placeholder="e.g. nifty 50 index" className={`${box} mt-1.5 placeholder:font-medium placeholder:text-[#6d7192]`} /></label>
            <label className="font-bold text-navy">Fund house<select name="amc" defaultValue={f.amc} className={`${box} mt-1.5`}><option value="">All fund houses</option>{data[1].map((a) => <option key={a.slug} value={a.slug}>{a.name}</option>)}</select></label>
            <label className="font-bold text-navy">Category<select name="group" defaultValue={f.group} className={`${box} mt-1.5`}><option value="">All categories</option>{groups.map((g) => <option key={g}>{g}</option>)}</select></label>
            <label className="font-bold text-navy">Plan<select name="plan" defaultValue={f.plan} className={`${box} mt-1.5`}><option value="">Both</option><option>Regular</option><option>Direct</option></select></label>
            <label className="font-bold text-navy">Option<select name="option" defaultValue={f.option} className={`${box} mt-1.5`}><option value="">All</option><option>Growth</option><option>IDCW</option></select></label>
            <button type="submit" className="btn btn-navy !min-h-12"><Search className="size-4" /> Search</button>
          </form>
          <div className="mt-7"><FundTabs current="/mutual-funds" /></div>
          <p role="status" className="mb-3 text-[1.02rem] font-semibold"><b className="text-navy">{number(data[0].total)}</b> schemes found. Latest NAV day: <b className="text-navy">{longDate(data[0].date)}</b></p>
          {data[0].total ? <SchemeList items={data[0].items} /> : <p className="card p-8 text-center text-[1.05rem] font-semibold">No scheme matches your search. Try fewer words or another category.</p>}
          {data[0].pages > 1 && (
            <nav aria-label="Pages" className="mt-6 flex items-center justify-center gap-4 font-bold text-navy">
              {data[0].page > 1 && <Link href={link(data[0].page - 1)} className="btn btn-line"><ChevronLeft className="size-4 text-gold" /> Previous</Link>}
              <span className="tabular-nums">Page {data[0].page} of {data[0].pages}</span>
              {data[0].page < data[0].pages && <Link href={link(data[0].page + 1)} className="btn btn-line">Next <ChevronRight className="size-4 text-gold" /></Link>}
            </nav>
          )}
          <div className="mt-8"><Source fetchedAt={data[0].fetchedAt} /></div>
        </>)}
      </div>
    </main>
  );
}
