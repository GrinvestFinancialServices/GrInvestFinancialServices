"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import TrendChart from "./TrendChart";
import { longDate, percent } from "@/lib/format";

const presets = [["1M", 30], ["3M", 91], ["6M", 182], ["1Y", 365], ["3Y", 1096], ["5Y", 1826], ["All", 0]];
const back = (iso, days) => new Date(Date.parse(iso) - days * 86_400_000).toISOString().slice(0, 10);

// Past NAVs with quick ranges, a custom range, a chart and a CSV download.
export default function NavExplorer({ code, name, points, growth }) {
  const first = points[0][0], last = points.at(-1)[0];
  const [preset, setPreset] = useState("1Y");
  const [from, setFrom] = useState(() => (back(last, 365) < first ? first : back(last, 365)));
  const [to, setTo] = useState(last);
  const rows = useMemo(() => points.filter(([d]) => d >= from && d <= to), [points, from, to]);
  // The chart needs only a few hundred points; the table and the file keep them all.
  const shown = useMemo(() => { const k = Math.ceil(rows.length / 400); return rows.filter((_, i) => i % k === 0 || i === rows.length - 1); }, [rows]);
  const choose = (key, days) => { setPreset(key); setTo(last); setFrom(!days || back(last, days) < first ? first : back(last, days)); };
  const download = () => {
    const csv = ["Scheme code,Date,NAV", ...rows.map(([d, n]) => `${code},${d},${n}`)].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `nav-${code}-${from}-to-${to}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const date = "min-h-11 rounded-xl border border-[#d9d8ea] bg-white px-3 font-semibold text-navy", nav = (v) => `₹${v.toFixed(4)}`;

  return (
    <section aria-label="NAV history" className="panel min-w-0 p-5 md:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div role="group" aria-label="Period" className="flex flex-wrap gap-1.5">{presets.map(([k, d]) => <button key={k} type="button" aria-pressed={preset === k} onClick={() => choose(k, d)} className={`min-h-11 min-w-12 cursor-pointer rounded-xl px-3 font-bold transition ${preset === k ? "bg-navy text-white" : "bg-[#f0eefb] text-navy hover:bg-sand"}`}>{k}</button>)}</div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-[0.88rem] font-semibold"><span className="block">From</span><input type="date" min={first} max={to} value={from} onChange={(e) => { if (e.target.value) { setFrom(e.target.value); setPreset(""); } }} className={date} /></label>
          <label className="text-[0.88rem] font-semibold"><span className="block">To</span><input type="date" min={from} max={last} value={to} onChange={(e) => { if (e.target.value) { setTo(e.target.value); setPreset(""); } }} className={date} /></label>
          <button type="button" onClick={download} disabled={!rows.length} className="btn btn-line !min-h-11 disabled:opacity-50"><Download className="size-4 text-gold" /> CSV</button>
        </div>
      </div>
      <div className="mt-7">
        {rows.length > 1 ? (<>
          <TrendChart title={`NAV of ${name}`} x={shown.map((r) => r[0])} series={[{ name: "NAV", data: shown.map((r) => r[1]) }]} format={nav} axis={(v) => `₹${+v.toFixed(2)}`} xText={longDate} zero={false} height={320} />
          {growth && <p className="mt-3 text-[1rem] font-medium">Change in this period: <b className="text-navy tabular-nums">{percent((rows.at(-1)[1] / rows[0][1] - 1) * 100, true)}</b> <span>({longDate(rows[0][0])} to {longDate(rows.at(-1)[0])}, total and not yearly)</span></p>}
        </>) : <p className="rounded-xl bg-[#f7f6fc] p-6 text-center font-semibold">There are not enough NAVs in this period. Please choose a longer one.</p>}
      </div>
      <details className="mt-4 rounded-xl border border-[#e4e3f0] bg-white"><summary className="cursor-pointer px-4 py-3 font-bold text-navy">See the latest 60 NAVs of this period</summary>
        <div className="max-h-80 overflow-auto" tabIndex={0} role="region" aria-label="NAV table"><table className="w-full text-[0.93rem] font-medium tabular-nums"><thead className="sticky top-0 bg-[#f0eefb] text-navy"><tr><th scope="col" className="px-4 py-2.5 text-left">Date</th><th scope="col" className="px-4 py-2.5 text-right">NAV</th></tr></thead><tbody>{rows.slice(-60).reverse().map(([d, n]) => <tr key={d} className="border-t border-[#ececf6]"><td className="px-4 py-2">{longDate(d)}</td><td className="px-4 py-2 text-right">{nav(n)}</td></tr>)}</tbody></table></div>
      </details>
    </section>
  );
}
