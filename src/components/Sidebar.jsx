"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BookOpen, BriefcaseBusiness, Building2, CalendarDays, Calculator, ChartNoAxesCombined, ChevronDown, CircleHelp, House, Layers, MessageCircle, Phone, UsersRound, X } from "lucide-react";
import Logo from "./Logo";
import BrandIcon from "./BrandIcons";
import SipButton from "./SipButton";
import { useSite } from "./SiteProvider";
import { bookHref, navFor } from "@/lib/site";

const icons = { "/": House, "/about": UsersRound, "/services": Layers, "/mutual-funds-sip": ChartNoAxesCombined, "/mutual-funds": ChartNoAxesCombined, "/calculators": Calculator, "/corporate-solutions": Building2, "/join-our-team": BriefcaseBusiness, "/blog": BookOpen, "/faq": CircleHelp, "/contact": MessageCircle };

/** Menu for phones and tablets: slides in from the right. A modal dialog keeps the focus inside and closes with Escape. */
export default function Sidebar({ open, onClose, isActive, path }) {
  const box = useRef(null), site = useSite(), nav = navFor(site);
  const [group, setGroup] = useState(null);

  useEffect(() => {
    const d = box.current;
    if (!open) { if (d.open) d.close(); return; }
    setGroup(nav.find((n) => n.items && isActive(n))?.href ?? null);
    d.showModal();
    document.documentElement.style.overflow = "hidden";
    const wide = window.matchMedia("(min-width: 1280px)");
    wide.addEventListener("change", onClose);
    return () => { document.documentElement.style.overflow = ""; wide.removeEventListener("change", onClose); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <dialog ref={box} id="mobile-nav" aria-label="Menu" onClose={onClose} onClick={(e) => (e.target === box.current || e.target.closest("a")) && onClose()} className="sidebar">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-[#ececf6] bg-linear-to-r from-[#fff7e6] to-[#f3f0fd] px-5 py-3.5">
          <Link href="/" aria-label="GRINVEST home" className="min-w-0"><Logo className="origin-left scale-[.82]" /></Link>
          <button type="button" onClick={onClose} aria-label="Close menu" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl bg-navy text-white"><X className="size-5" /></button>
        </div>

        <nav aria-label="Mobile" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4">
          <ul className="grid gap-1 text-[1.05rem] font-bold text-navy">
            {nav.map((n) => {
              const Icon = icons[n.href] ?? House, on = isActive(n), shown = group === n.href, id = `side-${n.href.slice(1)}`;
              const row = `flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left transition ${on ? "bg-linear-to-r from-[#fdf0cf] to-[#fbe3a8]" : "hover:bg-[#fdf6e4]"}`;
              const mark = <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${on ? "bg-navy text-sand" : "bg-[#f1effb] text-gold"}`}><Icon className="size-[1.15rem]" strokeWidth={2} /></span>;
              return (
                <li key={n.href}>
                  {n.items ? (<>
                    <button type="button" aria-expanded={shown} aria-controls={id} onClick={() => setGroup(shown ? null : n.href)} className={`${row} cursor-pointer`}>{mark}<span className="flex-1">{n.label}</span><ChevronDown className={`size-5 text-gold transition duration-300 ${shown ? "rotate-180" : ""}`} /></button>
                    <div id={id} inert={!shown} className={`grid transition-[grid-template-rows] duration-300 ${shown ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                      <ul className="ml-7 overflow-hidden border-l-2 border-sand pl-3 text-[0.98rem] font-semibold">
                        {(n.items.some((x) => x[1] === n.href) ? n.items : [[`All ${n.label}`, n.href], ...n.items]).map(([l, h]) => <li key={h} className="first:pt-1 last:pb-2"><Link href={h} aria-current={path === h ? "page" : undefined} className={`flex min-h-11 items-center rounded-lg px-3 hover:bg-[#fdf6e4] ${path === h ? "font-extrabold text-[#8a5606]" : ""}`}>{l}</Link></li>)}
                      </ul>
                    </div>
                  </>) : <Link href={n.href} aria-current={path === n.href ? "page" : undefined} className={row}>{mark}{n.label}</Link>}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="grid gap-2.5 border-t border-[#ececf6] bg-[#fbfafe] p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="grid grid-cols-2 gap-2.5"><SipButton className="!px-3">Start SIP</SipButton><Link href={bookHref} className="btn btn-navy !px-3"><CalendarDays className="size-4" /> Book a Call</Link></div>
          <div className="grid grid-cols-2 gap-2.5">
            <a href={site.callHref} className="btn btn-line !px-3"><Phone className="size-4 text-gold" /> {site.labels.call}</a>
            <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-line !px-3"><BrandIcon name="whatsapp" className="size-[1.1rem] text-[#168a3a]" /> WhatsApp</a>
          </div>
        </div>
      </div>
    </dialog>
  );
}
