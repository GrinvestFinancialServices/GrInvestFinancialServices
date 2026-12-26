"use client";

import { useEffect, useId, useRef, useState } from "react";
import { seriesColors } from "@/lib/colors";

// One line chart for the whole site: calculators, NAV history and fund comparison.

function niceTicks(lo, hi, n = 4) {
  if (lo === hi) { hi = lo + (Math.abs(lo) || 1); }
  const raw = (hi - lo) / n, mag = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].find((m) => m * mag >= raw) * mag;
  const out = [];
  for (let v = Math.floor(lo / step) * step; v < hi + step * 0.999; v += step) out.push(Math.abs(v) < step / 1e6 ? 0 : v);
  return out;
}

/** x: labels (strings or numbers), series: [{ name, data }], format: value → text, axis: value → short text. */
export default function TrendChart({ title, x, series, format, axis = format, xLabel, xText = String, zero = true, height = 280, ends }) {
  const box = useRef(null), id = useId();
  const [w, setW] = useState(640);
  const [at, setAt] = useState(null);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, e.contentRect.width)));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  const n = x.length, all = series.flatMap((s) => s.data).filter(Number.isFinite);
  const ticks = niceTicks(zero ? Math.min(0, ...all) : Math.min(...all), Math.max(...all));
  const lo = ticks[0], hi = ticks.at(-1), L = Math.max(...ticks.map((t) => axis(t).length)) * 7.2 + 12, R = 14, T = 12, B = 44, H = height;
  const px = (i) => L + (n > 1 ? i / (n - 1) : 0.5) * (w - L - R), py = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const path = (d) => d.map((v, i) => (Number.isFinite(v) ? `${i && Number.isFinite(d[i - 1]) ? "L" : "M"}${px(i).toFixed(1)} ${py(v).toFixed(1)}` : "")).join("");
  // Labels on the x axis: the first and the last always show, the others only where they fit.
  const wide = (i) => xText(x[i]).length * 6.8, end = px(n - 1) - wide(n - 1), marks = [0];
  const step = Math.max(1, Math.ceil((n - 1) / Math.max(2, (w - L - R) / (wide(0) + 26))));
  for (let i = step, right = px(0) + wide(0); i < n - 1; i += step) if (px(i) - wide(i) / 2 > right + 12 && px(i) + wide(i) / 2 < end - 12) { marks.push(i); right = px(i) + wide(i) / 2; }
  if (n > 1) marks.push(n - 1);

  // Values at the end of the lines. Where two labels would touch, only the first one stays.
  const endLabels = [];
  if (ends) series.forEach((s, i) => { const y = py(s.data[n - 1]); if (Number.isFinite(y) && endLabels.every((l) => Math.abs(l.y - y) > 44)) endLabels.push({ i, y }); });

  const pick = (e) => {
    const r = box.current.getBoundingClientRect();
    setAt(Math.min(n - 1, Math.max(0, Math.round(((e.clientX - r.left - L) / (w - L - R)) * (n - 1)))));
  };
  const key = (e) => {
    const move = { ArrowLeft: -Math.max(1, Math.round(n / 60)), ArrowRight: Math.max(1, Math.round(n / 60)) }[e.key];
    if (e.key === "Escape") return setAt(null);
    if (!move && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    setAt((v) => (e.key === "Home" ? 0 : e.key === "End" ? n - 1 : Math.min(n - 1, Math.max(0, (v ?? n - 1) + move))));
  };
  const tipLeft = at !== null && px(at) > w / 2;

  return (
    <figure aria-labelledby={id} className="min-w-0">
      <figcaption id={id} className="text-[1.02rem] font-bold text-navy">{title}</figcaption>
      {series.length > 1 && (
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[0.9rem] font-semibold">
          {series.map((s, i) => <li key={s.name} className="flex items-center gap-2"><span aria-hidden="true" className="h-[3px] w-5 rounded-full" style={{ background: seriesColors[i] }} />{s.name}</li>)}
        </ul>
      )}
      <div ref={box} className="relative mt-3 touch-pan-y rounded-lg" tabIndex={0} role="group" aria-label={`${title}. Use the left and right arrow keys to read the values.`}
        onPointerMove={pick} onPointerDown={pick} onPointerLeave={() => setAt(null)} onKeyDown={key} onBlur={() => setAt(null)}>
        <svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} className="block max-w-full text-[12px] font-medium" aria-hidden="true">
          {ticks.map((t) => (
            <g key={t}><line x1={L} x2={w - R} y1={py(t)} y2={py(t)} stroke={t === 0 && lo <= 0 ? "#b9bad0" : "#ececf4"} /><text x={L - 8} y={py(t) + 4} textAnchor="end" fill="#4c5175" className="tabular-nums">{axis(t)}</text></g>
          ))}
          {marks.map((i) => <text key={i} x={px(i)} y={H - B + 19} textAnchor={i === 0 && n > 1 ? "start" : i === n - 1 && n > 1 ? "end" : "middle"} fill="#4c5175" className="tabular-nums">{xText(x[i])}</text>)}
          {xLabel && <text x={(L + w - R) / 2} y={H - 5} textAnchor="middle" fill="#4c5175">{xLabel}</text>}
          {series.length === 1 && <path d={`${path(series[0].data)}L${px(n - 1)} ${py(Math.max(lo, 0))}L${px(0)} ${py(Math.max(lo, 0))}Z`} fill={seriesColors[0]} opacity="0.09" />}
          {[...series].reverse().map((s, k) => <path key={s.name} d={path(s.data)} fill="none" stroke={seriesColors[series.length - 1 - k]} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />)}
          {ends && at === null && endLabels.map(({ i, y }) => { const text = format(series[i].data[n - 1]), bw = text.length * 7.6 + 18; return <g key={i}><circle cx={px(n - 1)} cy={y} r="4.5" fill={seriesColors[i]} stroke="#fff" strokeWidth="2" /><rect x={w - R - bw} y={Math.max(0, y - 34)} width={bw} height="23" rx="7" fill="#fff" stroke={seriesColors[i]} /><text x={w - R - bw / 2} y={Math.max(0, y - 34) + 16} textAnchor="middle" fill="#0d1440" fontWeight="700" className="tabular-nums">{text}</text></g>; })}
          {at !== null && (
            <g><line x1={px(at)} x2={px(at)} y1={T} y2={H - B} stroke="#8d90ad" />
              {series.map((s, i) => Number.isFinite(s.data[at]) && <circle key={s.name} cx={px(at)} cy={py(s.data[at])} r="4.5" fill={seriesColors[i]} stroke="#fff" strokeWidth="2" />)}</g>
          )}
        </svg>
        <div role="status" className={at === null ? "sr-only" : "pointer-events-none absolute top-2 z-10 rounded-xl border border-[#e4e3f0] bg-white px-3.5 py-2.5 text-[0.88rem] whitespace-nowrap shadow-lift"} style={at === null ? undefined : tipLeft ? { right: w - px(at) + 12 } : { left: px(at) + 12 }}>
          {at !== null && (<>
            <p className="font-semibold">{xLabel ? `${xLabel} ` : ""}{xText(x[at])}</p>
            {series.map((s, i) => Number.isFinite(s.data[at]) && <p key={s.name} className="mt-1 flex items-center gap-2"><span aria-hidden="true" className="h-[3px] w-3.5 rounded-full" style={{ background: seriesColors[i] }} /><b className="text-navy tabular-nums">{format(s.data[at])}</b> {series.length > 1 && <span>{s.name}</span>}</p>)}
          </>)}
        </div>
      </div>
    </figure>
  );
}
