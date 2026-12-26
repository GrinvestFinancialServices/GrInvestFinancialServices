"use client";

import { motion } from "motion/react";
import { percent } from "@/lib/format";

// Chart card with the NAV of one scheme over about a year. `line` holds the NAVs, oldest first.
export default function Market({ name, nav, change, line }) {
  const lo = Math.min(...line), span = Math.max(...line) - lo || 1, end = 8 + (1 - (line.at(-1) - lo) / span) * 78;
  const path = line.length > 1 && `M${line.map((v, i) => `${((i / (line.length - 1)) * 246).toFixed(1)} ${(8 + (1 - (v - lo) / span) * 78).toFixed(1)}`).join(" ")}`;
  return (
    <div className="relative h-full min-h-[11rem] overflow-hidden rounded-xl bg-linear-to-br from-[#0b1540] to-[#07202b] p-4 text-white">
      <p className="relative z-10 text-[0.95rem] leading-tight font-semibold xl:text-[0.85rem]">{name}</p>
      <p className="relative z-10 mt-1.5 flex flex-wrap items-baseline gap-x-3 text-[1.45rem] leading-none font-bold tabular-nums">₹{nav.toFixed(2)}{change !== undefined && <span className={`text-[0.9rem] ${change >= 0 ? "text-[#3ddc6c]" : "text-[#ff9c94]"}`}>{change >= 0 ? "▲" : "▼"} {percent(change, true)}</span>}</p>
      {path && (
        <svg viewBox="0 0 250 100" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[52%] w-full" aria-hidden="true">
          <defs>
            <linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#25c653" stopOpacity="0.75" /><stop offset="1" stopColor="#25c653" stopOpacity="0.12" /></linearGradient>
            <linearGradient id="stroke" x1="0" x2="1"><stop stopColor="#33d17a" /><stop offset="1" stopColor="#e9f56a" /></linearGradient>
          </defs>
          <motion.path d={`${path}V100H0Z`} fill="url(#area)" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.9 }} />
          <motion.path d={path} fill="none" stroke="url(#stroke)" strokeWidth="2.4" strokeLinejoin="round" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.8, ease: "easeInOut" }} />
          <motion.circle cx="245" cy={end} r="3" fill="#e9f56a" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 1.7 }} />
        </svg>
      )}
      <p className="absolute bottom-1.5 left-4 z-10 text-[0.78rem] font-semibold">NAV, last 12 months</p>
    </div>
  );
}
