"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUp, Plus, RotateCcw, TriangleAlert, X } from "lucide-react";
import ReportBar from "./ReportBar";
import TrendChart from "./TrendChart";
import { Num, Tile, box, looks } from "./PlanningTool";
import { money, percent, shortMoney } from "@/lib/format";
import { groups, healthReport, marks } from "@/lib/planning";
import { MAX_STUDIO, allocation, allocationReport, assets, dashboard, goalNames, goalReport, goalStudio, levels, mixNames, questions, riskProfile, riskReport, studioFields } from "@/lib/tools";

const colors = ["#3b4fc4", "#b87a12", "#0f8f6f", "#8a4fa8", "#5b6078"];
const Panel = ({ title, children, className = "" }) => <section className={`panel min-w-0 p-5 md:p-8 ${className}`}>{title && <h2 className="mb-5 font-serif text-[1.45rem] font-extrabold text-navy">{title}</h2>}{children}</section>;
const Warn = ({ children }) => <p className="flex items-start gap-3 rounded-2xl border border-[#f0dcae] bg-[#fffaf0] px-5 py-4 font-semibold"><TriangleAlert className="mt-0.5 size-5 shrink-0 text-gold" /><span>{children}</span></p>;
const Problem = ({ text }) => <p role="alert" className={text ? "mt-5 rounded-xl bg-[#fdeeec] px-4 py-3 font-semibold text-[#9b241b]" : "sr-only"}>{text}</p>;
/** One bar in parts, with the names and shares below. `parts` is [[name, value]]. */
function Bar({ parts, format = percent }) {
  const total = parts.reduce((n, [, v]) => n + v, 0) || 1;
  return (<>
    <div aria-hidden="true" className="flex h-9 gap-0.5 overflow-hidden rounded-xl bg-[#ececf6]">{parts.map(([n, v], i) => v > 0 && <span key={n} style={{ width: `${(v / total) * 100}%`, background: colors[i] }} className="transition-all duration-500" />)}</div>
    <ul className="mt-4 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">{parts.map(([n, v], i) => <li key={n} className="flex items-start gap-3 font-medium"><span aria-hidden="true" className="mt-1.5 size-3.5 shrink-0 rounded" style={{ background: colors[i] }} /><span className="flex-1">{n}</span><b className="text-navy tabular-nums">{format === percent ? percent((v / total) * 100) : `${format(v)} (${percent((v / total) * 100)})`}</b></li>)}</ul>
  </>);
}
const Grid = ({ head, rows, min = "34rem" }) => <div className="overflow-x-auto rounded-xl border border-[#e4e3f0] bg-white" tabIndex={0} role="region" aria-label={head.join(", ")}><table className="w-full text-right tabular-nums" style={{ minWidth: min }}><thead className="bg-[#f0eefb] text-navy"><tr>{head.map((h, i) => <th key={h} scope="col" className={`px-4 py-3 ${i ? "" : "text-left"}`}>{h}</th>)}</tr></thead><tbody className="divide-y divide-[#ececf6] font-medium">{rows.map((r) => <tr key={r[0]}>{r.map((c, i) => i ? <td key={i} className="px-4 py-3">{c}</td> : <th key={i} scope="row" className="px-4 py-3 text-left font-bold text-navy">{c}</th>)}</tr>)}</tbody></table></div>;
const List = ({ items }) => <ul className="space-y-3">{items.map((t) => <li key={t} className="flex gap-3 font-medium"><ArrowRight className="mt-1 size-4 shrink-0 text-gold" />{t}</li>)}</ul>;
const go = (ref) => setTimeout(() => ref.current?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }), 50);

