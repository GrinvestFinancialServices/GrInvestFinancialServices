"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Activity, BookOpen, Mails, SquarePlay, CalendarDays, Bot, BriefcaseBusiness, ChevronDown, ClipboardList, ExternalLink, FileClock, Inbox, LayoutDashboard, LayoutTemplate, LibraryBig, LogOut, Menu, MessageCircleQuestionMark, SlidersHorizontal, Star, UserRound, UsersRound, X } from "lucide-react";
import { LogoMark } from "@/components/Logo";
import { icons } from "@/components/icons";

// The last value marks pages that only the owner can open.
const groups = [
  ["Overview", [["/admin", "Dashboard", LayoutDashboard], ["/admin/enquiries", "Enquiries", Inbox, 1], ["/admin/appointments", "Appointments", CalendarDays, 1], ["/admin/service-requests", "Service Requests", ClipboardList, 1], ["/admin/analytics", "Analytics", Activity, 1]]],
  ["Add and Manage", [["/admin/services", "Services", BriefcaseBusiness], ["/admin/reviews", "Testimonials", Star], ["/admin/videos", "Videos", SquarePlay], ["/admin/posts", "Blog", BookOpen], ["/admin/newsletter", "Newsletter", Mails, 1], ["/admin/faqs", "FAQs", MessageCircleQuestionMark]]],
  ["Website", [["/admin/settings", "Website Settings", SlidersHorizontal, 1]]],
  ["AI", [["/admin/ai", "AI Assistant", Bot, 1], ["/admin/knowledge", "Knowledge", LibraryBig, 1]]],
  ["Security", [["/admin/team", "Team", UsersRound, 1], ["/admin/audit", "Activity Log", FileClock, 1], ["/admin/account", "My Account", UserRound]]],
];

const Brand = () => (
  <span className="flex items-center gap-3"><span className="grid size-12 shrink-0 place-items-center rounded-xl bg-white"><LogoMark className="w-9" /></span><span className="leading-tight"><b className="block font-serif text-[1.3rem] font-extrabold tracking-wide text-white">GRINVEST</b><span className="text-[0.88rem] font-semibold text-sand">Admin Panel</span></span></span>
);

const row = (on, small) => `flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl text-left font-semibold transition ${small ? "px-2.5 text-[0.95rem] lg:min-h-9" : "px-3 lg:min-h-10"} ${on ? "bg-linear-to-r from-[#fbe3a8] to-[#f3c969] text-navy" : "text-white/90 hover:bg-white/10"}`;
const pageOf = (path) => (path.startsWith("/admin/pages/") ? path.slice(13) : "");
/** The website pages. The list opens by itself when one of them is open. */
function PagesMenu({ pages, path, onPick }) {
  const now = pageOf(path), has = pages.some((p) => p.pages.includes(now)), [open, setOpen] = useState(has), id = useId();
  useEffect(() => { if (has) setOpen(true); }, [has]);
  return (<>
    <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className={row(false)}><LayoutTemplate className="size-5 shrink-0 text-gold-2" /><span className="flex-1">Website Pages</span><ChevronDown aria-hidden="true" className={`size-4 shrink-0 text-sand transition ${open ? "rotate-180" : ""}`} /></button>
    <ul id={id} hidden={!open} className="mt-0.5 ml-5 space-y-0.5 border-l border-white/15 pl-2">{pages.map((p) => {
      const on = p.pages.includes(now), Icon = icons[p.icon] || icons.document;
      return <li key={p.slug}><Link href={`/admin/pages/${p.slug}`} onClick={onPick} aria-current={on ? "page" : undefined} className={row(on, true)}><Icon className={`size-4 shrink-0 ${on ? "" : "text-gold-2"}`} /><span className="flex-1 leading-tight">{p.name}</span></Link></li>;
    })}</ul>
  </>);
}

