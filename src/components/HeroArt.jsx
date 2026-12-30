import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Calculator, House, Mail, MapPin, Phone, PiggyBank, Star, Target } from "lucide-react";
import Art from "./Art";
import Pic, { Lines } from "./Pic";
import BrandIcon from "./BrandIcons";
import { Face, Stars } from "./Testimonials";
import { calculate, findCalculator } from "@/lib/calculators";
import { longDate, money, percent } from "@/lib/format";

// The picture side of each page hero. Every page has its own.

/** Services: a fan of cards on a gold stand. Phones show the three in the middle. */
export function ServiceFan({ services, corporate, stand }) {
  // Four services at most. When one of the usual ones is hidden, the next service takes its place.
  const usual = ["retirement-planning", "life-insurance", "mutual-funds-sip", "wealth-management"], spare = services.filter((s) => !usual.includes(s.slug));
  const four = usual.map((k) => services.find((s) => s.slug === k) || spare.shift()), looks = ["-rotate-14 translate-y-9 max-sm:hidden", "-rotate-7 translate-y-3", "z-10 -translate-y-3 scale-105", "rotate-7 translate-y-3"];
  const cards = [
    ...four.map((s, i) => s && [`/${s.slug}`, s.title, s.picture, looks[i]]).filter(Boolean),
    ["/corporate-solutions", corporate.title, corporate.picture, "rotate-14 translate-y-9 max-sm:hidden"],
  ];
  return (
    <div className="relative pt-6 pb-10">
      <ul className="relative z-10 flex items-end justify-center">
        {cards.map(([href, name, art, cls]) => (
          <li key={href} className={cls}>
            <Link href={href} className="flex h-[11.5rem] w-[6.6rem] flex-col items-center justify-between rounded-2xl border border-gold-2/70 bg-linear-to-b from-[#1d2a72] to-[#0a1034] px-2 pt-3 pb-4 text-center text-white shadow-[0_1.2rem_2rem_-.6rem_rgb(0_0_0/.7)] transition duration-300 hover:-translate-y-3 hover:border-sand xl:h-[13rem] xl:w-[7.5rem]">
              <Art name={art} float={false} sizes="9rem" className="w-full" />
              <span className="text-[0.86rem] leading-tight font-bold xl:text-[0.95rem]">{name}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Pic src={stand} width={1200} height={287} preload sizes="(min-width:1280px) 36vw, 95vw" className="absolute inset-x-0 bottom-0 mx-auto w-[94%] drop-shadow-[0_0_2.5rem_rgb(240_184_68/.35)]" />
    </div>
  );
}

/** Contact: a navy card with the real contact details. */
export function ContactCard({ site, c }) {
  const rows = [
    [<Mail key="i" className="size-5" />, "Email", [[site.email, site.mailHref]]], site.phones.length > 0 && [<Phone key="i" className="size-5" />, "Call", site.phones],
    site.whatsapps.length > 0 && [<BrandIcon key="i" name="whatsapp" className="size-5" />, "WhatsApp", site.whatsapps], site.address && [<MapPin key="i" className="size-5" />, "Office", [[site.address]]],
  ].filter(Boolean);
  return (
    <div className="relative rounded-[1.8rem] border-r-4 border-b-4 border-gold-2 bg-linear-to-br from-navy to-navy-2 p-6 text-white shadow-lift sm:p-8 xl:[transform:perspective(90rem)_rotateY(-7deg)_rotateX(2deg)]">
      <h2 className="font-serif text-[1.7rem] font-extrabold"><Lines>{c.title}</Lines> {c.accent && <em className="text-[#f0b844]">{c.accent}</em>}</h2>
      <div className="mt-4 grid items-center gap-4 sm:grid-cols-[1fr_auto]">
        <ul className="min-w-0">
          {rows.map(([icon, label, values]) => (
            <li key={label} className="flex items-center gap-3.5 border-b border-white/12 py-2.5 last:border-0">
              <span className="tile grid size-11 shrink-0 place-items-center rounded-xl">{icon}</span>
              <span className="min-w-0">
                <span className="block text-[0.88rem] font-medium text-white/85">{label}</span>
                {values.map(([text, href]) => { const look = "block text-[1.05rem] font-bold break-words whitespace-pre-line"; return href ? <a key={text} href={href} aria-label={`${label}: ${text}`} {...(label === "WhatsApp" ? { target: "_blank", rel: "noopener noreferrer" } : {})} className={`${look} py-0.5 transition hover:text-sand`}>{text}</a> : <span key={text} className={look}>{text}</span>; })}
              </span>
            </li>
          ))}
        </ul>
        <Art name={c.picture} preload sizes="16rem" className="w-[11rem] max-sm:hidden xl:w-[15.5rem]" />
      </div>
    </div>
  );
}

/** Blog: the newest article as a magazine card. */
export function FeaturedPost({ post, label }) {
  return (
    <Link href={`/blog/${post.slug}`} className="group grid overflow-hidden rounded-[1.8rem] border border-white bg-white shadow-lift transition duration-300 hover:-translate-y-1 sm:grid-cols-[1.05fr_1fr]">
      <span className="relative block min-h-[13rem] overflow-hidden xl:min-h-[20rem]"><Image src={post.image || "/images/family.webp"} alt="" fill preload unoptimized={post.image.startsWith("/api/")} sizes="(min-width:1280px) 32vw, 95vw" className="object-cover transition duration-700 group-hover:scale-105" /></span>
      <span className="flex flex-col items-start p-6 xl:p-8">
        <span className="pill">{label}</span>
        <span className="mt-4 font-serif text-[1.6rem] leading-[1.18] font-extrabold text-balance text-navy xl:text-[1.8rem]">{post.title}</span>
        <span className="mt-3 text-[1.03rem] leading-relaxed font-medium">{post.excerpt}</span>
        <span className="mt-auto flex w-full items-center justify-between pt-5 text-[0.95rem] font-bold text-navy"><span className="flex items-center gap-2"><CalendarDays className="size-4 text-gold" />{longDate(post.published)}</span><span className="flex items-center gap-1.5">Read <ArrowRight className="size-4 text-gold transition group-hover:translate-x-1" /></span></span>
      </span>
    </Link>
  );
}

/** Calculators: worked examples around the calculator, from the real formulas. */
export function CalculatorWidgets({ picture }) {
  const main = (slug, input) => { const c = findCalculator(slug), v = Object.fromEntries(c.fields.map((f) => [f.key, String(input[f.key] ?? f.def)])); return money(calculate(c, v).result.main[1]); };
  const items = [
    ["sip", PiggyBank, "₹5,000 monthly SIP", main("sip", { amount: 5000, rate: 12, years: 10 }), "10 years at 12%", "xl:col-start-1 xl:row-start-1"], ["lumpsum", Calculator, "₹1 lakh lumpsum", main("lumpsum", { amount: 100000, rate: 12, years: 10 }), "10 years at 12%", "xl:col-start-3 xl:row-start-1"],
    ["goal-planning", Target, "SIP for a ₹10 lakh goal", main("goal-planning", {}), "7 years at 11%", "xl:col-start-1 xl:row-start-2"], ["home-loan", House, "₹50 lakh home loan EMI", main("home-loan", {}), "20 years at 8.5%", "xl:col-start-3 xl:row-start-2"],
  ];
  return (
    <div>
      <ul className="grid grid-cols-2 items-center gap-3 xl:grid-cols-[11.2rem_1fr_11.2rem] xl:gap-4">
        <li aria-hidden="true" className="relative col-span-2 xl:col-span-1 xl:col-start-2 xl:row-span-2 xl:row-start-1"><span className="absolute inset-[10%] rounded-full bg-gold-2/35 blur-3xl" /><Pic src={picture} width={1459} height={984} preload sizes="26rem" className="a-float relative mx-auto h-auto w-[16rem] max-w-none xl:-ml-6 xl:w-[calc(100%+3rem)]" /></li>
        {items.map(([slug, Icon, label, value, note, cls]) => (
          <li key={slug} className={`relative z-10 h-full xl:h-auto ${cls}`}>
            <Link href={`/calculators/${slug}`} className="block h-full rounded-2xl border border-white/25 bg-[#1b2766]/80 p-4 text-white shadow-lift backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-gold-2">
              <Icon className="size-6 text-[#f0b844]" strokeWidth={1.8} />
              <span className="mt-2 block text-[0.88rem] leading-tight font-semibold text-white/90">{label}</span><span className="mt-1 block font-serif text-[1.4rem] leading-tight font-extrabold text-sand">{value}</span><span className="block text-[0.82rem] font-medium text-white/85">{note}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-center text-[0.85rem] font-medium text-white/85">Examples at assumed rates. Real returns are not guaranteed.</p>
    </div>
  );
}

/** Compare: two funds with their real figures. `example` marks funds that the visitor did not choose. */
export function VersusCards({ funds, example }) {
  const keys = [["1Y", "1 year return"], ["3Y", "3 year return (per year)"], ["5Y", "5 year return (per year)"]];
  const value = (f, k) => (f.s.option === "Growth" ? f.h.returns.find((r) => r.key === k)?.value ?? null : null);
  const top = Math.max(1, ...funds.flatMap((f) => keys.map(([k]) => Math.abs(value(f, k) ?? 0))));
  return (
    <div>
      <div className="relative grid grid-cols-2 gap-3 sm:gap-10 xl:gap-12">
        {funds.map((f, i) => (
          <Link key={f.s.code} href={`/mutual-funds/${f.s.code}`} className="flex flex-col overflow-hidden rounded-[1.4rem] border border-gold-2/60 bg-white shadow-lift transition duration-300 hover:-translate-y-1">
            <span className="flex min-h-[4.6rem] items-center bg-linear-to-r from-navy to-navy-2 px-4 py-3 text-[0.95rem] leading-tight font-extrabold text-white sm:px-5 xl:text-[1.08rem]"><span className="line-clamp-3">{f.s.name}</span></span>
            <span className="flex flex-1 flex-col px-4 py-3 sm:px-5">
              <span className="block text-[0.82rem] leading-snug font-semibold sm:min-h-[2.4rem]">{f.s.category}</span>
              <span className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3 border-t border-[#ececf6] pt-2.5"><span className="text-[0.88rem] font-semibold">Latest NAV</span><b className="text-[1.15rem] text-navy tabular-nums">₹{f.s.nav.toFixed(2)}</b></span>
              {keys.map(([k, label]) => { const v = value(f, k); return (
                <span key={k} className="mt-2.5 block border-t border-[#ececf6] pt-2.5">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-3"><span className="text-[0.88rem] font-semibold">{label}</span><b className={`tabular-nums ${v < 0 ? "text-[#b3261e]" : "text-navy"}`}>{v === null ? "–" : percent(v, true)}</b></span>
                  <span aria-hidden="true" className="mt-1.5 block h-2 rounded-full bg-[#eceaf8]"><span className={`block h-full rounded-full ${v < 0 ? "bg-[#c0362c]" : i ? "bg-gold-2" : "bg-[#3b4fc4]"}`} style={{ width: `${(Math.abs(v ?? 0) / top) * 100}%` }} /></span>
                </span>); })}
            </span>
          </Link>
        ))}
        <Image src="/images/hero-vs.webp" alt="" width={600} height={608} sizes="5rem" className="pointer-events-none absolute top-[4.6rem] left-1/2 h-auto w-11 -translate-1/2 drop-shadow-[0_.5rem_.7rem_rgb(43_41_105/.35)] sm:w-16 xl:w-20" />
      </div>
      <p className="mt-3 text-center text-[0.86rem] font-semibold">{example ? "Example only, not a recommendation. " : ""}NAV of {longDate(funds[0].s.date)}. Past returns are not a promise of future returns.</p>
    </div>
  );
}

/** Market: a glowing line across the page. It is only a picture and shows no index. */
export function MarketLine({ src }) {
  return <Pic src={src} width={1536} height={1024} preload quality={90} sizes="100vw" className="a-wipe absolute inset-0 -z-10 h-full w-full object-cover object-[78%_52%] max-md:opacity-30" />;
}

/** Blog: a quiet desk behind the newest article. */
export function DeskBackdrop({ src }) {
  return <Pic src={src} width={1536} height={1024} preload sizes="100vw" className="absolute inset-0 -z-10 h-full w-full object-cover object-[50%_38%] max-md:opacity-50" />;
}

/** About: the family photo fills the hero, with the garden behind the text card. */
export function FamilyBackdrop({ src, alt }) {
  return <Pic src={src} alt={alt} width={1774} height={887} preload quality={90} sizes="(min-width:768px) 100vw, 180vw" className="-z-10 w-full object-cover max-md:-mb-16 max-md:aspect-[5/4] max-md:object-[92%_50%] md:absolute md:inset-0 md:h-full md:object-[100%_30%]" />;
}

/** Corporate: photo on the right behind a slanted gold edge. */
export function MeetingBackdrop({ src, alt }) {
  return (
    <div className="-z-10 max-md:relative max-md:h-56 md:absolute md:inset-y-0 md:right-0 md:w-[50%]">
      <span aria-hidden="true" className="absolute inset-0 bg-linear-to-b from-[#f3c969] to-[#b87a12] max-md:hidden md:[clip-path:polygon(17%_0,60%_0,60%_100%,0_100%)]" />
      <div className="absolute inset-0 md:[clip-path:polygon(18.5%_0,100%_0,100%_100%,1.5%_100%)]"><Pic src={src} alt={alt} fill preload sizes="(min-width:768px) 50vw, 100vw" className="object-cover object-[22%_50%]" /></div>
    </div>
  );
}

/** Reviews: the score and three quotes from the page below. */
export function QuoteStack({ reviews, average }) {
  return (
    <div className="relative">
      <ul className="grid gap-4 sm:pl-10">
        {reviews.slice(0, 3).map((r, i) => (
          <li key={r.id} className={`rounded-[1.4rem] border border-white bg-white/95 p-5 shadow-lift ${["sm:-translate-x-8 -rotate-1", "rotate-1 max-sm:hidden", "sm:-translate-x-5 -rotate-1 max-md:hidden"][i]}`}>
            <figure><blockquote className="line-clamp-2 text-[1.02rem] leading-relaxed font-medium">{r.text}</blockquote><figcaption className="mt-3 flex items-center gap-3"><Face name={r.name} img={r.photo && `/api/media/${r.photo}`} /><span className="min-w-0"><span className="block font-bold text-navy">{r.name}</span><Stars rating={r.rating} /></span></figcaption></figure>
          </li>
        ))}
      </ul>
      <p className="absolute -top-6 right-0 z-10 grid size-24 place-content-center rounded-full border-4 border-white bg-linear-to-br from-navy to-navy-2 text-center text-white shadow-lift xl:size-28"><span className="font-serif text-[1.8rem] leading-none font-extrabold text-sand">{average.toFixed(1)}</span><span className="mt-1 flex items-center justify-center gap-1 text-[0.82rem] font-semibold">out of 5 <Star className="size-3 fill-[#f0b844] text-[#f0b844]" /></span></p>
    </div>
  );
}

/** Fund houses: a wall of their initials. */
export function HouseWall({ names }) {
  return (
    <ul aria-hidden="true" className="grid -rotate-3 grid-cols-5 gap-3 [mask-image:radial-gradient(75%_85%_at_50%_50%,#000_60%,transparent)] xl:gap-4">
      {names.slice(0, 20).map((n, i) => <li key={n} className={`grid aspect-square place-items-center rounded-2xl font-serif text-[1.15rem] font-extrabold shadow-card xl:text-[1.5rem] ${i % 3 === 0 ? "bg-linear-to-br from-navy to-navy-2 text-sand" : i % 3 === 1 ? "tile" : "bg-white text-navy"}`}>{n.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase()}</li>)}
    </ul>
  );
}

/** AI assistant: a sample chat with the robot next to it. */
export function ChatWindow({ c, picture }) {
  return (
    <div className="relative sm:pr-[9rem] xl:pr-[13rem]">
      <div aria-hidden="true" className="rounded-[1.6rem] border border-white bg-white/95 shadow-lift">
        <p className="flex items-center gap-2.5 rounded-t-[1.6rem] bg-linear-to-r from-navy to-navy-2 px-5 py-3.5 font-bold text-white"><span className="size-2.5 rounded-full bg-[#4bd07a]" />{c.name}</p>
        <div className="flex flex-col gap-3.5 p-5 text-[1rem] leading-snug font-semibold text-navy xl:p-6">
          <p className="max-w-[85%] self-end rounded-2xl rounded-br-sm bg-linear-to-r from-[#c98d22] to-[#9c6206] px-4 py-2.5 text-white">{c.one}</p>
          <p className="max-w-[92%] self-start rounded-2xl rounded-bl-sm bg-[#efecfb] px-4 py-2.5">{c.two}</p>
          <p className="max-w-[85%] self-end rounded-2xl rounded-br-sm bg-linear-to-r from-[#c98d22] to-[#9c6206] px-4 py-2.5 text-white">{c.three}</p>
          <p className="flex gap-1.5 self-start rounded-2xl rounded-bl-sm bg-[#efecfb] px-4 py-3.5">{[0, 1, 2].map((d) => <span key={d} className="a-dot size-2 rounded-full bg-navy-2" style={{ animationDelay: `${d * 0.18}s` }} />)}</p>
        </div>
      </div>
      <Pic src={picture} alt="GRINVEST AI assistant robot waving" width={720} height={804} preload sizes="20rem" className="a-float h-auto w-[10rem] max-sm:mx-auto max-sm:mt-3 sm:absolute sm:right-0 sm:bottom-0 sm:w-[11.5rem] xl:-right-4 xl:w-[16.5rem]" />
    </div>
  );
}

/** Our process: four stops on one line, each linked to its step below. */
export function StepStrip({ steps }) {
  return (
    <ol className="relative grid grid-cols-2 gap-4 before:absolute before:inset-x-[12%] before:top-[4.4rem] before:-z-10 before:h-1 before:rounded-full before:bg-linear-to-r before:from-sand before:via-gold-2 before:to-sand max-lg:before:hidden lg:grid-cols-4 xl:gap-8">
      {steps.map(({ picture: art, title: t }, i) => (
        <li key={t}><a href={`#step-${i + 1}`} className="group flex h-full flex-col items-center text-center">
          <span className="relative grid size-32 place-items-center rounded-full border-4 border-white bg-linear-to-br from-white to-[#f3e8ff] shadow-lift transition duration-300 group-hover:-translate-y-1.5 xl:size-36"><Art name={art} float={false} sizes="9rem" className="w-[78%]" /><span aria-hidden="true" className="absolute -right-1 -bottom-1 grid size-10 place-items-center rounded-full border-[3px] border-white bg-navy font-serif text-[1.1rem] font-extrabold text-sand">{i + 1}</span></span>
          <span className="mt-4 text-[1.08rem] leading-tight font-extrabold text-navy group-hover:text-gold">{t}</span>
        </a></li>
      ))}
    </ol>
  );
}
