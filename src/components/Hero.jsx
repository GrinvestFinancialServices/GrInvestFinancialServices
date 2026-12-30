"use client";

import { Fragment } from "react";
import { motion } from "motion/react";
import { ArrowRight, Award, BadgeCheck, BriefcaseBusiness, Calculator, CalendarDays, Layers, MapPin, ShieldCheck, UsersRound } from "lucide-react";
import { Counter } from "./Motion";
import Pic, { Lines } from "./Pic";
import Waves from "./Waves";
import SipButton from "./SipButton";
import { useSite } from "./SiteProvider";
import { bookHref } from "@/lib/site";
import Link from "next/link";

const ease = [0.22, 1, 0.36, 1];
const rise = (i) => ({ initial: { opacity: 0, y: 26 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, ease, delay: 0.1 + i * 0.1 } });

const bars = [[334, 135], [365, 122], [397, 99], [429, 95], [461, 63]];

const statsFor = (s, t) => [
  { icon: UsersRound, big: <Counter to={s.clients} suffix="+" />, small: t.clients },
  { icon: BriefcaseBusiness, big: <><Counter to={s.experience} suffix="+" /> {t.unit}</>, small: t.field },
  { icon: Award, big: t.amfi, small: t.amfiText, note: s.arn, words: true, lead: true },
  { icon: Calculator, big: <Counter to={t.count} />, small: t.calcs },
  { icon: Layers, big: t.a, small: t.aText, words: true },
  { icon: ShieldCheck, big: t.b, small: t.bText, words: true },
];

/** The AMFI registration, at the top right of the picture. */
function Credential({ c }) {
  return (
    <motion.p initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 1 }}
      className="absolute top-3 right-3 z-10 flex items-center gap-2 rounded-xl border border-gold-2/70 bg-linear-to-r from-navy to-navy-2 py-1.5 pr-3 pl-2 text-white shadow-lift sm:top-[8%] sm:right-[5%] sm:gap-3 sm:rounded-2xl sm:py-2.5 sm:pr-5 sm:pl-3">
      <Award className="size-6 shrink-0 text-[#f0b844] sm:size-9" strokeWidth={1.7} />
      <span className="leading-tight"><b className="block text-[0.8rem] font-extrabold text-sand sm:text-[1.08rem]">{c.badge}</b><span className="block text-[0.7rem] font-semibold sm:text-[0.92rem]">{c.badgeText}</span></span>
    </motion.p>
  );
}

