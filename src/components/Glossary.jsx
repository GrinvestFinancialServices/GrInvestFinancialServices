"use client";

import { useState } from "react";
import { Search } from "lucide-react";

/** Words with their meaning, a search field and one group per first letter. `words` is [[word, meaning]]. */
export default function Glossary({ words }) {
  const [q, setQ] = useState(""), look = q.toLowerCase().trim(), list = words.filter((w) => w.join(" ").toLowerCase().includes(look));
  const groups = Object.entries(list.reduce((m, w) => { (m[w[0][0].toUpperCase()] ??= []).push(w); return m; }, {})).sort(([a], [b]) => a.localeCompare(b));
  return (<>
    <label className="relative mb-7 block max-w-[32rem]"><span className="sr-only">Search the glossary</span><Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-gold" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} maxLength={60} placeholder="Search, e.g. NAV or exit load" className="min-h-12 w-full rounded-xl border border-[#d9d8ea] bg-white pr-4 pl-12 font-semibold text-navy placeholder:font-medium placeholder:text-[#6d7192] focus:border-gold focus:outline-2 focus:outline-gold/40" /></label>
    <p role="status" className="sr-only">{list.length} words</p>
    {groups.length ? <div className="columns-1 gap-5 md:columns-2 xl:columns-3">{groups.map(([letter, items]) => (
      <section key={letter} aria-label={letter} className="card mb-5 break-inside-avoid p-5"><h3 aria-hidden="true" className="tile mb-3 grid size-10 place-items-center rounded-xl font-serif text-[1.3rem] font-extrabold">{letter}</h3><dl className="divide-y divide-[#ececf6]">{items.map(([w, t]) => <div key={w} className="py-3 first:pt-0 last:pb-0"><dt className="font-extrabold text-navy">{w}</dt><dd className="mt-0.5 font-medium">{t}</dd></div>)}</dl></section>))}</div>
      : <p className="card p-8 text-center text-[1.05rem] font-semibold">This word is not in the glossary yet. Please ask us.</p>}
  </>);
}
