"use client";

import { useDeferredValue, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { calculatorIcons } from "./icons";

const chip = (on) => `min-h-11 cursor-pointer rounded-full border px-5 font-bold whitespace-nowrap transition ${on ? "border-navy bg-navy text-white" : "border-[#dcd9ef] bg-white text-navy hover:border-gold"}`;

/** All calculators, with a search and a filter. `groups` is a list of [id, heading]. */
export default function CalculatorFinder({ list, groups, className }) {
  const [words, setWords] = useState(""), [only, setOnly] = useState("");
  const q = useDeferredValue(words).toLowerCase().split(/\s+/).filter(Boolean);
  const found = list.filter((c) => (!only || c.group === only) && q.every((w) => `${c.name} ${c.blurb}`.toLowerCase().includes(w)));
  return (
    <div className={className}>
      <div className="panel p-5 md:p-6">
        <label className="block font-bold text-navy">Find a calculator
          <span className="relative mt-1.5 block sm:max-w-[36rem]"><Search aria-hidden="true" className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-gold" /><input type="search" value={words} onChange={(e) => setWords(e.target.value)} maxLength={60} placeholder="e.g. SIP, tax, retirement" className="min-h-12 w-full rounded-xl border border-[#d9d8ea] bg-white pr-4 pl-12 font-semibold placeholder:font-medium placeholder:text-[#6d7192]" /></span>
        </label>
        <div role="group" aria-label="Type of calculator" className="mt-4 flex flex-wrap gap-2">
          <button type="button" aria-pressed={!only} onClick={() => setOnly("")} className={chip(!only)}>All {list.length}</button>
          {groups.map(([id, name]) => <button key={id} type="button" aria-pressed={only === id} onClick={() => setOnly(id)} className={chip(only === id)}>{name.replace(/ calculators$/i, "")}</button>)}
        </div>
      </div>
      <p aria-live="polite" className="sr-only">{found.length} calculators shown</p>
      {!found.length && <p className="card mt-8 p-6 font-semibold">No calculator matches “{words}”. Try a shorter word, or ask our AI assistant.</p>}
      {groups.map(([id, name]) => {
        const items = found.filter((c) => c.group === id);
        return items.length > 0 && (
          <section key={id} className="pt-10 first-of-type:pt-9 xl:pt-14">
            <h2 className="h2">{name}</h2>
            <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
              {items.map((c) => {
                const Icon = calculatorIcons[c.slug];
                return <li key={c.slug}><Link href={`/calculators/${c.slug}`} className="card group flex h-full flex-col p-4 transition duration-300 sm:p-5 hover:-translate-y-1 hover:border-gold-2 hover:shadow-lift xl:p-6"><span className="flex items-center justify-between"><span className="tile grid size-12 place-items-center rounded-2xl transition group-hover:scale-110 group-hover:-rotate-6"><Icon className="size-6" strokeWidth={1.9} /></span><ArrowRight className="size-4 text-gold transition group-hover:translate-x-1" /></span><h3 className="mt-3 text-[1rem] leading-snug font-extrabold text-navy sm:mt-4 sm:text-[1.15rem]">{c.name}</h3><p className="mt-1 text-[0.98rem] leading-snug font-medium max-sm:hidden">{c.blurb}</p></Link></li>;
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
