import Link from "next/link";
import { Info, TriangleAlert } from "lucide-react";
import { longDate, percent } from "@/lib/format";
import { riskLine } from "@/lib/site";

export function Change({ value }) {
  if (value === undefined || value === null) return <span className="font-medium">–</span>;
  const flat = Math.abs(value) < 0.005;
  return <span className={`whitespace-nowrap tabular-nums ${flat ? "" : value > 0 ? "text-[#0a7a35]" : "text-[#b3261e]"}`}>{flat ? "0.00%" : <><span aria-hidden="true">{value > 0 ? "▲" : "▼"}</span> {percent(value, true)}</>}</span>;
}

export function Source({ fetchedAt, history }) {
  return (
    <p className="flex items-start gap-2.5 rounded-2xl border border-[#f0dcae] bg-[#fffaf0] px-5 py-4 text-[0.93rem] leading-relaxed font-medium">
      <Info className="mt-0.5 size-4 shrink-0 text-gold" />
      <span><b className="text-navy">Source:</b> latest NAV from <a href="https://www.amfiindia.com" target="_blank" rel="noopener noreferrer" className="underline">AMFI</a>{history && <>, past NAVs from AMFI data through <a href="https://www.mfapi.in" target="_blank" rel="noopener noreferrer" className="underline">mfapi.in</a></>}.{fetchedAt && ` Last checked ${new Date(fetchedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}.`} A NAV is published once for each business day. Schemes are listed for information, not as a recommendation. {riskLine}</span>
    </p>
  );
}

export function DataError() {
  return <div role="alert" className="card flex items-start gap-4 p-6 md:p-8"><TriangleAlert className="size-7 shrink-0 text-gold" /><div><h2 className="text-[1.2rem] font-extrabold text-navy">Fund data is not available right now</h2><p className="mt-1 font-medium">The official data source did not answer. Please try again in a few minutes, or check the NAV on the <a href="https://www.amfiindia.com" target="_blank" rel="noopener noreferrer" className="font-bold underline">AMFI website</a>.</p></div></div>;
}

export const fundTitle = (s) => `${s.name} – ${s.plan} – ${s.optionText || s.option}`;

const tabs = [["NAV & Search", "/mutual-funds"], ["Compare", "/mutual-funds/compare"], ["Fund Houses", "/mutual-funds/amcs"], ["Market Info", "/mutual-funds/market"]];
export function FundTabs({ current }) {
  return <nav aria-label="Mutual fund tools" className="mb-7 flex gap-2 overflow-x-auto pb-1 no-bar">{tabs.map(([l, h]) => <Link key={h} href={h} aria-current={current === h ? "page" : undefined} className={`flex min-h-11 items-center rounded-full px-5 font-bold whitespace-nowrap transition ${current === h ? "bg-navy text-white" : "border border-[#dcd9ef] bg-white text-navy hover:border-gold"}`}>{l}</Link>)}</nav>;
}

/** Table on larger screens, cards on phones. */
export function SchemeList({ items, action }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#e4e3f0] bg-white shadow-card">
      <table className="w-full max-md:block">
        <thead className="bg-[#eceaf8] text-left text-[0.92rem] text-navy max-md:hidden"><tr>{["Scheme", "Category", "NAV (₹)", "Previous NAV", "Change", "NAV date"].map((h, i) => <th key={h} scope="col" className={`px-4 py-3.5 ${i > 1 ? "text-right" : ""}`}>{h}</th>)}{action && <th scope="col"><span className="sr-only">Action</span></th>}</tr></thead>
        <tbody className="max-md:block">
          {items.map((s) => (
            <tr key={s.code} className="border-t border-[#ececf6] transition hover:bg-[#fdf8ea] max-md:grid max-md:grid-cols-2 max-md:gap-x-4 max-md:px-4 max-md:py-4">
              <th scope="row" className="px-4 py-3.5 text-left max-md:col-span-2 max-md:p-0"><Link href={`/mutual-funds/${s.code}`} className="font-bold text-navy hover:text-gold">{s.name}</Link><span className="mt-0.5 block text-[0.88rem] font-medium">{s.plan} · {s.optionText || s.option} · {s.amc}</span></th>
              <td className="px-4 py-3.5 text-[0.95rem] font-medium max-md:col-span-2 max-md:p-0 max-md:pb-2 max-md:text-[0.88rem]">{s.category}</td>
              <td className="px-4 py-3.5 text-right font-bold text-navy tabular-nums max-md:p-0 max-md:text-left"><span className="font-medium text-ink md:hidden">NAV ₹</span>{s.nav.toFixed(4)}</td>
              <td className="px-4 py-3.5 text-right font-medium tabular-nums max-md:hidden">{s.prev ? s.prev.toFixed(4) : "–"}</td>
              <td className="px-4 py-3.5 text-right font-bold max-md:p-0"><Change value={s.change} /></td>
              <td className="px-4 py-3.5 text-right font-medium whitespace-nowrap max-md:p-0 max-md:text-left max-md:text-[0.88rem]">{longDate(s.date)}</td>
              {action && <td className="py-2 pr-4 text-right max-md:p-0">{action(s)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
