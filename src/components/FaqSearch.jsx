"use client";

import { createContext, useContext, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { AskButton } from "./ChatWidget";

// The search box sits in the hero and the answers sit below it, so they share the text here.
const Ctx = createContext({ q: "", setQ: () => {} });
const words = (t) => t.toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);
const topics = ["SIP", "Returns", "Documents", "NAV", "Consultation"];

export function FaqProvider({ children }) {
  const [q, setQ] = useState("");
  return <Ctx.Provider value={{ q, setQ }}>{children}</Ctx.Provider>;
}

export function FaqSearch() {
  const { q, setQ } = useContext(Ctx);
  const go = () => document.getElementById("answers")?.scrollIntoView();
  return (
    <div className="w-full">
      <form role="search" onSubmit={(e) => { e.preventDefault(); go(); }} className="mx-auto flex max-w-[46rem] items-center gap-2 rounded-full border border-white bg-white p-2 pl-5 shadow-lift focus-within:outline-2 focus-within:outline-gold sm:pl-6">
        <Search className="size-5 shrink-0 text-gold" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} maxLength={80} aria-label="Search the questions" placeholder="Search, e.g. minimum SIP" className="min-h-12 w-full min-w-0 bg-transparent px-1 text-[1.08rem] font-semibold text-navy outline-none placeholder:font-medium placeholder:text-[#5d6186]" />
        <button type="submit" className="btn btn-navy !min-h-12 !px-7 max-sm:!px-5">Search</button>
      </form>
      <div role="group" aria-label="Popular topics" className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
        <span className="font-bold text-navy max-sm:w-full">Popular topics:</span>
        {topics.map((t) => { const on = q.toLowerCase() === t.toLowerCase(); return <button key={t} type="button" aria-pressed={on} onClick={() => { setQ(on ? "" : t); if (!on) go(); }} className={`min-h-10 cursor-pointer rounded-full border px-5 font-bold transition hover:-translate-y-0.5 ${on ? "border-navy bg-navy text-white" : "border-white bg-white/90 text-navy shadow-card hover:border-gold"}`}>{t}</button>; })}
      </div>
    </div>
  );
}

export function FaqResults({ items }) {
  const { q, setQ } = useContext(Ctx), want = words(q);
  const found = items.filter(([a, b]) => { const has = words(`${a} ${b}`); return want.every((w) => has.some((h) => h.startsWith(w))); });
  return (
    <div>
      <p role="status" className={want.length ? "mb-4 flex flex-wrap items-center justify-between gap-3 font-semibold" : "sr-only"}>{want.length ? <><span>{found.length} {found.length === 1 ? "answer" : "answers"} for “{q.trim()}”</span><button type="button" onClick={() => setQ("")} className="cursor-pointer font-bold text-navy underline hover:text-gold">Show all questions</button></> : ""}</p>
      {found.length ? <div className="grid gap-3">
        {found.map(([a, b]) => (
          <details key={a} className="group card open:shadow-lift">
            <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 text-[1.08rem] font-bold text-navy md:px-6"><h2>{a}</h2><ChevronDown className="size-5 shrink-0 text-gold transition duration-300 group-open:rotate-180" /></summary>
            <p className="px-5 pb-5 text-[1.03rem] leading-relaxed font-medium whitespace-pre-line md:px-6">{b}</p>
          </details>
        ))}
      </div> : <div className="card p-8 text-center"><p className="mb-5 text-[1.05rem] font-semibold">We have no answer with these words yet. Try fewer words, or ask us below.</p><AskButton>Ask the AI Assistant</AskButton></div>}
    </div>
  );
}
