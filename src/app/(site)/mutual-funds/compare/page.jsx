import Link from "next/link";
import { Plus, Search, TriangleAlert, X } from "lucide-react";
import { Change, DataError, FundTabs, SchemeList, Source } from "@/components/FundParts";
import { VersusCards } from "@/components/HeroArt";
import CompareChart from "@/components/CompareChart";
import { seriesColors } from "@/lib/colors";
import { PageHero, wrap } from "@/components/Page";
import ReportBar from "@/components/ReportBar";
import { compareReport } from "@/lib/fund-reports";
import { getDirectory, getHistory, getScheme, searchSchemes } from "@/lib/server/funds";
import { getContent, getSettings, metaFor } from "@/lib/server/settings";
import { navOn } from "@/lib/nav";
import { longDate, money, percent } from "@/lib/format";

export const generateMetadata = () => metaFor("compare");

/** Searches that give funds of one kind, so that the comparison is fair. */
const kinds = [["Nifty 50 index", "nifty 50 index"], ["Large cap", "large cap"], ["Flexi cap", "flexi cap"], ["Mid cap", "mid cap"], ["ELSS (tax saving)", "elss"], ["Aggressive hybrid", "aggressive hybrid"], ["Liquid", "liquid"]].map(([l, q]) => [l, `${q} regular growth`]);
const PUT = 10_000;

/** Growth of ₹100 from the first day that all schemes share, up to five years back. */
function growth(list) {
  const end = list.map((x) => x.h.points.at(-1)[0]).sort()[0], five = `${Number(end.slice(0, 4)) - 5}${end.slice(4)}`;
  const start = [five, ...list.map((x) => x.h.points[0][0])].sort().at(-1);
  if (start >= end) return null;
  const a = Date.parse(start), z = Date.parse(end), n = Math.min(260, Math.max(2, Math.round((z - a) / 86_400_000)));
  const x = Array.from({ length: n + 1 }, (_, i) => new Date(a + ((z - a) * i) / n).toISOString().slice(0, 10));
  return { x, series: list.map(({ s, h }) => { const base = navOn(h.points, start)?.[1]; return { name: s.name, data: x.map((d) => { const v = navOn(h.points, d)?.[1]; return base && v ? (v / base) * 100 : null; }) }; }) };
}

