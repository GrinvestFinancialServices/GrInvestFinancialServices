"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useState } from "react";

// Google Analytics loads only after the visitor accepts it.
export default function Analytics({ id }) {
  const [choice, setChoice] = useState("");
  useEffect(() => { let v = "ask"; try { v = localStorage.getItem("stats") || "ask"; } catch {} setChoice(v); }, []);
  const save = (v) => { try { localStorage.setItem("stats", v); } catch {} setChoice(v); };
  if (choice === "yes") {
    return (<>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="ga4" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}',{allow_google_signals:false});`}</Script>
    </>);
  }
  if (choice !== "ask") return null;
  return (
    <section aria-label="Cookie choice" className="fixed bottom-4 left-4 z-60 max-w-[23rem] rounded-2xl border border-[#e4e3f0] bg-white p-5 shadow-lift max-sm:right-24">
      <p className="text-[0.95rem] leading-relaxed font-medium">May we use cookies to count visits and improve this website? See our <Link href="/privacy-policy" className="font-bold text-navy underline">Privacy Policy</Link>.</p>
      <div className="mt-3 flex gap-2"><button type="button" onClick={() => save("no")} className="btn btn-line !px-5">No, thanks</button><button type="button" onClick={() => save("yes")} className="btn btn-navy !px-5">Allow</button></div>
    </section>
  );
}
