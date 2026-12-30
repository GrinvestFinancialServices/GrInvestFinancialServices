"use client";

import { useRef, useState } from "react";
import { ArrowRight, CircleAlert, CircleCheck, Plus, RotateCcw, TriangleAlert, X } from "lucide-react";
import ReportBar from "./ReportBar";
import TrendChart from "./TrendChart";
import { MAX_GOALS, checkHealth, goalChoices, groups, healthReport, makePlan, marks, planGroups, planReport } from "@/lib/planning";
import { money, shortMoney } from "@/lib/format";

export const looks = { ok: ["border-[#bfe6cb] bg-[#f1fbf4]", "bg-[#dcf5e4] text-[#0a5a28]", CircleCheck], watch: ["border-[#f0dcae] bg-[#fffaf0]", "bg-[#fdeec4] text-[#6b4300]", TriangleAlert], act: ["border-[#efc6c2] bg-[#fdf4f3]", "bg-[#fbe0de] text-[#8c1f17]", CircleAlert] };
export const box = (bad) => `flex min-h-12 items-center rounded-xl border bg-white px-3.5 font-bold text-navy focus-within:border-gold focus-within:outline-2 focus-within:outline-gold/40 ${bad ? "border-[#c0362c]" : "border-[#d9d8ea]"}`;
const minus = (n) => money(n).replace("-", "−");
// Personal figures start empty, so nobody mistakes an example for their own result.
const zero = ["emi", "sip", "loans", "life", "health"], own = ["age", "family", "income", "expenses", "savings", "investments"];
export const startOf = (list) => Object.fromEntries(list.flatMap(([, f]) => f).map((f) => [f.key, own.includes(f.key) ? "" : zero.includes(f.key) ? "0" : String(f.def)]));

export function Num({ f, value, onChange, bad }) {
  return (
    <label className="block"><span className="block text-[0.98rem] leading-snug font-bold text-navy">{f.label}</span>
      <span className={`mt-1.5 ${box(bad)}`}>{f.unit === "₹" && <span aria-hidden="true">₹</span>}<input name={f.key} type="number" inputMode="decimal" min={f.min} max={f.max} step="any" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={bad} className="no-spin w-full min-w-0 bg-transparent px-1.5 tabular-nums outline-none" />{f.unit !== "₹" && <span className="text-[0.9rem] font-semibold text-ink">{f.unit}</span>}</span>
      {f.unit === "₹" && Number(value) >= 100_000 && <span className="mt-1 block text-right text-[0.85rem] font-semibold">{shortMoney(Number(value))}</span>}
    </label>
  );
}

function Goals({ goals, set, bad }) {
  const change = (i, k, v) => set(goals.map((g, n) => (n === i ? { ...g, [k]: v } : g)));
  return (
    <fieldset className="border-t border-[#e9e7f4] pt-6"><legend className="sr-only">Your goals</legend>
      <h3 className="text-[1.15rem] font-extrabold text-navy">Your goals <span className="text-[0.95rem] font-medium text-ink">(up to {MAX_GOALS}, retirement is included)</span></h3>
      <div className="mt-4 grid gap-3">{goals.map((g, i) => (
        <div key={i} role="group" aria-label={`Goal ${i + 1}`} className={`grid gap-3 rounded-2xl border bg-white/70 p-4 sm:grid-cols-[1.3fr_1.2fr_1fr_2.75rem] sm:items-end ${bad === `goal${i}` ? "border-[#c0362c]" : "border-[#e4e3f0]"}`}>
          <label className="font-bold text-navy">Goal<select value={g.name} onChange={(e) => change(i, "name", e.target.value)} className={`mt-1.5 w-full cursor-pointer ${box()}`}>{goalChoices.map((n) => <option key={n}>{n}</option>)}</select></label>
          <label className="font-bold text-navy">Cost today<span className={`mt-1.5 ${box()}`}>₹<input type="number" inputMode="decimal" min="1000" step="any" value={g.cost} onChange={(e) => change(i, "cost", e.target.value)} className="no-spin w-full min-w-0 bg-transparent px-1.5 outline-none" /></span></label>
          <label className="font-bold text-navy">Years left<span className={`mt-1.5 ${box()}`}><input type="number" inputMode="numeric" min="1" max="40" value={g.years} onChange={(e) => change(i, "years", e.target.value)} className="no-spin w-full min-w-0 bg-transparent px-1.5 outline-none" /></span></label>
          <button type="button" onClick={() => set(goals.filter((_, n) => n !== i))} aria-label={`Remove goal ${i + 1}`} className="grid min-h-11 cursor-pointer place-items-center rounded-xl text-navy hover:bg-[#f0eefb]"><X className="size-5" /></button>
        </div>))}</div>
      {goals.length < MAX_GOALS && <button type="button" onClick={() => set([...goals, { name: goalChoices[goals.length] || goalChoices[0], cost: "", years: "" }])} className="btn btn-line mt-4"><Plus className="size-4 text-gold" /> Add a goal</button>}
    </fieldset>
  );
}