function Risk() {
  const [answers, setAnswers] = useState({}), [shown, setShown] = useState(false), form = useRef(null), result = useRef(null), out = riskProfile(answers), r = out.result, done = Object.keys(answers).length;
  const submit = (e) => { e.preventDefault(); setShown(true); if (r) go(result); else form.current.querySelector(`[data-q="${out.field}"] input`)?.focus(); };
  return (<>
    <form ref={form} onSubmit={submit} noValidate className="panel !shadow-lift p-5 md:p-8 xl:p-10">
      <div className="mb-7 flex items-center gap-4"><span className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#ececf6]"><span className="block h-full rounded-full bg-linear-to-r from-gold-2 to-gold transition-all duration-500" style={{ width: `${(done / questions.length) * 100}%` }} /></span><b className="text-navy tabular-nums">{done} of {questions.length}</b></div>
      <ol className="grid gap-8">{questions.map(([k, q, options], i) => <li key={k} data-q={k}><fieldset><legend className={`text-[1.15rem] font-extrabold ${shown && !(k in answers) ? "text-[#b02a20]" : "text-navy"}`}>{i + 1}. {q}</legend><div className="mt-3 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">{options.map((o, n) => <label key={o} className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 leading-snug font-semibold text-navy transition has-focus-visible:outline-2 has-focus-visible:outline-gold ${answers[k] === n ? "border-gold bg-[#fff6e0]" : "border-[#dcd9ef] bg-white hover:border-gold"}`}><input type="radio" name={k} checked={answers[k] === n} onChange={() => setAnswers((a) => ({ ...a, [k]: n }))} className="size-[1.15rem] shrink-0 accent-gold" />{o}</label>)}</div></fieldset></li>)}</ol>
      <div className="mt-8 flex flex-wrap gap-3"><button type="submit" className="btn btn-gold !min-h-12">Show My Risk Level <ArrowRight className="go size-4" /></button><button type="button" onClick={() => { setAnswers({}); setShown(false); form.current.scrollIntoView({ block: "start" }); }} className="btn btn-line !min-h-12"><RotateCcw className="size-4 text-gold" /> Start Again</button></div><Problem text={shown && out.error} />
    </form>
    {shown && r && <div ref={result} className="grid scroll-mt-28 gap-6">
      <Panel><p className="font-bold">Your risk level</p><h2 className="h2 mt-1"><em className="text-gold">{r.level.name}</em></h2><p className="mt-3 max-w-[46rem] text-[1.08rem] font-medium">{r.level.text}</p>
        <ol aria-label="All levels" className="mt-7 grid grid-cols-5 gap-1.5">{levels.map((l, i) => <li key={l.key} aria-current={i === r.at ? "true" : undefined}><span className={`block h-3 rounded-full ${i === r.at ? "bg-gold" : "bg-[#dcd9ef]"}`} /><span className={`mt-2 block text-center text-[0.82rem] leading-tight max-sm:sr-only ${i === r.at ? "font-extrabold text-navy" : "font-medium"}`}>{l.name}</span></li>)}</ol></Panel>
      {r.notes.length > 0 && <Warn>{r.notes.join(" ")}</Warn>}
      <Panel title="An example mix for this level"><Bar parts={mixNames.map((m, i) => [m, r.level.mix[i]])} /><p className="mt-5 text-[0.95rem] font-medium">This is an example for learning, not a recommendation. Your own mix depends on your goals and your full situation.</p></Panel>
      <ReportBar name kind="risk" text={`GRINVEST Financial Risk Profiler\nMy risk level: ${r.level.name}\nThis is an educational result, not advice.`} make={(name) => riskReport(answers, r, name)} />
    </div>}
  </>);
}

function Allocation() {
  const start = Object.fromEntries(assets.map((a) => [a.key, ""])), [input, setInput] = useState(start), [level, setLevel] = useState(2), out = allocation(input, level), r = out.result, typed = Object.values(input).some(Boolean);
  return (<>
    <section className="panel !shadow-lift p-5 md:p-8 xl:p-10"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-serif text-[1.6rem] font-extrabold text-navy">What do <em className="text-gold">you own?</em></h2><button type="button" onClick={() => { setInput(start); setLevel(2); }} className="btn btn-line !px-4"><RotateCcw className="size-4 text-gold" /> Reset</button></div>
      <div className="mt-6 grid items-end gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">{assets.map((f) => <Num key={f.key} f={f} value={input[f.key]} onChange={(v) => setInput((o) => ({ ...o, [f.key]: v }))} bad={typed && out.field === f.key} />)}
        <label className="block"><span className="block text-[0.98rem] font-bold text-navy">Compare with</span><select value={level} onChange={(e) => setLevel(Number(e.target.value))} className={`mt-1.5 w-full cursor-pointer ${box()}`}>{levels.map((l, i) => <option key={l.key} value={i}>{l.name}</option>)}</select></label></div>
      <p className="mt-5 font-medium">Not sure which mix to compare with? The <a href="/tools/risk-profiler" className="font-bold text-navy underline">Risk Profiler</a> helps you.</p><Problem text={typed && out.error} /></section>
    {r ? <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="Your money today"><p className="-mt-2 mb-5 text-[1.7rem] font-extrabold text-navy tabular-nums">{money(r.total)}</p><Bar parts={r.rows.map((x) => [x.name, x.value])} format={shortMoney} /></Panel>
      <Panel title={`Compared with “${r.example.name}”`}><ul className="grid gap-5">{r.compare.map((c, i) => <li key={c.name}><p className="flex justify-between gap-3 font-bold text-navy"><span>{c.name}</span><span className="tabular-nums">{percent(c.now)} now, {c.example}% example</span></p><div aria-hidden="true" className="relative mt-2 h-4 rounded-full bg-[#ececf6]"><span className="absolute inset-y-0 left-0 rounded-full transition-all duration-500" style={{ width: `${c.now}%`, background: colors[i] }} /><span className="absolute -inset-y-1 w-1 rounded bg-navy" style={{ left: `calc(${c.example}% - 2px)` }} /></div><p className="mt-1.5 text-[0.95rem] font-medium">{Math.abs(c.move) < 1 ? "The same as the example." : `${money(Math.abs(c.move))} ${c.move > 0 ? "less" : "more"} than in the example.`}</p></li>)}</ul><p className="mt-5 text-[0.95rem] font-medium">Property is left out here, and cash counts as debt. The example is for learning, not a recommendation.</p></Panel>
      <Panel title="If share prices fall"><Grid min="20rem" head={["Fall", "Loss on paper", "Of everything"]} rows={r.fall.map((f) => [`${f.p}%`, money(f.loss), percent(f.share)])} /></Panel>
      <Panel title="What we noticed"><List items={r.hints.length ? r.hints : ["No single group is unusually large."]} /></Panel>
      <div className="lg:col-span-2"><ReportBar name kind="allocation" text={`GRINVEST Asset Allocation Analyzer\n${r.compare.map((c) => `${c.name}: ${percent(c.now)}`).join("\n")}\nThis is an educational result, not advice.`} make={(name) => allocationReport(out, name)} /></div>
    </div> : !typed && <p className="panel p-8 text-center text-[1.05rem] font-semibold">Enter your amounts to see your mix. Nothing is sent to our server.</p>}
  </>);
}

const blank = (name) => ({ id: Math.random().toString(36).slice(2), name, cost: "", years: "", saved: "" });
function Studio() {
  const start = Object.fromEntries(studioFields.map((f) => [f.key, String(f.def)])), [input, setInput] = useState(start), [goals, setGoals] = useState([{ ...blank(goalNames[0]), id: "first" }]), [shown, setShown] = useState(false), result = useRef(null);
  const out = goalStudio(input, goals), r = out.result, change = (i, k, v) => setGoals((g) => g.map((x, n) => (n === i ? { ...x, [k]: v } : x))), move = (i, d) => setGoals((g) => { const l = [...g]; [l[i], l[i + d]] = [l[i + d], l[i]]; return l; });
  const field = (i, k, label, more) => <label className="font-bold text-navy">{label}<span className={`mt-1.5 ${box()}`}>{k !== "years" && "₹"}<input type="number" inputMode="decimal" min="0" step="any" value={goals[i][k]} onChange={(e) => change(i, k, e.target.value)} className="no-spin w-full min-w-0 bg-transparent px-1.5 outline-none" {...more} /></span></label>, icon = "grid size-11 cursor-pointer place-items-center rounded-xl text-navy hover:bg-[#f0eefb] disabled:cursor-default disabled:opacity-30";
  return (<>
    <form onSubmit={(e) => { e.preventDefault(); setShown(true); if (r) go(result); }} noValidate className="panel !shadow-lift p-5 md:p-8 xl:p-10">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-serif text-[1.6rem] font-extrabold text-navy">Your goals, <em className="text-gold">the most important first</em></h2><button type="button" onClick={() => { setInput(start); setGoals([blank(goalNames[0])]); setShown(false); }} className="btn btn-line !px-4"><RotateCcw className="size-4 text-gold" /> Reset</button></div>
      <ol className="mt-6 grid gap-4">{goals.map((g, i) => <li key={g.id} className={`grid gap-3 rounded-2xl border bg-white/70 p-4 sm:grid-cols-2 lg:grid-cols-[1.3fr_1.2fr_.8fr_1.2fr_auto] lg:items-end ${shown && out.field === `goal${i}` ? "border-[#c0362c]" : "border-[#e4e3f0]"}`}>
        <label className="font-bold text-navy">Goal {i + 1}<select value={g.name} onChange={(e) => change(i, "name", e.target.value)} className={`mt-1.5 w-full cursor-pointer ${box()}`}>{goalNames.map((n) => <option key={n}>{n}</option>)}</select></label>{field(i, "cost", "Cost today")}{field(i, "years", "Years left", { inputMode: "numeric", max: 40 })}{field(i, "saved", "Saved so far")}
        <span className="flex"><button type="button" disabled={!i} onClick={() => move(i, -1)} aria-label={`Move goal ${i + 1} up`} className={icon}><ArrowUp className="size-5" /></button><button type="button" disabled={i === goals.length - 1} onClick={() => move(i, 1)} aria-label={`Move goal ${i + 1} down`} className={icon}><ArrowDown className="size-5" /></button><button type="button" disabled={goals.length === 1} onClick={() => setGoals(goals.filter((_, n) => n !== i))} aria-label={`Remove goal ${i + 1}`} className={icon}><X className="size-5" /></button></span></li>)}</ol>
      {goals.length < MAX_STUDIO && <button type="button" onClick={() => setGoals([...goals, blank(goalNames[goals.length] || goalNames[0])])} className="btn btn-line mt-4"><Plus className="size-4 text-gold" /> Add a goal</button>}
      <div className="mt-7 grid items-end gap-x-6 gap-y-5 border-t border-[#e9e7f4] pt-6 sm:grid-cols-2 lg:grid-cols-4">{studioFields.map((f) => <Num key={f.key} f={f} value={input[f.key]} onChange={(v) => setInput((o) => ({ ...o, [f.key]: v }))} bad={shown && out.field === f.key} />)}</div>
      <button type="submit" className="btn btn-gold mt-7 !min-h-12 max-sm:w-full">Plan My Goals <ArrowRight className="go size-4" /></button><Problem text={shown && out.error} />
    </form>
    {shown && r && <div ref={result} className="grid scroll-mt-28 gap-6">
      <div className="grid gap-3 sm:grid-cols-3"><Tile label="For all goals, every month">{money(r.total)}</Tile><Tile label="You can invest every month">{money(out.values.spare)}</Tile><Tile label={r.left < 0 ? "Missing every month" : "Left every month"}>{money(Math.abs(r.left))}</Tile></div>
      <Panel title="What each goal may need"><Grid min="48rem" head={["Goal", "Future cost", "Per month", `First year, +${out.values.raise}% a year`, "Or once today"]} rows={r.goals.map((g, i) => [`${i + 1}. ${g.name}`, money(g.future), money(g.need), money(g.first), money(g.once)])} /></Panel>
      <div className="grid gap-6 lg:grid-cols-2"><Panel title="What your monthly amount covers"><ul className="grid gap-5">{r.goals.map((g, i) => <li key={i}><p className="flex justify-between gap-3 font-bold text-navy"><span>{i + 1}. {g.name}</span><span className="tabular-nums">{Math.round(g.covered)}%</span></p><div aria-hidden="true" className="mt-2 h-3.5 overflow-hidden rounded-full bg-[#ececf6]"><span className="block h-full rounded-full transition-all duration-500" style={{ width: `${g.covered}%`, background: g.covered >= 99.5 ? "#0f8f6f" : "#b87a12" }} /></div></li>)}</ul><p className="mt-5 text-[0.95rem] font-medium">Your monthly amount goes to the goals in your order.</p></Panel>
        <Panel>{r.chart.x.length > 1 && <TrendChart {...r.chart} format={money} axis={shortMoney} ends />}</Panel></div>
      <ReportBar name kind="goals" text={`GRINVEST Goal Planning Studio\nEstimated monthly investment for ${r.goals.length} goal${r.goals.length === 1 ? "" : "s"}: ${money(r.total)}\nThese are educational estimates, not advice.`} make={(name) => goalReport(out, name)} />
    </div>}
  </>);
}

const KEY = "grinvest-dashboard", fields = groups.flatMap(([, f]) => f), example = Object.fromEntries(fields.map((f) => [f.key, String(f.def)]));
function Dashboard() {
  const [input, setInput] = useState(example), [keep, setKeep] = useState(false), out = dashboard(input), last = useRef(out), r = (out.result ? out : last.current).result;
  useEffect(() => { try { const old = JSON.parse(localStorage.getItem(KEY)); if (old) { setInput(Object.fromEntries(fields.map((f) => [f.key, String(old[f.key] ?? f.def)]))); setKeep(true); } } catch {} }, []);
  useEffect(() => { if (out.result) last.current = out; if (keep) try { localStorage.setItem(KEY, JSON.stringify(input)); } catch {} }); // eslint-disable-line react-hooks/exhaustive-deps
  const remember = (on) => { setKeep(on); if (!on) try { localStorage.removeItem(KEY); } catch {} }, minus = (n) => money(n).replace("-", "−");
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
      <section className="panel !shadow-lift p-5 md:p-7"><div className="flex items-center justify-between gap-3"><h2 className="font-serif text-[1.45rem] font-extrabold text-navy">Your figures</h2><button type="button" onClick={() => { setInput(example); remember(false); }} className="btn btn-line !min-h-10 !px-3.5"><RotateCcw className="size-4 text-gold" /> Reset</button></div><p className="mt-2 text-[0.95rem] font-medium">The dashboard starts with example figures. Please replace them with yours.</p>
        <div className="mt-5 grid gap-6">{groups.map(([title, list]) => <fieldset key={title}><legend className="mb-3 text-[1.08rem] font-extrabold text-navy">{title}</legend><div className="grid gap-4">{list.map((f) => <Num key={f.key} f={f} value={input[f.key]} onChange={(v) => setInput((o) => ({ ...o, [f.key]: v }))} bad={out.field === f.key} />)}</div></fieldset>)}</div>
        <Problem text={out.error} /><label className="mt-6 flex items-start gap-3 border-t border-[#e9e7f4] pt-5 font-medium"><input type="checkbox" checked={keep} onChange={(e) => remember(e.target.checked)} className="mt-1 size-5 shrink-0 accent-gold" /><span>Remember my figures on this device. They are never sent to our server. Do not use this on a shared computer.</span></label></section>
      <div className={`grid min-w-0 gap-6 transition-opacity ${out.error ? "opacity-50" : ""}`}>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Tile label="Left every month">{minus(r.left)}</Tile><Tile label="What you own minus loans">{minus(r.worth)}</Tile><Tile label="Areas on track">{r.good} of {r.areas.length}</Tile><Tile label="Needed at retirement">{shortMoney(r.retirement.corpus)}</Tile></div>
        <Panel title="Where your income goes"><Bar parts={r.flow} format={money} />{r.over && <div className="mt-5"><Warn>Expenses, EMIs and investments together are higher than your income.</Warn></div>}</Panel>
        {r.chart.x.length > 1 && <Panel><TrendChart {...r.chart} format={money} axis={shortMoney} ends /></Panel>}
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{r.areas.map((a) => { const [card, badge, Icon] = looks[a.status]; return <li key={a.key} className={`rounded-2xl border p-5 ${card}`}><h3 className="text-[1.08rem] font-extrabold text-navy">{a.title}</h3><p className="mt-1 font-semibold">{a.value}</p><span className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.85rem] font-bold ${badge}`}><Icon className="size-4" />{marks[a.status]}</span></li>; })}</ul>
        <ReportBar name disabled={Boolean(out.error)} kind="dashboard" text={`GRINVEST Financial Dashboard\n${r.good} of ${r.areas.length} areas are on track.\nThis is an educational summary, not advice.`} make={(name) => healthReport(out, name)} />
      </div>
    </div>
  );
}

const desks = { "risk-profiler": Risk, "asset-allocation": Allocation, "goal-studio": Studio, dashboard: Dashboard };
export default function ToolDesk({ slug }) { const Desk = desks[slug]; return <div className="grid min-w-0 gap-6 xl:gap-8"><Desk /></div>; }
