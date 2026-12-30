"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CalendarDays, FileDown, LoaderCircle, MessageCircle, Share2 } from "lucide-react";
import BrandIcon from "./BrandIcons";
import { useSite } from "./SiteProvider";
import { makePdf, saveFile } from "@/lib/make-pdf";
import { bookHref } from "@/lib/site";
import { track } from "@/lib/stats";
import { waLink, waShare } from "@/lib/whatsapp";

/** One button that saves a PDF. `make` returns the report; server pages pass a finished `report`. */
export function PdfButton({ make, report, kind, children = "Download PDF", className = "btn btn-gold", disabled }) {
  const site = useSite(), [state, setState] = useState("");
  const run = async () => {
    if (state === "busy") return;
    setState("busy");
    try { saveFile(await makePdf(report ?? make(), site)); track("pdf", kind); setState(""); } catch (e) { console.error("The PDF was not made.", e); setState("failed"); }
  };
  return (<>
    <button type="button" onClick={run} disabled={disabled || state === "busy"} className={`${className} disabled:opacity-60`}>{state === "busy" ? <LoaderCircle className="size-4 animate-spin" /> : <FileDown className="size-4" />} {state === "busy" ? "Making the PDF…" : children}</button>
    {state === "failed" && <span role="alert" className="self-center font-semibold text-[#b02a20]">The PDF could not be made. Please check your internet and try again.</span>}
  </>);
}

/**
 * Download, share and contact buttons below a result. `text` is the result in a few lines for WhatsApp.
 * With `name`, the visitor may add a name to the PDF; it stays in the browser.
 */
export default function ReportBar({ make, report, kind, text, disabled, name: ask, title = "Save or share this result" }) {
  const site = useSite(), [name, setName] = useState(""), [share, setShare] = useState(false), [url, setUrl] = useState("");
  useEffect(() => { setUrl(location.href); setShare(Boolean(navigator.canShare?.({ files: [new File([""], "a.pdf", { type: "application/pdf" })] }))); }, []);
  const get = () => report ?? make(name.trim().slice(0, 80));
  const send = async () => {
    try { const file = await makePdf(get(), site); await navigator.share({ files: [file], title: "GRINVEST report" }); track("pdf", kind); } catch (e) { if (e.name !== "AbortError") console.error("Not shared.", e); }
  };
  const off = disabled ? "pointer-events-none opacity-60" : "";
  return (
    <section aria-label={title} className="panel !shadow-lift p-5 md:p-7">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div><h2 className="font-serif text-[1.35rem] font-extrabold text-navy">{title}</h2><p className="mt-1 font-medium">A branded PDF with your figures, the chart and the assumptions.</p></div>
        {ask && <label className="w-full font-bold text-navy sm:w-[19rem]">Your name on the PDF <span className="font-medium text-ink">(optional)</span><input type="text" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="name" className="mt-1.5 min-h-11 w-full rounded-xl border border-[#d9d8ea] bg-white px-4 font-semibold" /></label>}
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <PdfButton make={get} kind={kind} disabled={disabled} />
        <a href={waShare(`${text}\n${url}`)} target="_blank" rel="noopener noreferrer" aria-disabled={disabled} className={`btn btn-line ${off}`}><BrandIcon name="whatsapp" className="size-[1.1rem] text-[#168a3a]" /> Share on WhatsApp</a>
        {share && <button type="button" onClick={send} disabled={disabled} className="btn btn-line disabled:opacity-60"><Share2 className="size-4 text-gold" /> Share PDF</button>}
        <a href={waLink(site, `Hi GRINVEST, I have a question about this result:\n${text}`)} target="_blank" rel="noopener noreferrer" className={`btn btn-navy ${off}`}><MessageCircle className="size-4" /> Connect with GRINVEST</a>
        <Link href={bookHref} className="btn btn-line"><CalendarDays className="size-4 text-gold" /> {site.labels.book}</Link>
      </div>
      {ask && <p className="mt-4 text-[0.92rem] font-medium">The PDF is made on your device. Your name and figures are not sent to our server.</p>}
    </section>
  );
}