export const Tile = ({ label, children }) => <div className="rounded-2xl border border-[#e4e3f0] bg-white p-5"><p className="font-semibold">{label}</p><p className="mt-1 text-[1.45rem] font-extrabold break-words text-navy tabular-nums">{children}</p></div>;

/** The Health Check, or with `plan` the Financial Planning Report. Everything is calculated in the browser. */
export default function PlanningTool({ plan }) {
  const list = plan ? planGroups : groups, start = startOf(list);
  const [input, setInput] = useState(start), [goals, setGoals] = useState([]), [shown, setShown] = useState(false), result = useRef(null), form = useRef(null);
  const out = plan ? makePlan(input, goals) : checkHealth(input), r = out.result;
  const submit = (e) => {
    e.preventDefault(); setShown(true);
    if (r) setTimeout(() => result.current?.scrollIntoView({ block: "start", behavior: "smooth" }), 50); else form.current.elements[out.field]?.focus();
  };
  const reset = () => { setInput(start); setGoals([]); setShown(false); form.current.scrollIntoView({ block: "center" }); };
  const text = r && (plan ? ["GRINVEST Financial Planning Report", `Estimated monthly investment for retirement and ${r.goals.length} goal${r.goals.length === 1 ? "" : "s"}: ${money(r.total)}`, "These are educational estimates, not advice."] : ["GRINVEST Financial Health Check", `${r.good} of ${r.areas.length} areas are on track.`, "This is an educational summary, not advice."]).join("\n");
  return (
    <div className="grid gap-6 xl:gap-8">
      <form ref={form} onSubmit={submit} noValidate className="panel grid gap-7 !shadow-lift p-5 md:p-8 xl:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-serif text-[1.6rem] font-extrabold text-navy">Enter your <em className="text-gold">figures</em></h2><button type="button" onClick={reset} className="btn btn-line !px-4"><RotateCcw className="size-4 text-gold" /> Reset</button></div>
        {list.map(([title, fields]) => <fieldset key={title} className="border-t border-[#e9e7f4] pt-6"><legend className="sr-only">{title}</legend><h3 className="text-[1.15rem] font-extrabold text-navy">{title}</h3><div className="mt-4 grid items-end gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">{fields.map((f) => <Num key={f.key} f={f} value={input[f.key]} onChange={(v) => setInput((o) => ({ ...o, [f.key]: v }))} bad={shown && out.field === f.key} />)}</div></fieldset>)}
        {plan && <Goals goals={goals} set={setGoals} bad={shown && out.field} />}
        <div><button type="submit" className="btn btn-gold !min-h-12 !text-[1.06rem] max-sm:w-full">{plan ? "Create My Report" : "Show My Summary"} <ArrowRight className="go size-4" /></button>
          <p role="alert" className={shown && out.error ? "mt-4 rounded-xl bg-[#fdeeec] px-4 py-3 font-semibold text-[#9b241b]" : "sr-only"}>{shown && out.error}</p>
          <p className="mt-4 text-[0.92rem] font-medium">Please do not enter PAN, Aadhaar or account numbers. Your figures stay in your browser.</p></div>
      </form>

      {shown && r && (
        <div ref={result} className="grid scroll-mt-28 gap-6 xl:gap-8">
          <section aria-label="Your summary" className="panel !shadow-lift p-5 md:p-8 xl:p-10">
            <h2 className="h2">{plan ? <>Your <em className="text-gold">planning report</em></> : <><em className="text-gold">{r.good} of {r.areas.length}</em> areas are on track</>}</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {plan ? <><Tile label="Needed every month, estimate">{money(r.total)}</Tile><Tile label="Left every month now">{minus(r.left)}</Tile><Tile label="Money needed at retirement">{shortMoney(r.retirement.corpus)}</Tile><Tile label="What you own minus loans">{minus(r.worth)}</Tile></>
                : <><Tile label="Left every month">{minus(r.left)}</Tile><Tile label="Share of income left">{r.share.toFixed(1).replace("-", "−")}%</Tile><Tile label="What you own minus loans">{minus(r.worth)}</Tile><Tile label="Years until retirement">{r.retirement.years}</Tile></>}
            </div>
            {plan && r.spare < 0 && <p className="mt-5 flex items-start gap-3 rounded-2xl border border-[#f0dcae] bg-[#fffaf0] px-5 py-4 font-semibold"><TriangleAlert className="mt-0.5 size-5 shrink-0 text-gold" />The estimated amount is {money(-r.spare)} a month higher than what is left now. More time, a lower cost or fewer goals would reduce it.</p>}
          </section>
          {plan && <section className="panel min-w-0 p-5 md:p-8"><h2 className="font-serif text-[1.45rem] font-extrabold text-navy">Monthly amount for each goal</h2>
            <div className="mt-4 overflow-x-auto rounded-xl border border-[#e4e3f0] bg-white" tabIndex={0} role="region" aria-label="Goals"><table className="w-full min-w-[36rem] text-right tabular-nums"><thead className="bg-[#f0eefb] text-navy"><tr>{["Goal", "Cost today", "Years", "Future cost", "Per month"].map((h, i) => <th key={h} scope="col" className={`px-4 py-3 ${i ? "" : "text-left"}`}>{h}</th>)}</tr></thead><tbody className="font-medium">{[...r.goals.map((g) => [g.name, money(g.cost), g.years, money(g.future), money(g.need)]), ["Retirement", "–", r.retirement.years, money(r.retirement.corpus), money(r.retirement.need)]].map((row, n) => <tr key={n} className="border-t border-[#ececf6]">{row.map((x, i) => (i ? <td key={i} className="px-4 py-3">{x}</td> : <th key={i} scope="row" className="px-4 py-3 text-left font-bold text-navy">{x}</th>))}</tr>)}</tbody></table></div>
            {r.chart.x.length > 1 && <div className="mt-7"><TrendChart {...r.chart} format={money} axis={shortMoney} ends /></div>}</section>}
          <section aria-label="Areas"><ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{r.areas.map((a) => { const [card, badge, Icon] = looks[a.status]; return <li key={a.key} className={`rounded-2xl border p-5 ${card}`}><div className="flex items-start justify-between gap-3"><h3 className="text-[1.12rem] font-extrabold text-navy">{a.title}</h3><span className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-[0.85rem] font-bold ${badge}`}><Icon className="size-4" />{marks[a.status]}</span></div><p className="mt-2 font-bold text-navy">{a.value}</p><p className="mt-1.5 text-[0.97rem] leading-relaxed font-medium">{a.text}</p></li>; })}</ul></section>
          {r.steps.length > 0 && <section className="panel p-5 md:p-8"><h2 className="font-serif text-[1.45rem] font-extrabold text-navy">Suggested next steps</h2><ol className="mt-4 space-y-3">{r.steps.map((s, i) => <li key={s} className="flex gap-3.5 text-[1.03rem] font-medium"><span className="tile grid size-8 shrink-0 place-items-center rounded-lg font-extrabold">{i + 1}</span><span className="pt-0.5">{s}</span></li>)}</ol></section>}
          <ReportBar name title={plan ? "Save or share your report" : "Save or share your summary"} kind={plan ? "plan" : "health"} text={text} make={(name) => (plan ? planReport : healthReport)(out, name)} />
        </div>
      )}
    </div>
  );
}
