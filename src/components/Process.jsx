"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { ChartNoAxesCombined, Goal, Layers, Settings } from "lucide-react";
import { LogoMark } from "./Logo";
import { Lines } from "./Pic";

const CX = 135, CY = 88;
const pt = (rx, ry, deg, dy) => `${(CX + rx * Math.cos((deg * Math.PI) / 180)).toFixed(2)} ${(CY + dy + ry * Math.sin((deg * Math.PI) / 180)).toFixed(2)}`;
const wedge = (a, b, dy = 0) =>
  `M${pt(71, 49, a, dy)}A71 49 0 0 1 ${pt(71, 49, b, dy)}L${pt(41, 27, b, dy)}A41 27 0 0 0 ${pt(41, 27, a, dy)}Z`;

const look = [
  { icon: Goal, pos: "left-[3%] top-0", arc: [183, 267], top: "#26347c", side: "#121a4c" },
  { icon: Layers, pos: "right-[4%] top-0", arc: [273, 357], top: "#eebb58", side: "#b67a1c" },
  { icon: Settings, pos: "right-[2%] bottom-0", arc: [3, 87], top: "#1d2968", side: "#0d1440" },
  { icon: ChartNoAxesCombined, pos: "left-[1%] bottom-0", arc: [93, 177], top: "#eebb58", side: "#b67a1c" },
];

/** @param steps four texts, each on two lines */
export default function Process({ steps: texts }) {
  const steps = look.map((s, i) => ({ ...s, text: texts[i] }));
  const ref = useRef(null);
  const seen = useInView(ref, { amount: 0.4 });
  const still = useReducedMotion();
  const [on, setOn] = useState(0);
  useEffect(() => {
    if (!seen || still) return;
    const t = setInterval(() => setOn((v) => (v + 1) % 4), 2200);
    return () => clearInterval(t);
  }, [seen, still]);

  return (
    <div ref={ref} className="relative mx-auto aspect-[270/170] w-full max-w-[27rem] xl:max-w-none">
      <svg viewBox="0 0 270 170" className="absolute inset-0 size-full" aria-hidden="true">
        <ellipse cx={CX} cy={CY + 16} rx="76" ry="50" fill="#2b2969" opacity="0.13" style={{ filter: "blur(6px)" }} />
        {steps.map((s, i) => (
          <motion.g key={i} initial={{ opacity: 0, scale: 0.5 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
            animate={{ y: on === i ? -4 : 0 }}
            transition={{ type: "spring", stiffness: 170, damping: 18 }} style={{ transformOrigin: `${CX}px ${CY}px` }}>
            {Array.from({ length: 9 }, (_, d) => <path key={d} d={wedge(...s.arc, 9 - d)} fill={s.side} />)}
            <path d={wedge(...s.arc)} fill={s.top} stroke="#fff" strokeOpacity="0.35" strokeWidth="0.7" />
          </motion.g>
        ))}
      </svg>
      <LogoMark className="absolute top-[52%] left-1/2 w-[17%] -translate-x-1/2 -translate-y-1/2" />
      <ol>
        {steps.map(({ icon: Icon, text, pos }, i) => (
          <li key={i} className={`absolute ${pos} grid h-[35%] w-[35%] xl:w-[39%] place-content-center justify-items-center rounded-[50%] border bg-white/75 text-center backdrop-blur-[3px] transition duration-500 ${on === i ? "scale-105 border-gold-2 shadow-lift" : "border-white shadow-card"}`}>
            <Icon className="mb-0.5 size-[1.5rem] text-gold" strokeWidth={1.8} />
            <span className="text-[0.89rem] xl:text-[0.83rem] leading-[1.15] font-bold text-navy max-sm:text-[0.8rem]"><Lines>{text}</Lines></span>
          </li>
        ))}
      </ol>
    </div>
  );
}
