"use client";

import { useEffect, useRef, useState } from "react";

/** A TradingView frame. It starts as soon as the page itself has loaded, so the prices are ready before the visitor scrolls to them. */
export default function StockFrame({ src, title, className }) {
  const box = useRef(null), [start, setStart] = useState(false), [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let timer;
    const go = () => setStart(true), soon = () => { timer = setTimeout(go, 300); };
    const near = new IntersectionObserver(([e]) => e.isIntersecting && go(), { rootMargin: "800px" });
    near.observe(box.current);
    // With data saver on, the chart waits until the visitor comes near it.
    if (!navigator.connection?.saveData) { if (document.readyState === "complete") soon(); else window.addEventListener("load", soon, { once: true }); }
    return () => { clearTimeout(timer); near.disconnect(); window.removeEventListener("load", soon); };
  }, []);
  return (
    <div ref={box} className={`relative ${className}`}>
      {!loaded && <p role="status" className="absolute inset-0 grid animate-pulse place-items-center rounded-lg bg-[#f3f2fa] text-[0.95rem] font-semibold">Loading prices…</p>}
      {start && <iframe src={src} title={title} onLoad={() => setLoaded(true)} sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" className="relative block size-full border-0" />}
    </div>
  );
}
