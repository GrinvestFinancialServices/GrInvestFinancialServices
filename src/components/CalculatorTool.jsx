"use client";

import { useId, useRef, useState } from "react";
import { CalendarDays, ChartNoAxesCombined, Info, ListChecks, Percent, Plus, RotateCcw, X, Sprout, Table2, TrendingUp, Wallet } from "lucide-react";
import TrendChart from "./TrendChart";
import ReportBar from "./ReportBar";
import { calculatorReport, calculatorText } from "@/lib/reports";
import { track } from "@/lib/stats";
import { calculatorIcons } from "./icons";
import { seriesColors } from "@/lib/colors";
import { calculate, findCalculator } from "@/lib/calculators";
import { money, show, shortMoney } from "@/lib/format";

const signed = (v, kind) => (v < 0 && (!kind || kind === "money") ? `− ${show(-v, kind)}` : show(v, kind));
const unitIcon = { "₹": Wallet, "%": Percent };

/** Five handy values around the usual one, for the buttons under the slider. */
function quickPicks(f) {
  const near = (list) => { const ok = list.filter((v) => v >= f.min && v <= f.max), i = ok.findIndex((v) => v >= f.def), a = Math.max(0, Math.min(ok.length - 5, i - 2)); return ok.slice(a, a + 5); };
  if (f.unit === "₹") return near(f.def ? [0.2, 0.5, 1, 2, 5].map((k) => { const v = k * f.def, p = 10 ** Math.floor(Math.log10(v)); return Math.round(v / p / 0.5) * 0.5 * p; }) : [0, 100_000, 500_000, 1_000_000, 2_500_000]);
  if (f.unit === "%") { const s = f.def >= 20 ? 10 : f.min === 1 && f.def < 9 ? 0.5 : f.min === 1 ? 1 : 2; return [-2, -1, 0, 1, 2].map((k) => +(f.def + k * s).toFixed(2)).filter((v) => v >= f.min && v <= f.max); }
  if (f.unit === "months") return near([1, 3, 6, 12, 18, 24, 30, 36, 48, 60]);
  return near([1, 2, 3, 5, 7, 10, 12, 15, 20, 25, 30, 40].concat(f.def).filter((v, i, a) => a.indexOf(v) === i).sort((a, b) => a - b));
}
const pickText = (v, unit) => (unit === "₹" ? shortMoney(v) : unit === "%" ? `${v}%` : `${v} ${unit === "months" ? "mo" : "yr"}`);

