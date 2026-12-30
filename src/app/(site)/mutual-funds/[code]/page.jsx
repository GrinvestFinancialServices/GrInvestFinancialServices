import Link from "next/link";
import { cache } from "react";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { AskButton } from "@/components/ChatWidget";
import { Change, DataError, FundTabs, Source, fundTitle } from "@/components/FundParts";
import NavExplorer from "@/components/NavExplorer";
import { More, PageHero, wrap } from "@/components/Page";
import { amcSites } from "@/lib/content/amcs";
import ReportBar from "@/components/ReportBar";
import { schemeReport } from "@/lib/fund-reports";
import { getDirectory, getHistory, getScheme } from "@/lib/server/funds";
import { longDate, percent } from "@/lib/format";

const load = cache(async (code) => { try { return { s: await getScheme(code) }; } catch (e) { console.error("Fund page failed.", e.message); return { failed: true }; } });

export async function generateMetadata({ params }) {
  const { s } = await load((await params).code);
  return s ? { title: `${fundTitle(s)}: NAV & Returns`, description: `Latest NAV, NAV history and past returns of ${fundTitle(s)}, from AMFI data.`, alternates: { canonical: `/mutual-funds/${s.code}` } } : { title: "Mutual fund scheme" };
}

export default async function FundPage({ params }) {
  const { code } = await params, { s, failed } = await load(code);
  if (failed) return <main id="main"><PageHero narrow kicker="Scheme" title="Mutual fund" accent="scheme" trail={[["Mutual Funds", "/mutual-funds-sip"], ["NAV & Search", "/mutual-funds"]]} /><div className={`${wrap} py-14`}><DataError /></div></main>;
  if (!s) notFound();
  const [h, dir] = await Promise.all([getHistory(s.code), getDirectory()]);
  const growth = s.option === "Growth", site = amcSites[s.amcSlug];
  const siblings = dir.schemes.filter((x) => x.name === s.name && x.amcSlug === s.amcSlug && x.code !== s.code);
  const facts = [["Fund house", s.amc], ["Category", s.category], ["Structure", s.type], ["Plan", s.plan], ["Option", s.optionText || s.option], ["AMFI scheme code", s.code], s.isin.length && ["ISIN", s.isin.join(", ")], h.points.length && ["First NAV in our data", longDate(h.points[0][0])]].filter(Boolean);
  return (
    <main id="main">
      <PageHero narrow kicker={s.name} title={s.name} text={`${s.amc} · ${s.category} · ${s.plan} plan · ${s.optionText || s.option}`} trail={[["Mutual Funds", "/mutual-funds-sip"], ["NAV & Search", "/mutual-funds"]]}
        aside={
          <div className="rounded-[1.6rem] bg-linear-to-br from-navy to-navy-2 p-6 text-white shadow-lift md:p-8">
            <p className="font-semibold text-white/90">Latest NAV · {longDate(s.date)}</p>
            <p className="mt-1 font-serif text-[2.7rem] leading-tight font-extrabold text-sand tabular-nums">₹{s.nav.toFixed(4)}</p>
            {s.prev ? <p className="mt-3 flex flex-wrap items-center gap-3 font-semibold"><span className="rounded-full bg-white px-3 py-0.5"><Change value={s.change} /></span><span className="text-white/90">from ₹{s.prev.toFixed(4)} on {longDate(s.prevDate)}</span></p> : <p className="mt-3 font-medium text-white/85">The previous NAV is not available.</p>}
          </div>
        }>
        <Link href={`/mutual-funds/compare?codes=${s.code}`} className="btn btn-gold">Compare This Fund</Link><AskButton question={`Explain this fund category in simple words: ${s.category}.`} className="btn btn-line">Explain the Category</AskButton>
      </PageHero>

      <div className={`${wrap} grid gap-7 pt-8 pb-14 xl:pb-24`}>
        <FundTabs />
        {h.points.length > 1 ? <NavExplorer code={s.code} name={s.name} points={h.points} growth={growth} /> : <p className="card p-7 text-[1.05rem] font-semibold">Past NAVs are not available for this scheme right now.</p>}

        {h.points.length > 1 && (
          <section className="panel p-5 md:p-8">
            <h2 className="h2 !text-[1.6rem]">Past returns</h2>
            {growth ? (<>
              <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
                {h.returns.map((r) => <li key={r.key} className="rounded-2xl border border-[#e4e3f0] bg-white p-4"><p className="font-semibold">{r.label}</p><p className="mt-1 text-[1.45rem] font-extrabold text-navy tabular-nums">{r.value === null ? "–" : percent(r.value, true)}</p><p className="text-[0.86rem] font-medium">{r.value === null ? "Not enough history" : `${r.yearly ? "per year" : "total"}, from ${longDate(r.from)}`}</p></li>)}
              </ul>
              <p className="mt-5 text-[0.97rem] leading-relaxed font-medium"><b className="text-navy">How we calculate:</b> we compare the NAV on {longDate(h.points.at(-1)[0])} with the NAV on the start date, or on the last business day before it. Up to one year, the figure is the total growth. For longer periods, it is the compounded yearly growth (CAGR). Taxes and exit loads are not included. Past performance does not guarantee future returns.</p>
            </>) : <p className="mt-3 text-[1.03rem] leading-relaxed font-medium">We show returns only for the Growth option. This option pays money out from time to time, which lowers its NAV, so the NAV alone would give a wrong picture.</p>}
          </section>
        )}

        <div className="grid gap-7 xl:grid-cols-2">
          <section className="panel p-5 md:p-8">
            <h2 className="h2 !text-[1.6rem]">Scheme details</h2>
            <dl className="mt-4">{facts.map(([k, v]) => <div key={k} className="flex justify-between gap-6 border-b border-[#ececf6] py-3 last:border-0"><dt className="font-medium">{k}</dt><dd className="text-right font-bold break-words text-navy">{v}</dd></div>)}</dl>
            {siblings.length > 0 && <><h3 className="mt-6 font-extrabold text-navy">Other plans and options</h3><ul className="mt-3 flex flex-wrap gap-2">{siblings.slice(0, 10).map((x) => <li key={x.code}><Link href={`/mutual-funds/${x.code}`} className="flex min-h-10 items-center rounded-full border border-[#dcd9ef] bg-white px-4 text-[0.93rem] font-bold text-navy hover:border-gold">{x.plan} · {x.optionText || x.option}</Link></li>)}</ul></>}
          </section>
          <section className="panel p-5 md:p-8">
            <h2 className="h2 !text-[1.6rem]">Check before you invest</h2>
            <p className="mt-3 text-[1.03rem] leading-relaxed font-medium">AMFI’s public NAV file does not include the items below. Please read them in the latest factsheet and Scheme Information Document from the fund house.</p>
            <ul className="mt-4 grid list-disc gap-x-6 gap-y-1.5 pl-6 text-[1rem] font-semibold text-navy marker:text-gold sm:grid-cols-2">{["Riskometer", "Fund objective", "Benchmark", "Fund manager", "Expense ratio", "Exit load", "Minimum investment and SIP", "Fund size (AUM)", "Portfolio and top holdings", "Asset and sector allocation"].map((x) => <li key={x}>{x}</li>)}</ul>
            <div className="mt-6 flex flex-wrap gap-3">{site && <a href={site} target="_blank" rel="noopener noreferrer" className="btn btn-line">Fund House Website <ExternalLink className="size-4 text-gold" /><span className="sr-only">(opens in a new tab)</span></a>}<More href="/contact">Ask Our Team</More></div>
          </section>
        </div>
        <ReportBar title="Save or share this scheme" kind="scheme" report={schemeReport({ s, h, facts, title: fundTitle(s) })} text={`${fundTitle(s)}\nLatest NAV: ₹${s.nav.toFixed(4)} (${longDate(s.date)})\nSource: AMFI. Past performance does not guarantee future returns.`} />
        <Source fetchedAt={dir.fetchedAt} history />
      </div>
    </main>
  );
}