function Nav({ user, counts, pages, signOut, onPick }) {
  const path = usePathname(), inService = pageOf(path) && !pages.some((p) => p.pages.includes(pageOf(path))); // the page of a service belongs to Services
  return (<>
    <nav aria-label="Admin" className="no-bar min-h-0 flex-1 overflow-y-auto px-4 pb-4">
      {groups.map(([name, all]) => {
        const links = all.filter((l) => !l[3] || user.role === "owner");
        return (links.length > 0 || name === "Website") && (
          <div key={name} className="mt-4"><h2 className="px-3 text-[0.8rem] font-bold tracking-[0.08em] text-sand/80">{name}</h2>
            <ul className="mt-1 space-y-0.5">{name === "Website" && <li><PagesMenu pages={pages} path={path} onPick={onPick} /></li>}{links.map(([h, t, Icon]) => {
              const on = h === "/admin" ? path === h : path.startsWith(h) || (h === "/admin/services" && inService);
              return <li key={h}><Link href={h} onClick={onPick} aria-current={on ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded-xl px-3 font-semibold transition lg:min-h-10 ${on ? "bg-linear-to-r from-[#fbe3a8] to-[#f3c969] text-navy" : "text-white/90 hover:bg-white/10"}`}><Icon className={`size-5 shrink-0 ${on ? "" : "text-gold-2"}`} /><span className="flex-1">{t}</span>{counts[h] > 0 && <span className={`rounded-full px-2 text-[0.82rem] font-bold ${on ? "bg-navy text-white" : "bg-gold-2 text-navy"}`}>{counts[h]}<span className="sr-only"> new</span></span>}</Link></li>;
            })}</ul>
          </div>
        );
      })}
    </nav>
    <div className="border-t border-white/12 px-4 py-3">
      <div className="flex items-center gap-2.5"><span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-linear-to-br from-[#fbe3a8] to-gold-2 font-extrabold text-navy">{user.name[0].toUpperCase()}</span><span className="min-w-0 leading-tight"><b className="block text-[0.96rem] break-words text-white">{user.name}</b><span className="text-[0.9rem] text-white/75">{user.role === "owner" ? "Owner" : "Editor"}</span></span>
        <form action={signOut} className="ml-auto shrink-0"><button type="submit" aria-label="Sign out" title="Sign out" className="grid size-11 cursor-pointer place-items-center rounded-xl text-white hover:bg-white/10"><LogOut className="size-5" /></button></form></div>
      <Link href="/" prefetch={false} target="_blank" className="mt-2.5 flex min-h-11 items-center justify-center lg:min-h-10 gap-2 rounded-xl border border-white/20 font-semibold text-white hover:bg-white/10"><ExternalLink className="size-4 text-gold-2" /> Open Website</Link>
    </div>
  </>);
}

export default function Frame({ user, counts, pages, signOut, children }) {
  const [open, setOpen] = useState(false), box = useRef(null), close = () => setOpen(false);
  useEffect(() => { const d = box.current; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  const nav = <Nav user={user} counts={counts} pages={pages} signOut={signOut} onPick={close} />, back = "bg-linear-to-b from-navy to-[#161f55]";
  return (
    <div className="min-h-dvh bg-[#f4f3fb] lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className={`sticky top-0 hidden h-dvh flex-col lg:flex ${back}`}><div className="px-5 pt-5"><Brand /></div>{nav}</aside>
      <header className={`sticky top-0 z-20 flex items-center justify-between px-4 py-2.5 lg:hidden ${back}`}><Brand /><button type="button" onClick={() => setOpen(true)} aria-label="Open menu" className="grid size-11 cursor-pointer place-items-center rounded-xl bg-white/10 text-white"><Menu /></button></header>
      <dialog ref={box} aria-label="Admin menu" onClose={close} onClick={(e) => e.target === box.current && close()} className="sidebar lg:hidden">
        <div className={`flex h-full flex-col ${back}`}><div className="flex items-center justify-between px-5 py-3.5"><Brand /><button type="button" onClick={close} aria-label="Close menu" className="grid size-11 cursor-pointer place-items-center rounded-xl bg-white/10 text-white"><X className="size-5" /></button></div>{nav}</div>
      </dialog>
      <main id="main" className="mx-auto w-full max-w-[84rem] min-w-0 px-4 py-7 sm:px-8 lg:px-10 lg:py-9">{children}</main>
    </div>
  );
}
