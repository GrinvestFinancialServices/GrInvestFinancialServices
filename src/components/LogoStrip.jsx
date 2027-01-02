"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

/**
 * Company logos that move from right to left without an end. The movement is CSS only. It stops under the mouse, with the button and while the strip is off the screen.
 * @param list from stripLogos() in lib/content/companies.js
 */
export default function LogoStrip({ list, label, note, children }) {
  const box = useRef(null), [near, setNear] = useState(false), [seen, setSeen] = useState(false), [stop, setStop] = useState(false);
  useEffect(() => {
    // The pictures load a little before the visitor reaches it.
    const load = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); load.disconnect(); } }, { rootMargin: "600px" });
    const run = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    load.observe(box.current); run.observe(box.current);
    return () => { load.disconnect(); run.disconnect(); };
  }, []);
  // A short list is repeated, so that one row is always wider than the strip.
  const all = Array.from({ length: Math.ceil(12 / list.length) }, () => list).flat();
  const row = (copy) => (
    <ul aria-hidden={copy || undefined} className={`flex shrink-0 ${copy ? "logos-copy" : ""}`}>
      {all.map(({ name, dark, src, size, at }, i) => (
        <li key={i} aria-hidden={i >= list.length || undefined} className="flex w-[9rem] shrink-0 flex-col items-center px-1.5 text-center sm:w-[10.5rem] sm:px-2">
          <span className={`grid h-[4.2rem] w-full place-items-center rounded-xl border px-3 py-2 ${dark ? "border-navy bg-linear-to-br from-navy to-navy-2" : "border-[#e4e3f0] bg-white"}`}>
            <span aria-hidden="true" className="logo block w-full max-w-[7.5rem]" style={{ aspectRatio: "300 / 116", backgroundSize: size, backgroundPosition: at, backgroundRepeat: "no-repeat", ...(near && { backgroundImage: `url(${src})` }) }} />
          </span>
          <span className="mt-2 text-[0.82rem] leading-tight font-bold text-balance text-navy">{name}</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="panel overflow-hidden py-5 xl:py-6">
      <div className="flex items-center justify-between gap-4 px-5 md:px-8">
        <div className="min-w-0">{children}</div>
        <button type="button" onClick={() => setStop(!stop)} aria-label={`${stop ? "Start" : "Stop"} the movement: ${label}`} className="logos-button grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-gold bg-white text-navy transition hover:bg-[#fffaf0]">{stop ? <Play className="ml-0.5 size-4" /> : <Pause className="size-4" />}</button>
      </div>
      <div ref={box} role="group" aria-label={label} className={`logos no-bar mt-4 ${stop || !seen ? "logos-stop" : ""}`}>
        <div className="logos-track" style={{ "--time": `${all.length * 3}s` }}>{row(false)}{row(true)}</div>
      </div>
      {note && <p className="mt-4 px-5 text-[0.82rem] leading-snug font-medium md:px-8">{note}</p>}
    </div>
  );
}
