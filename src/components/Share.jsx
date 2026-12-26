"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";
import BrandIcon from "./BrandIcons";

/** Plain links to the share pages. Nothing is loaded from those companies until a visitor clicks. */
export default function Share({ url, title }) {
  const [done, setDone] = useState(false), u = encodeURIComponent(url), look = "grid size-11 cursor-pointer place-items-center rounded-full border border-[#dcd9ef] bg-white text-navy transition hover:-translate-y-0.5 hover:border-gold hover:text-gold";
  const copy = async () => { try { await navigator.clipboard.writeText(url); setDone(true); setTimeout(() => setDone(false), 2500); } catch {} };
  return (
    <div className="flex flex-wrap items-center gap-2.5"><b className="mr-1 text-navy">Share</b>
      {[["whatsapp", "WhatsApp", `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`], ["linkedin", "LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${u}`], ["facebook", "Facebook", `https://www.facebook.com/sharer/sharer.php?u=${u}`]].map(([k, name, href]) => <a key={k} href={href} target="_blank" rel="noopener noreferrer" aria-label={`Share on ${name}`} className={look}><BrandIcon name={k} className="size-[1.15rem]" /></a>)}
      <button type="button" onClick={copy} aria-label="Copy the link" className={look}>{done ? <Check className="size-[1.15rem] text-[#0a6b30]" /> : <Link2 className="size-[1.15rem]" />}</button><span role="status" className="text-[0.95rem] font-semibold text-[#0a6b30]">{done && "Link copied"}</span>
    </div>
  );
}