function Input({ f, value, onChange, bad, picks }) {
  const id = useId(), n = Number(value), pos = Number.isFinite(n) ? Math.min(100, Math.max(0, ((n - f.min) / (f.max - f.min)) * 100)) : 0, Icon = unitIcon[f.unit] ?? CalendarDays;
  // Large rupee ranges use a curved slider, so that small amounts are easy to pick too.
  const curved = f.unit === "₹" && f.max / Math.max(1, f.min || f.step) > 1000;
  const toPos = () => (curved ? Math.cbrt(pos / 100) * 1000 : pos * 10);
  const fromPos = (p) => { const v = curved ? f.min + (f.max - f.min) * (p / 1000) ** 3 : f.min + (f.max - f.min) * (p / 1000), s = curved ? Math.max(f.step, 10 ** Math.max(0, Math.floor(Math.log10(v || 1)) - 1)) : f.step; return Math.min(f.max, Math.max(f.min, +(Math.round(v / s) * s).toFixed(2))); };
  return (
    <div className="flex flex-1 flex-col justify-center border-b border-[#e9e7f4] py-5 first:pt-0 last:border-0 last:pb-0">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <label htmlFor={id} className="flex min-w-0 items-center gap-2.5 text-[1.04rem] font-bold text-navy"><Icon className="size-5 shrink-0 text-gold" strokeWidth={2.1} />{f.label}</label>
        <span className={`flex min-h-12 w-[8.6rem] items-center sm:w-[10.5rem] rounded-xl border bg-white px-3 text-[1.1rem] font-bold text-navy shadow-[inset_0_1px_3px_rgb(43_41_105/.08)] focus-within:border-gold focus-within:outline-2 focus-within:outline-gold/40 ${bad ? "border-[#c0362c]" : "border-[#d9d8ea]"}`}>
          {f.unit === "₹" && <span aria-hidden="true">₹</span>}
          <input id={id} type="number" inputMode="decimal" min={f.min} max={f.max} step="any" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={bad}
            className="no-spin w-full min-w-0 bg-transparent px-1 text-right tabular-nums outline-none" />
          {f.unit !== "₹" && <span className="text-[0.9rem] font-semibold text-ink">{f.unit}</span>}
        </span>
      </div>
      <input type="range" min="0" max="1000" step="1" value={Math.round(toPos())} onChange={(e) => onChange(String(fromPos(Number(e.target.value))))} aria-label={`${f.label} slider`} aria-valuetext={`${value} ${f.unit}`} className="slider mt-2.5 w-full" style={{ "--fill": `${toPos() / 10}%` }} />
      {picks ? (
        <div role="group" aria-label={`Quick picks: ${f.label}`} className="mt-2 grid grid-cols-5 gap-1.5 sm:gap-2">
          {quickPicks(f).map((v) => { const on = v === n && value !== ""; return <button key={v} type="button" aria-pressed={on} onClick={() => onChange(String(v))} className={`min-h-9 cursor-pointer rounded-full border px-1 text-[0.86rem] font-bold whitespace-nowrap tabular-nums transition ${on ? "border-[#9c6206] bg-[#9c6206] text-white" : "border-[#e1dff0] bg-white text-navy hover:border-gold hover:bg-[#fffaf0]"}`}>{pickText(v, f.unit)}</button>; })}
        </div>
      ) : f.unit === "₹" && n >= 100_000 && <p className="text-right text-[0.85rem] font-semibold">{shortMoney(n)}</p>}
    </div>
  );
}

const box = (bad) => `min-h-12 rounded-xl border bg-white px-3 font-bold text-navy outline-none focus:border-gold focus:outline-2 focus:outline-gold/40 ${bad ? "border-[#c0362c]" : "border-[#d9d8ea]"}`;
const Row = ({ children }) => <div className="border-b border-[#e9e7f4] py-5 first:pt-0 last:border-0 last:pb-0">{children}</div>;

/** One of a few choices, as buttons. */
function Choice({ f, value, onChange }) {
  return (
    <Row><fieldset>
      <legend className="flex items-center gap-2.5 text-[1.04rem] font-bold text-navy"><ListChecks className="size-5 shrink-0 text-gold" strokeWidth={2.1} />{f.label}</legend>
      <div className="mt-3 flex flex-wrap gap-2">{f.options.map((o, i) => { const on = Number(value) === i; return <button key={o} type="button" aria-pressed={on} onClick={() => onChange(String(i))} className={`min-h-11 flex-auto cursor-pointer rounded-xl border px-4 text-[0.95rem] font-bold transition ${on ? "border-navy bg-navy text-white" : "border-[#e1dff0] bg-white text-navy hover:border-gold hover:bg-[#fffaf0]"}`}>{o}</button>; })}</div>
    </fieldset></Row>
  );
}

function DateInput({ f, value, onChange, bad }) {
  const id = useId();
  return <Row><div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2"><label htmlFor={id} className="flex items-center gap-2.5 text-[1.04rem] font-bold text-navy"><CalendarDays className="size-5 shrink-0 text-gold" strokeWidth={2.1} />{f.label}</label><input id={id} type="date" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={bad} className={box(bad)} /></div></Row>;
}

