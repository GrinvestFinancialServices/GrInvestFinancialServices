"use client";

import { useState } from "react";

/** One bar per day. Pointing at a day, or moving to it with Tab, shows its number above the chart. */
export default function DayBars({ days, unit, end = "Today", joiner = "on" }) {
  const [at, setAt] = useState(days.length - 1), top = Math.max(4, ...days.map((d) => d.n)), d = days[at];
  return (
    <figure className="flex flex-1 flex-col">
      <p aria-live="polite" className="font-medium"><b className="text-[2rem] font-extrabold tracking-[-0.03em] text-navy">{d.n}</b> {unit[d.n === 1 ? 0 : 1]} {joiner} {d.label}</p>
      <div className="mt-3 flex min-h-40 flex-1 items-stretch border-b border-[#cfcee4]">
        {days.map((x, i) => (
          <button key={x.label} type="button" onMouseEnter={() => setAt(i)} onFocus={() => setAt(i)} onClick={() => setAt(i)} aria-label={`${x.label}: ${x.n}`} className="group flex flex-1 cursor-pointer justify-center px-[1px]">
            <span className={`flex w-full max-w-7 items-end overflow-hidden rounded-t-[4px] transition-colors ${i === at ? "bg-[#fdf3da]" : "bg-[#f3f1fb] group-hover:bg-[#fdf3da]"}`}><span style={{ height: x.n ? `${(x.n / top) * 100}%` : "2px" }} className={`w-full rounded-t-[4px] transition-colors ${!x.n ? "bg-[#dcd9ef]" : i === at ? "bg-gold" : "bg-[#3b4fc4] group-hover:bg-gold"}`} /></span>
          </button>
        ))}
      </div>
      <figcaption className="mt-1.5 flex justify-between text-[0.9rem] font-medium"><span>{days[0].label}</span><span>{end}</span></figcaption>
    </figure>
  );
}
