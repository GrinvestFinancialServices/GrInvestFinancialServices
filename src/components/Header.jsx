"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, CalendarDays, ChevronDown, Mail, MapPin, Menu, Phone } from "lucide-react";
import Logo from "./Logo";
import BrandIcon from "./BrandIcons";
import Sidebar from "./Sidebar";
import { useSite } from "./SiteProvider";
import { bookHref, navFor } from "@/lib/site";

export default function Header() {
  const [open, setOpen] = useState(false);
  const site = useSite(), nav = navFor(site);
  const path = usePathname();
  const isActive = (n) => (n.href === "/" ? path === "/" : [n.href, ...(n.items || []).map((x) => x[1])].some((h) => path === h || path.startsWith(`${h}/`)));

  return (
    <>
      {site.notice?.text && <p className="bg-linear-to-r from-[#fbe3a8] via-[#f3c969] to-[#fbe3a8] px-4 py-2.5 text-center text-[0.97rem] font-bold text-navy">{site.notice.text}{site.notice.link && <> <a href={site.notice.link} className="ml-1 whitespace-nowrap underline underline-offset-4 hover:no-underline">{site.notice.button || "Read more"}</a></>}</p>}
      <div className="border-b border-[#ececf6] bg-[#fbfafe]">
        <div className="mx-auto flex min-h-[2.75rem] max-w-[90rem] items-center justify-between gap-4 px-4 text-[0.91rem] font-semibold text-navy xl:pr-[3rem] xl:pl-[6.6rem]">
          <div className="flex min-w-0 items-center gap-5">
            <a href={`mailto:${site.email}`} className="flex min-w-0 items-center gap-2 py-2 hover:text-gold">
              <Mail className="size-4 shrink-0 text-gold" /> <span className="truncate">{site.email}</span>
            </a>
            {site.location && <><span className="hidden h-3.5 w-px bg-navy/60 md:block" />
            <span className="hidden items-center gap-2 md:flex"><MapPin className="size-4 text-gold" /> {site.location}</span></>}
          </div>
          <div className="flex items-center gap-4 sm:gap-6">
            <a href={site.callHref} className="flex items-center gap-2 py-2 hover:text-gold" aria-label={`Call ${site.phone || "us"}`}>
              <Phone className="size-4 fill-navy" /> <span className="whitespace-nowrap max-[24rem]:hidden">{site.phone || site.labels.call}</span>
            </a>
            <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 py-2 hover:text-gold" aria-label="WhatsApp">
              <BrandIcon name="whatsapp" className="size-[1.15rem] text-[#1fae4b]" /> <span className="hidden sm:inline">WhatsApp</span>
            </a>
            <Link href={bookHref} className="btn btn-gold !hidden !min-h-0 !py-1.5 !text-[0.86rem] lg:!inline-flex">
              <CalendarDays className="size-4" /> {site.labels.book} <ArrowRight className="go size-3.5" />
            </Link>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-[4.4rem] max-w-[90rem] items-center justify-between px-4 xl:h-[4.7rem] xl:pr-[4.6rem] xl:pl-[7.2rem]">
          <Link href="/" aria-label="GRINVEST home" className="shrink-0"><Logo className="max-xl:scale-90 max-xl:origin-left" /></Link>

          <nav aria-label="Main" className="hidden shrink-0 xl:block">
            <ul className="flex items-center gap-[.1rem] text-[0.93rem] font-bold whitespace-nowrap text-navy">
              {nav.map((n) => (
                <li key={n.href} className="group relative">
                  <Link href={n.href} aria-current={path === n.href ? "page" : undefined} className="relative flex items-center gap-1 rounded-xl px-[.6rem] py-2 transition hover:text-gold">
                    {isActive(n) && (
                      <motion.span layoutId="nav" className="absolute inset-0 -z-10 rounded-xl bg-linear-to-b from-[#fdf0cf] to-[#fbe3a8] shadow-[0_.25rem_.6rem_-.2rem_rgb(184_122_18/.4)]" transition={{ type: "spring", stiffness: 350, damping: 32 }} />
                    )}
                    {n.label}
                    {n.items && <ChevronDown className="size-3.5 transition group-hover:rotate-180" />}
                  </Link>
                  {n.items && (
                    <ul className="invisible absolute top-full left-0 whitespace-normal max-h-[calc(100dvh-9rem)] w-60 overflow-y-auto translate-y-2 rounded-2xl border border-[#eceaf7] bg-white p-2 opacity-0 shadow-lift transition duration-200 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                      {n.items.map(([label, href]) => (
                        <li key={href}><Link href={href} className="block rounded-xl px-3 py-2 hover:bg-[#fdf3da] hover:text-gold">{label}</Link></li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open} aria-controls="mobile-nav" aria-label="Open menu"
            className="grid size-11 cursor-pointer place-items-center rounded-xl bg-navy text-white xl:hidden">
            <Menu className="size-5" />
          </button>
        </div>
      </header>
      <Sidebar open={open} onClose={() => setOpen(false)} isActive={isActive} path={path} />
    </>
  );
}