/** Lines with a date and amounts, for the XIRR calculators. */
function TableInput({ f, value, onChange, bad }) {
  const set = (n, i, v) => onChange(value.map((r, k) => (k === n ? r.map((c, j) => (j === i ? v : c)) : r)));
  return (
    <Row><fieldset>
      <legend className="flex items-center gap-2.5 text-[1.04rem] font-bold text-navy"><Wallet className="size-5 shrink-0 text-gold" strokeWidth={2.1} />{f.label}</legend>
      <div className="mt-3 grid gap-3">
        {value.map((r, n) => (
          <div key={n} role="group" aria-label={`Line ${n + 1}`} className="grid grid-cols-2 items-end gap-2 rounded-xl border border-[#e9e7f4] bg-white/70 p-3 sm:grid-cols-[1.15fr_1fr_1fr_2.75rem] sm:border-0 sm:bg-transparent sm:p-0">
            {f.cols.map(([key, label, type], i) => <label key={key} className={`min-w-0 ${i ? "" : "max-sm:col-span-2"}`}><span className={`mb-1 block text-[0.85rem] font-semibold ${n ? "sm:sr-only" : ""}`}>{label}</span><input type={type === "date" ? "date" : "number"} {...(type !== "date" && { inputMode: "decimal", min: 0, step: "any" })} value={r[i]} onChange={(e) => set(n, i, e.target.value)} className={`no-spin w-full min-w-0 tabular-nums ${box(bad)}`} /></label>)}
            <button type="button" onClick={() => onChange(value.filter((_, k) => k !== n))} disabled={value.length < 2} aria-label={`Remove line ${n + 1}`} className="grid min-h-11 cursor-pointer place-items-center rounded-xl text-navy hover:bg-[#f0eefb] disabled:cursor-default disabled:opacity-30 max-sm:col-span-2"><X className="size-5" /></button>
          </div>
        ))}
      </div>
      {value.length < f.most && <button type="button" onClick={() => onChange([...value, f.cols.map(([, , type], i) => (type === "date" ? value.at(-1)?.[i] || "" : ""))])} className="btn btn-line mt-4"><Plus className="size-4 text-gold" /> Add a line</button>}
    </fieldset></Row>
  );
}
const special = { choice: Choice, date: DateInput, table: TableInput };

/** Two shares of one total. The legend carries every value, so the ring itself is decoration. */
function Donut({ split, total, title }) {
  const R = 78, C = 2 * Math.PI * R, share = Math.max(0, split[0][1]) / total, gap = share > 0.004 && share < 0.996 ? 3 : 0;
  const arcs = [[0, share], [share, 1 - share]];
  return (
    <div className="grid items-center gap-6 sm:grid-cols-[minmax(0,15rem)_1fr] xl:gap-9">
      <div className="relative mx-auto w-full max-w-[15rem]">
        <svg viewBox="0 0 200 200" className="block w-full -rotate-90" aria-hidden="true">
          {arcs.map(([from, len], i) => len > 0 && <circle key={i} cx="100" cy="100" r={R} fill="none" stroke={seriesColors[i]} strokeWidth="34" strokeDasharray={`${Math.max(0.01, len * C - gap)} ${C}`} strokeDashoffset={-(from * C + gap / 2)} className="transition-[stroke-dasharray,stroke-dashoffset] duration-500" />)}
        </svg>
        <p className="absolute inset-0 grid place-content-center text-center"><span className="font-serif text-[1.5rem] leading-tight font-extrabold text-navy">{total >= 1e7 ? shortMoney(total) : money(total)}</span><span className="text-[0.9rem] font-semibold">{title}</span></p>
      </div>
      <ul>
        {split.map(([l, v], i) => <li key={l} className="flex items-start gap-3 border-b border-[#e9e7f4] py-3.5 last:border-0"><span aria-hidden="true" className="mt-1 size-4 shrink-0 rounded-[4px]" style={{ background: seriesColors[i] }} /><span><span className="block text-[0.98rem] font-semibold">{l}</span><b className="text-[1.2rem] text-navy tabular-nums">{money(v)}</b> <span className="font-semibold">({i ? 100 - Math.round(share * 100) : Math.round(share * 100)}%)</span></span></li>)}
      </ul>
    </div>
  );
}