function Scene({ c }) {
  const site = useSite();
  return (
    <div className="hero-scene relative aspect-[545/300] sm:w-full">
      <svg viewBox="0 0 545 300" className="absolute inset-0 size-full" aria-hidden="true">
        <defs>
          <linearGradient id="cream" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fffdf8" /><stop offset="1" stopColor="#fbe6bd" /></linearGradient>
          <linearGradient id="gold" x1="0" y1="1" x2="1" y2="0"><stop stopColor="#e2a43a" /><stop offset="0.35" stopColor="#f8d995" /><stop offset="1" stopColor="#fff6e2" /></linearGradient>
          <linearGradient id="rim" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f5dca4" /><stop offset="0.6" stopColor="#d9962a" /><stop offset="1" stopColor="#f5dca4" /></linearGradient>
        </defs>
        <g transform="translate(0 -4.5) scale(1 1.255)">
        <path d="M58 14C10 34-6 78 14 112S42 160 50 170C60 215 92 232 118 243H300V14Z" fill="url(#cream)" />
        <path d="M172 44C92 62 46 108 50 156S96 230 126 243H300V40Z" fill="url(#gold)" />
        {["M58 14C10 34-6 78 14 112S42 160 50 170", "M66 14C18 36 0 78 18 114S44 156 50 164", "M172 44C92 62 46 108 50 156S96 230 126 243", "M40 100C8 150 20 210 92 243"].map((d, i) => (
          <motion.path key={d} d={d} fill="none" stroke="url(#rim)" strokeWidth={i === 3 ? 0.5 : 1.3}
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.8, delay: 0.2 + i * 0.15, ease: "easeInOut" }} />
        ))}
        </g>
      </svg>

      <motion.div initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.3, ease }}
        className="absolute top-[4.4%] right-0 bottom-0 w-[66%] [mask-image:linear-gradient(90deg,transparent_2%,#000_26%)]">
        <Pic src={c.back} fill preload sizes="(min-width:1280px) 38vw, 90vw" className="object-cover" />
      </motion.div>

      <svg viewBox="0 0 545 300" className="absolute inset-0 size-full" aria-hidden="true">
        <defs>
          <linearGradient id="bar" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff0c4" /><stop offset="0.35" stopColor="#eab64e" /><stop offset="1" stopColor="#c98a1e" /></linearGradient>
          <filter id="lit" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        <g transform="translate(-62 36) scale(1.13)">
        {bars.map(([x, y], i) => (
          <motion.rect key={x} x={x} y={y} width="25" height={158 - y} rx="1" fill="url(#bar)"
            style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
            initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.8, ease, delay: 0.7 + i * 0.13 }} />
        ))}
        <g filter="url(#lit)" fill="none" stroke="#ffe6a6" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
          <motion.path d="M318 142 350 111 368 118 405 79 428 93 480 36" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.3, delay: 1.2, ease: "easeInOut" }} />
          <motion.path d="M485 29 463 40 480 52Z" fill="#ffe6a6" strokeWidth="1.5" initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 2.35, type: "spring", stiffness: 260 }} style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }} />
        </g>
        </g>
      </svg>

      <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.9, ease, delay: 0.8 }}
        className="absolute bottom-[5%] left-[49.5%] flex max-sm:hidden w-[45.5%] flex-col justify-center rounded-[1.1rem] bg-linear-to-r from-[#f7e3bd]/95 to-[#fffaf0]/95 py-3 pl-[11.5%] shadow-lift">
        <p className="flex items-center gap-1.5 font-serif text-[1.03rem] leading-tight font-extrabold whitespace-nowrap text-navy sm:text-[1.5rem] sm:tracking-[-0.02em]">
          {c.name} <BadgeCheck className="size-4 fill-gold text-white sm:size-6" />
        </p>
        <p className="mt-0.5 text-[1.05rem] leading-snug font-bold text-navy">{c.post}</p>
        <p className="pr-3 text-[0.9rem] leading-snug font-medium text-navy">{c.role} – <span className="inline-block">{c.firm}</span></p>
        {site.location && <p className="mt-1 mr-[8%] flex items-center gap-1.5 border-t border-gold/25 pt-1 text-[0.73rem] font-semibold whitespace-nowrap text-navy sm:mt-1.5 sm:gap-2 sm:pt-1.5 sm:text-[0.89rem]">
          <MapPin className="size-3.5 text-gold sm:size-4" /> {site.location}
        </p>}
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease, delay: 0.3 }}
        className="absolute inset-0 overflow-hidden">
        <Pic src={c.portrait} alt={`${c.name}, ${c.post} of ${c.firm}`} width={901} height={1310} quality={90} preload
          sizes="(min-width:1280px) 24vw, 55vw" className="absolute top-[1.5%] left-[17%] h-auto w-[41.5%] max-w-none" />
      </motion.div>
    </div>
  );
}

/** Phones: the name in a card below the photo, so it does not cover the person. */
function NameTag({ c }) {
  const site = useSite();
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 0.8 }}
      className="relative z-10 mx-4 -mt-4 rounded-2xl border border-white bg-linear-to-r from-[#fffaf0] to-[#f7e3bd] py-3 pr-[4.75rem] pl-4 text-navy shadow-lift sm:hidden">
      <p className="flex items-center gap-1.5 font-serif text-[1.3rem] leading-tight font-extrabold">{c.name} <BadgeCheck className="size-5 shrink-0 fill-gold text-white" /></p>
      <p className="mt-1 text-[0.95rem] leading-tight font-bold">{c.post}</p>
      <p className="mt-1 text-[0.8rem] leading-tight font-semibold">{c.role} – <span className="inline-block">{c.firm}</span></p>
      {site.location && <p className="mt-1 flex items-center gap-1 text-[0.8rem] leading-tight font-semibold"><MapPin className="size-3.5 shrink-0 text-gold" /> {site.location}</p>}
    </motion.div>
  );
}