export default async function ComparePage({ searchParams }) {
  const p = await searchParams, codes = [...new Set((typeof p.codes === "string" ? p.codes : "").split(",").filter((c) => /^\d{5,7}$/.test(c)))].slice(0, 3), q = typeof p.q === "string" ? p.q.slice(0, 80) : "";
  const c = await getContent("compare");
  let list, found, dir, failed, example;
  try {
    dir = await getDirectory();
    list = (await Promise.all(codes.map(async (c) => { const s = await getScheme(c); return s && { s, h: await getHistory(s.code) }; }))).filter(Boolean);
    // The top banner shows the chosen funds. Before that, the example funds from Website Settings > Home page.
    if (list.length < 2) example = (await Promise.all((await getSettings()).featured.split(",").slice(0, 2).map(async (c) => { const s = await getScheme(c); return s && { s, h: await getHistory(s.code) }; }))).filter(Boolean);
    found = q && list.length < 3 ? await searchSchemes({ q, size: 10 }) : null;
  } catch (e) { console.error("Fund comparison failed.", e.message); failed = true; }
  const have = list?.map((x) => String(x.s.code)) || [], url = (c) => `/mutual-funds/compare${c.length ? `?codes=${c.join(",")}` : ""}`;
  const ready = list?.filter((x) => x.s.option === "Growth" && x.h.points.length > 1) || [], chart = ready.length > 1 ? growth(ready) : null;
  const ret = (x, key) => (x.s.option === "Growth" ? x.h.returns.find((r) => r.key === key) : null);
  const rows = list?.length && [
    ["Fund house", (x) => x.s.amc], ["Category", (x) => x.s.category], ["Plan and option", (x) => `${x.s.plan} · ${x.s.optionText || x.s.option}`], ["Latest NAV", (x) => `₹${x.s.nav.toFixed(4)}`], ["NAV date", (x) => longDate(x.s.date)], ["Change from previous NAV", (x) => <Change value={x.s.change} />],
    ...[["1M", "1 month (total)"], ["3M", "3 months (total)"], ["6M", "6 months (total)"], ["1Y", "1 year (total)"], ["3Y", "3 years (per year)"], ["5Y", "5 years (per year)"], ["10Y", "10 years (per year)"]].map(([k, l]) => [l, (x) => { const r = ret(x, k); return r?.value == null ? "–" : percent(r.value, true); }]),
    ...[["1Y", 1], ["3Y", 3], ["5Y", 5]].map(([k, n]) => [`${money(PUT)} invested ${n} year${n > 1 ? "s" : ""} ago is now`, (x) => { const r = ret(x, k); return r?.value == null ? "–" : money(PUT * (1 + r.value / 100) ** n); }]),
    // Our source has no such data, so the table says so instead of leaving a doubt.
    ...["Benchmark", "Fund size (AUM)", "Expense ratio", "Riskometer", "Fund manager", "Portfolio"].map((l) => [l, () => "See the factsheet"]),
  ];
  const top = failed ? [] : list.length > 1 ? list.slice(0, 2) : example, mixed = list?.length > 1 && new Set(list.map((x) => x.s.category)).size > 1;
  return (
    <main id="main">
      <PageHero tone="cream" cols="lg:grid-cols-[1fr_1.1fr] xl:gap-16" aside={top.length > 1 && <VersusCards funds={top} example={list.length < 2} />} {...c.hero} trail={[["Mutual Funds", "/mutual-funds-sip"], ["NAV & Search", "/mutual-funds"]]} />
      <div className={`${wrap} grid gap-7 pt-8 pb-14 xl:pb-24`}>
        <FundTabs current="/mutual-funds/compare" />
        {failed ? <DataError /> : (<>
          {list.length < 3 && (
            <div className="panel p-5 md:p-6">
            <form action="/mutual-funds/compare" role="search" className="flex flex-wrap items-end gap-3">
              {have.length > 0 && <input type="hidden" name="codes" value={have.join(",")} />}
              <label className="min-w-[14rem] flex-1 font-bold text-navy sm:max-w-[44rem]">{list.length ? "Add another scheme" : "Search for the first scheme"}<input type="search" name="q" defaultValue={q} maxLength={80} required placeholder="e.g. hdfc nifty 50 regular growth" className="mt-1.5 min-h-12 w-full rounded-xl border border-[#d9d8ea] bg-white px-4 font-semibold placeholder:font-medium placeholder:text-[#6d7192]" /></label>
              <button type="submit" className="btn btn-navy !min-h-12"><Search className="size-4" /> Search</button>
            </form>
            <p className="mt-5 text-[0.95rem] font-semibold">Or choose a type, and compare funds of the same type:</p>
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {kinds.map(([l, words]) => <li key={l}><Link href={`/mutual-funds/compare?${new URLSearchParams({ ...(have.length && { codes: have.join(",") }), q: words })}`} aria-current={q === words ? "true" : undefined} className={`flex min-h-10 items-center rounded-full border px-4 text-[0.93rem] font-bold transition ${q === words ? "border-navy bg-navy text-white" : "border-[#dcd9ef] bg-white text-navy hover:border-gold"}`}>{l}</Link></li>)}
              {!have.length && example.length > 1 && <li><Link href={url(example.map((x) => String(x.s.code)))} className="flex min-h-10 items-center rounded-full border border-gold bg-[#fffaf0] px-4 text-[0.93rem] font-bold text-navy hover:bg-sand">See an example</Link></li>}
            </ul>
            </div>
          )}
          {found && (found.total ? <section aria-label="Search results"><p className="mb-3 font-semibold">Showing {found.items.length} of {found.total} matches. Add more words to narrow the list.</p><SchemeList items={found.items} action={(s) => (have.includes(String(s.code)) ? <span className="font-semibold">Added</span> : <Link href={url([...have, s.code])} className="btn btn-gold !px-4"><Plus className="size-4" /> Add<span className="sr-only"> {s.name} {s.plan} {s.optionText}</span></Link>)} /></section> : <p className="card p-6 font-semibold">No scheme matches “{q}”.</p>)}
          {list.length > 0 && (<>
            {mixed && <p role="note" className="flex items-start gap-3 rounded-2xl border border-[#f0dcae] bg-[#fffaf0] px-5 py-4 font-semibold"><TriangleAlert className="mt-0.5 size-5 shrink-0 text-gold" />These funds are of different types, so their risk and returns are not directly comparable. For a fair picture, choose funds of the same category.</p>}
            {chart && <section className="panel min-w-0 p-5 md:p-8"><CompareChart {...chart} /></section>}
            <section aria-label="Comparison" className="overflow-x-auto rounded-2xl border border-[#e4e3f0] bg-white shadow-card" tabIndex={0}>
              <table className="w-full min-w-[40rem] text-[1rem]">
                <thead className="bg-[#eceaf8] text-navy"><tr><th scope="col" className="w-[22%] px-5 py-4 text-left">Details</th>{list.map((x) => <th key={x.s.code} scope="col" className="px-5 py-4 text-left align-top"><span className="flex items-start justify-between gap-2"><Link href={`/mutual-funds/${x.s.code}`} className="hover:text-gold">{ready.includes(x) && chart && <span aria-hidden="true" className="mr-2 inline-block h-[3px] w-5 rounded-full align-middle" style={{ background: seriesColors[ready.indexOf(x)] }} />}{x.s.name}</Link><Link href={url(have.filter((c) => c !== String(x.s.code)))} aria-label={`Remove ${x.s.name}`} className="grid size-8 shrink-0 place-items-center rounded-full hover:bg-white"><X className="size-4" /></Link></span></th>)}</tr></thead>
                <tbody>{rows.map(([l, get]) => <tr key={l} className="border-t border-[#ececf6]"><th scope="row" className="px-5 py-3 text-left font-medium">{l}</th>{list.map((x) => <td key={x.s.code} className="px-5 py-3 font-bold text-navy tabular-nums">{get(x)}</td>)}</tr>)}</tbody>
              </table>
            </section>
            <p className="text-[0.97rem] leading-relaxed font-medium">{c.note.text}</p>
            {list.length > 1 && <ReportBar title="Save or share this comparison" kind="compare" report={compareReport({ list, rows: rows.map(([l, get]) => [l, list.map((x) => (l === "Change from previous NAV" ? (x.s.change == null ? "–" : percent(x.s.change, true)) : String(get(x))))]), chart, note: c.note.text })} text={`GRINVEST fund comparison\n${list.map((x) => `${x.s.name}: NAV ₹${x.s.nav.toFixed(4)} (${longDate(x.s.date)})`).join("\n")}\nPast performance does not guarantee future returns.`} />}
          </>)}
          <Source fetchedAt={dir.fetchedAt} history />
        </>)}
      </div>
    </main>
  );
}