export default function CalculatorTool({ slug }) {
  const calc = findCalculator(slug), Icon = calculatorIcons[slug];
  const start = Object.fromEntries(calc.fields.map((f) => [f.key, f.unit === "table" ? f.def.map((r) => r.map((c) => (c === 0 ? "" : String(c)))) : String(f.def)]));
  const [input, setInput] = useState(start);
  const [last, setLast] = useState(() => calculate(calc, start).result);
  const [table, setTable] = useState(false), used = useRef(false);
  const out = calculate(calc, input), r = out.result || last;
  const change = (key, v) => {
    const next = { ...input, [key]: v }, res = calculate(calc, next).result;
    setInput(next);
    if (res) setLast(res);
    if (!used.current) { used.current = true; track("calculator", slug); } // once per visit of the page
  };
  const [label, value, kind] = r.main, total = r.split?.reduce((a, [, v]) => a + Math.max(0, v), 0), loan = calc.group === "Loan", dim = `transition-opacity ${out.error ? "opacity-50" : ""}`;
  const facts = total > 0 && [
    [Sprout, `₹${Math.round((Math.max(0, r.split[1][1]) / r.split[0][1]) * 100)}`, loan ? "interest per ₹100 borrowed" : "growth per ₹100 invested"],
    [TrendingUp, `${Number(input.rate) || 0}%`, loan ? "yearly interest" : "yearly return"], [CalendarDays, `${Number(input.years) || 0} years`, loan ? "of EMIs" : "of investing"],
  ];

  const chart = (
    <section aria-label="Chart" className={`panel min-w-0 !shadow-lift p-5 md:p-7 ${dim}`}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-3 font-serif text-[1.45rem] font-extrabold text-navy"><span className="tile grid size-11 place-items-center rounded-xl"><ChartNoAxesCombined className="size-6" /></span>{r.chart.heading || "Year by year"}</h2>
        <div role="group" aria-label="Show the figures as" className="flex rounded-full border border-[#e1dff0] bg-white p-1">
          {[["Chart", ChartNoAxesCombined, false], ["Table", Table2, true]].map(([t, I, on]) => <button key={t} type="button" aria-pressed={table === on} onClick={() => setTable(on)} className={`flex min-h-9 cursor-pointer items-center gap-2 rounded-full px-4 text-[0.92rem] font-bold transition ${table === on ? "bg-navy text-white" : "text-navy hover:text-gold"}`}><I className="size-4" />{t}</button>)}
        </div>
      </div>
      {table ? (
        <div className="max-h-[24rem] overflow-auto rounded-xl border border-[#e4e3f0] bg-white" tabIndex={0} role="region" aria-label="Figures">
          <table className="w-full text-right text-[0.95rem] font-medium tabular-nums">
            <caption className="sr-only">{r.chart.title}</caption>
            <thead className="sticky top-0 bg-[#f0eefb] text-navy"><tr><th scope="col" className="px-4 py-3 text-left">{r.chart.xLabel}</th>{r.chart.series.map((s) => <th key={s.name} scope="col" className="px-4 py-3">{s.name}</th>)}</tr></thead>
            <tbody>{r.chart.x.map((v, i) => <tr key={v} className="border-t border-[#ececf6]"><th scope="row" className="px-4 py-2.5 text-left font-semibold">{v}</th>{r.chart.series.map((s) => <td key={s.name} className="px-4 py-2.5">{show(s.data[i])}</td>)}</tr>)}</tbody>
          </table>
        </div>
      ) : <TrendChart {...r.chart} format={(v) => show(v)} axis={shortMoney} height={total > 0 ? 340 : 310} ends />}
    </section>
  );

  return (
    <div className="grid gap-5 xl:gap-7">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] xl:gap-7">
        <form onSubmit={(e) => e.preventDefault()} aria-label={`${calc.name} calculator`} className="panel flex flex-col !shadow-lift p-5 md:p-7">
          <div className="mb-6 flex items-center justify-between gap-3 border-b border-[#e9e7f4] pb-5">
            <h2 className="flex items-center gap-3 font-serif text-[1.45rem] leading-tight font-extrabold text-navy xl:text-[1.6rem]"><span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-[#c98d22] to-[#9c6206] text-white"><Icon className="size-6" strokeWidth={1.9} /></span><span>Enter your <em className="text-gold">numbers</em></span></h2>
            <button type="button" onClick={() => { setInput(start); setLast(calculate(calc, start).result); }} className="btn btn-line !px-4"><RotateCcw className="size-4 text-gold" /> Reset</button>
          </div>
          <div className="flex flex-1 flex-col">{calc.fields.map((f) => { const Part = special[f.unit] || Input; return <Part key={f.key} f={f} value={input[f.key]} onChange={(v) => change(f.key, v)} bad={out.field === f.key} picks={calc.fields.length < 6} />; })}</div>
          <p role="alert" className={out.error ? "mt-5 rounded-xl bg-[#fdeeec] px-4 py-3 font-semibold text-[#9b241b]" : "sr-only"}>{out.error}</p>
        </form>

        <div className="flex min-w-0 flex-col gap-5 xl:gap-7">
          <section aria-label="Result" className={`relative isolate overflow-hidden rounded-[1.6rem] border-2 border-[#e2b456]/70 bg-linear-to-br from-navy to-[#26347c] p-5 text-white shadow-lift md:p-7 ${dim}`}>
            <span aria-hidden="true" className="absolute -top-20 -right-16 -z-10 size-60 rounded-full border-[2rem] border-gold-2/15" />
            <p className="text-[1.08rem] font-semibold text-white/90">{label}</p>
            <p aria-live="polite" className="mt-1 bg-linear-to-r from-[#fbe3a8] to-[#f0b844] bg-clip-text font-serif text-[2.6rem] leading-tight font-extrabold break-words text-transparent md:text-[3.3rem]">{signed(value, kind)}</p>
            <dl className="mt-4 grid gap-x-8 border-t border-white/20 pt-2 sm:grid-cols-2">
              {r.rows.map(([l, v, k]) => <div key={l} className="py-2.5"><dt className="text-[0.95rem] font-medium text-white/85">{l}</dt><dd className="text-[1.25rem] font-extrabold tabular-nums">{signed(v, k)}</dd></div>)}
            </dl>
            {r.note && <p className="mt-4 flex gap-2.5 rounded-xl bg-white/10 px-4 py-3 text-[0.95rem] font-semibold"><Info className="mt-0.5 size-4 shrink-0 text-sand" />{r.note}</p>}
          </section>
          {facts ? (
            <section aria-label="Breakdown" className={`panel flex flex-1 flex-col justify-between gap-6 !shadow-lift p-5 md:p-7 ${dim}`}>
              <Donut split={r.split} total={total} title={loan ? "Total payment" : "Total value"} />
              <ul className="grid grid-cols-3 gap-2.5 sm:gap-4">{facts.map(([I, v, l], i) => <li key={l} className={`rounded-2xl p-3 text-center sm:p-4 ${i === 1 ? "bg-[#fdf0cf]" : "bg-[#eceaf9]"}`}><I className="mx-auto size-6 text-[#8a5606]" /><b className="mt-1.5 block text-[1.15rem] text-navy tabular-nums sm:text-[1.3rem]">{v}</b><span className="block text-[0.85rem] leading-tight font-semibold">{l}</span></li>)}</ul>
            </section>
          ) : chart}
        </div>
      </div>
      {facts && chart}
      <ReportBar name kind="calculator" disabled={Boolean(out.error)} make={(name) => calculatorReport(calc, out, name)} text={out.error ? "" : calculatorText(calc, out)} />
    </div>
  );
}