/** @param c text and pictures, @param stats words below the numbers */
export default function Hero({ c, stats: words }) {
  const stats = statsFor(useSite(), words);
  return (
    <section id="home" className="relative isolate">
      <Waves id="w-hero" className="top-10 left-0 h-full w-[7rem] max-xl:hidden" />
      <div className="hero-fit mx-auto max-w-[90rem] xl:relative xl:h-[28.75rem]">
        <div className="hero-text px-4 pt-3 pb-3 sm:px-8 sm:pt-8 sm:pb-6 xl:relative xl:z-10 xl:w-[42rem] xl:pt-[2.7rem] xl:pr-0 xl:pl-[7.2rem]">
          <motion.p {...rise(0)} className="text-[0.78rem] font-extrabold tracking-[0.18em] sm:tracking-[0.2em] text-gold uppercase sm:text-[1.03rem]">{c.kicker}</motion.p>
          <motion.h1 {...rise(1)} className="mt-2 font-serif text-[clamp(1.85rem,min(5.3svh,10vw),2.35rem)] leading-[1.06] font-extrabold tracking-[-0.03em] text-navy sm:text-[3.1rem] xl:mt-3 xl:text-[3.5rem] xl:whitespace-nowrap">
            <Lines>{c.title}</Lines> {c.accent && <em className="bg-linear-to-r from-[#b87a12] via-[#e2a83c] to-[#b87a12] bg-clip-text pr-1 text-transparent">{c.accent}</em>} {c.after && <><br />{c.after}</>}
          </motion.h1>
          <motion.p {...rise(2)} className="mt-2 max-w-[26rem] text-[0.9rem] leading-snug font-medium text-navy sm:mt-3 sm:text-[1.05rem] sm:leading-relaxed xl:mt-4">
            {c.topics.map((t, i) => <Fragment key={t}>{i > 0 && <i className="mx-0.5 not-italic sm:mx-1.5">|</i>} {t} </Fragment>)}
          </motion.p>
          <motion.div {...rise(3)} className="mt-3.5 flex flex-wrap gap-2 max-sm:*:flex-auto max-sm:*:gap-1.5 max-sm:*:px-2.5 max-sm:*:text-[0.86rem] sm:mt-5 sm:gap-3 xl:mt-6 xl:gap-x-4">
            <SipButton />
            <Link href="/services" className="btn btn-navy max-sm:order-1">{c.services} <ArrowRight className="go size-4" /></Link>
            <Link href={bookHref} className="btn btn-line"><CalendarDays className="size-4 text-gold" /> {c.consult}</Link>
          </motion.div>
        </div>
        <div className="hero-photo relative overflow-hidden xl:absolute xl:top-0 xl:right-0 xl:w-[58%]"><Scene c={c} /><Credential c={c} /></div>
        <NameTag c={c} />
      </div>

      <div className="mx-auto max-w-[90rem] px-4 sm:px-8 xl:px-[5rem]">
        <motion.ul {...rise(5)} className="panel relative z-10 mt-4 grid grid-cols-2 gap-2 p-2.5 sm:-mt-2 sm:grid-cols-3 sm:p-4 xl:mt-6 xl:grid-cols-[.9fr_1.25fr_1.2fr_1fr_1.05fr_1fr] xl:gap-1.5 xl:p-3">
          {stats.map(({ icon: Icon, big, small, note, lead, words }) => (
            <li key={small} className={`flex items-center gap-3 rounded-[1.1rem] px-3 py-4 max-sm:flex-col max-sm:gap-2 max-sm:text-center xl:px-3 ${lead ? "bg-linear-to-br from-navy to-navy-2 shadow-lift" : ""}`}>
              <span className={`grid size-12 shrink-0 place-items-center rounded-2xl border ${lead ? "border-gold-2/60 bg-white/10 text-[#f0b844]" : "border-gold/20 bg-linear-to-br from-[#fffaf0] to-[#f7e3bd] text-gold"}`}><Icon className="size-6.5" strokeWidth={1.8} /></span>
              <span className="leading-tight">
                <span className={`block font-extrabold ${lead ? "text-sand" : "text-navy"} ${words ? "text-[1.08rem]" : "text-[1.45rem] leading-none"}`}>{big}</span>
                <span className={`mt-0.5 block text-[0.88rem] leading-snug font-semibold ${lead ? "text-white" : "text-ink"}`}>{small}</span>
                {note && <span className="block text-[0.8rem] font-semibold text-white/85">{note}</span>}
              </span>
            </li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
