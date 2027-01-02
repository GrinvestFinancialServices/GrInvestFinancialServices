import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight, BookOpen, CalendarDays, CircleCheck, ExternalLink, Info, LockKeyhole, Mail, MapPin, Phone, Quote, ShieldCheck,
} from "lucide-react";
import Hero from "@/components/Hero";
import Waves from "@/components/Waves";
import Process from "@/components/Process";
import Market from "@/components/Market";
import { StockChart, StockNote, StockTape } from "@/components/Stocks";
import Testimonials, { Face, Stars } from "@/components/Testimonials";
import LogoStrip from "@/components/LogoStrip";
import OfficeMap from "@/components/OfficeMap";
import Popup from "@/components/Popup";
import ReviewForm from "@/components/ReviewForm";
import ChatDemo from "@/components/ChatDemo";
import SipButton from "@/components/SipButton";
import VideoGallery from "@/components/VideoGallery";
import Subscribe from "@/components/Subscribe";
import { AskButton } from "@/components/ChatWidget";
import Pic, { Lines } from "@/components/Pic";
import { calculatorIcons, icons } from "@/components/icons";
import { company, shareImage } from "@/lib/seo";
import { Faqs, JsonLd } from "@/components/Page";
import ContactForm from "@/components/ContactForm";
import CareerButtons from "@/components/CareerButtons";
import { waFor, waLink } from "@/lib/whatsapp";
import BrandIcon from "@/components/BrandIcons";
import { Item, Parallax, Reveal, ScrollBar, Stagger } from "@/components/Motion";
import { calculators, mainCalculators } from "@/lib/calculators";
import { stripLogos } from "@/lib/content/companies";
import { longDate, number, percent } from "@/lib/format";
import { getFaqs, getPosts, getReviews } from "@/lib/server/content";
import { getGoogle } from "@/lib/server/google";
import { getNews } from "@/lib/server/news";
import { mailReady } from "@/lib/server/outbox";
import { getLatest, getVideos } from "@/lib/server/videos";
import { getHistory, getScheme } from "@/lib/server/funds";
import { getContent, getServices, getSettings, getSite, metaFor } from "@/lib/server/settings";
import { bookHref, officialSites, riskLine, site as brand } from "@/lib/site";

export const generateMetadata = () => metaFor("home");

/** Real NAV data for the home page, or null when the source does not answer. */
async function exampleFunds(codes) {
  try {
    const list = (await Promise.all(codes.split(",").map(async (c) => { const s = await getScheme(c); return s && { ...s, h: await getHistory(s.code) }; }))).filter(Boolean);
    if (!list.length) return null;
    const pts = list[0].h.points.slice(-250), step = Math.max(1, Math.floor(pts.length / 50));
    return {
      date: list[0].date, chart: { name: list[0].name, nav: list[0].nav, change: list[0].change, line: pts.filter((_, i) => (pts.length - 1 - i) % step === 0).map((p) => p[1]) },
      rows: list.map((s) => ({ code: s.code, name: s.name, plan: s.plan, option: s.option, nav: s.nav, year: s.h.returns.find((r) => r.key === "1Y")?.value ?? null })),
    };
  } catch (e) { console.error("Home page: fund data not loaded.", e.message); return null; }
}

const wrap = "mx-auto max-w-[90rem] px-4 sm:px-8";
/** An icon chosen in the admin panel. */
const Icon = ({ name, ...rest }) => { const I = icons[name]; return <I {...rest} />; };

// Columns of the service cards on wide screens, by the number of services. More than 12 use six.
const serviceGrid = { 1: "xl:grid-cols-4", 2: "xl:grid-cols-4", 3: "xl:grid-cols-4", 4: "xl:grid-cols-4", 5: "xl:grid-cols-5", 6: "xl:grid-cols-6", 7: "xl:grid-cols-7", 8: "xl:grid-cols-[1.25fr_1fr_1fr_1.05fr_1.05fr_1fr_1fr_1.1fr]", 9: "xl:grid-cols-5", 10: "xl:grid-cols-5" };
// The WhatsApp messages behind the eight buttons of "What would you like to do?", in the same order.
const startTopics = ["sip-investment", "retirement-planning", "child-future-planning", "mutual-funds-sip", "financial-planning", "health-insurance", "life-insurance", "corporate-solutions"];
// The pages behind the five stops of the planning journey, in the same order.
const journeyStops = ["child-future-planning", "retirement-planning", "wealth-management", "life-insurance", "goal-planning"];

export default async function Home() {
  const [settings, site, articles, faqs, genuine, c, services, { sip }, team, videos, latest, { credentials }, google, official] = await Promise.all([getSettings(), getSite(), getPosts(60), getFaqs(), getReviews(), getContent("home"), getServices(), getContent("shared"), getContent("join-our-team"), getVideos(), getLatest(3), getContent("about"), getGoogle(), getNews()]);
  const funds = await exampleFunds(settings.featured);
  // Articles in a category such as "News" belong to the news section, the others to the blog.
  const isNews = (p) => /\b(news|updates?)\b/i.test(p.category), posts = articles.filter((p) => !isNews(p)).slice(0, 3);
  const news = [...articles.filter(isNews).slice(0, 3).map((p) => ({ title: p.title, href: `/blog/${p.slug}`, at: p.published, kind: "GRINVEST" })), ...official].slice(0, 6);
  const stories = genuine.filter((r) => r.story).slice(0, 4), told = videos.filter((v) => ["feedback", "stories"].includes(v.category)).slice(0, 3), lessons = videos.filter((v) => !told.includes(v));
  const chosen = genuine.filter((r) => r.featured === 1), starred = lessons.filter((v) => v.featured === 1), clips = (starred.length ? starred : [...lessons, ...latest]).slice(0, starred.length ? 6 : 3);
  const reviews = (chosen.length ? chosen : genuine).map((r) => ({ ...r, key: r.id, img: r.photo && `/api/media/${r.photo}` }));
  const average = genuine.length >= 3 && genuine.reduce((n, r) => n + r.rating, 0) / genuine.length;
  const logos = Object.fromEntries(["houses", "life", "health"].map((id) => [id, stripLogos(c[id].list)]));
  // The sections of the page. Their order is set under Admin > Website Pages > Home.
  const parts = {
    start: (
      <section id="start" className={`${wrap} pt-14 md:pt-16 xl:pt-[5rem] xl:pr-[3.2rem] xl:pl-[3.4rem]`}>
        <Reveal className="panel grid gap-8 p-5 md:p-8 lg:grid-cols-[1.7fr_1fr] xl:gap-12 xl:p-10">
          <div className="min-w-0">
            <span className="pill">{c.start.pill}</span>
            <h2 className="h2 mt-4"><Lines>{c.start.title}</Lines> {c.start.accent && <em className="text-gold">{c.start.accent}</em>}</h2>
            <p className="mt-2 text-[1.05rem] leading-relaxed font-medium">{c.start.text}</p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {c.start.items.map(({ icon, title: t }, i) => <li key={startTopics[i]}><a href={waLink(site, waFor[startTopics[i]])} target="_blank" rel="noopener noreferrer" className="card group flex min-h-16 items-center gap-3.5 px-4 py-3 font-bold text-navy transition hover:-translate-y-0.5 hover:shadow-lift"><span className="tile grid size-10 shrink-0 place-items-center rounded-xl"><Icon name={icon} className="size-5" strokeWidth={2} /></span><span className="flex-1 leading-snug">{t}</span><BrandIcon name="whatsapp" className="size-5 shrink-0 text-[#168a3a]" /></a></li>)}
            </ul>
          </div>
          <ul className="grid content-center gap-3">
            {[["heart", c.start.health, c.start.healthText, "/financial-health-check"], ["document", c.start.plan, c.start.planText, "/financial-plan"], ["calendar", c.start.book, c.start.bookText, bookHref]].map(([icon, t, d, href]) => <li key={href}><Link href={href} className="group flex items-center gap-4 rounded-2xl bg-linear-to-br from-navy to-navy-2 p-5 text-white shadow-card transition hover:-translate-y-0.5 hover:shadow-lift"><span className="grid size-12 shrink-0 place-items-center rounded-xl bg-white/10 text-gold-2"><Icon name={icon} className="size-6" /></span><span className="flex-1"><b className="block text-[1.12rem]">{t}</b><span className="text-[0.95rem] font-medium text-white/85">{d}</span></span><ArrowRight className="size-5 shrink-0 text-gold-2 transition group-hover:translate-x-1" /></Link></li>)}
          </ul>
        </Reveal>
      </section>
    ),
    about: (
      <section id="about" className={`${wrap} relative isolate grid items-center gap-8 pt-16 md:pt-20 xl:grid-cols-[33.4rem_1fr] xl:gap-[3.1rem] xl:pt-[6rem] xl:pr-[3.2rem] xl:pl-[3.4rem]`}>
      <Waves id="w-about" flip className="-top-4 right-0 h-[16rem] w-[8rem] max-xl:hidden" />
      <Reveal dir="left" className="drop-shadow-[0_1rem_1.4rem_rgb(43_41_105/.22)]">
        <div className="group overflow-hidden [clip-path:url(#clip-about)]">
          <Pic src={c.about.photo} alt={c.about.alt} width={1536} height={1024} sizes="(min-width:1280px) 38vw, 95vw"
            className="aspect-[362/215] w-full scale-[1.02] object-cover object-[50%_12%] transition duration-[1.5s] group-hover:scale-110 max-sm:aspect-[16/10]" />
        </div>
      </Reveal>
      <div className="relative xl:pr-[10rem]">
        <Reveal>
          <span className="pill">{c.about.pill}</span>
          <h2 className="h2 mt-4 xl:whitespace-nowrap"><Lines>{c.about.title}</Lines> {c.about.accent && <em className="text-gold">{c.about.accent}</em>}</h2>
          <p className="mt-4 max-w-[34.5rem] text-[1.05rem] leading-[1.65] font-medium">{c.about.text}</p>
        </Reveal>
        <Stagger className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5 xl:mt-8 xl:-mr-[5rem]">
          {c.about.items.map(({ icon, title }) => (
            <Item key={title} className="card group px-1 py-5 text-center transition-shadow hover:shadow-lift max-sm:last:col-span-2">
              <Icon name={icon} className="mx-auto mb-2.5 size-7 text-gold transition duration-300 group-hover:-translate-y-1 group-hover:scale-110" strokeWidth={1.8} />
              <span className="block text-[0.89rem] leading-tight font-bold text-navy"><Lines>{title}</Lines></span>
            </Item>
          ))}
        </Stagger>
        <Reveal dir="zoom" delay={0.2} className="absolute top-[0.5rem] right-[-0.6rem] w-[11.5rem] max-xl:hidden">
          <Pic src={c.about.plant} width={620} height={859} sizes="16rem" className="a-sway h-auto w-full drop-shadow-[0_.8rem_.8rem_rgb(120_80_10/.25)]" />
        </Reveal>
      </div>
    </section>
    ),
    services: (
      <section id="services" className={`${wrap} pt-16 md:pt-20 xl:pt-[6.5rem] xl:pr-[3.2rem] xl:pl-[5rem]`}>
      <Reveal className="flex flex-wrap items-end justify-between gap-4 xl:pr-[1.2rem]">
        <div>
          <span className="pill">{c.services.pill}</span>
          <h2 className="h2 mt-4"><Lines>{c.services.title}</Lines></h2>
          <p className="mt-2 max-w-[36rem] text-[1.05rem] leading-relaxed font-medium">{c.services.text}</p>
        </div>
        <Link href="/services" className="btn btn-line !py-1 xl:!min-h-8">{c.services.button} <ArrowRight className="go size-4 text-gold" /></Link>
      </Reveal>
      <Stagger className={`mt-7 grid grid-cols-2 gap-3 md:grid-cols-4 xl:mt-9 ${serviceGrid[services.length] || "xl:grid-cols-6"} xl:gap-[0.8rem]`}>
        {services.map(({ icon, title, short, slug }, i) => (
          <Item key={slug}>
            <Link href={`/${slug}`} className={`group relative flex h-full flex-col items-center rounded-2xl px-2 pt-6 pb-6 text-center transition duration-300 hover:-translate-y-1.5 hover:shadow-lift xl:min-h-[14rem] xl:pt-8 ${i ? "border border-white bg-white/90 shadow-card" : "bg-linear-to-br from-[#1a2768] to-navy text-white shadow-lift"}`}>
              <Icon name={icon} className={`size-9 transition duration-300 group-hover:scale-115 group-hover:-rotate-6 xl:size-[2.6rem] ${i ? "text-gold" : "text-[#f0b844]"}`} strokeWidth={1.7} />
              <h3 className={`mt-4 flex items-center text-[1.08rem] leading-[1.2] font-extrabold text-balance ${i ? "text-navy xl:max-w-[7rem]" : "xl:mb-2 xl:text-[1.1rem]"}`}>{title}</h3>
              <p className={`mt-3 text-[0.91rem] leading-[1.45] font-medium text-balance ${i ? "" : "px-2 text-white/85"}`}>{short}</p>
              {!i && <span className="absolute right-4 bottom-4 hidden xl:grid size-7 place-items-center rounded-full bg-sand text-gold transition group-hover:translate-x-1"><ArrowRight className="size-4" /></span>}
            </Link>
          </Item>
        ))}
      </Stagger>
    </section>
    ),
    journey: (
      <section id="planning-journey" className={`${wrap} pt-16 md:pt-20 xl:pt-[6.5rem] xl:pr-[3.2rem] xl:pl-[3.4rem]`}>
        <Reveal className="mx-auto max-w-[46rem] text-center">
          <span className="pill">{c.journey.pill}</span>
          <h2 className="h2 mt-4"><Lines>{c.journey.title}</Lines> {c.journey.accent && <em className="text-gold">{c.journey.accent}</em>}</h2>
          <p className="mt-2 text-[1.05rem] leading-relaxed font-medium">{c.journey.text}</p>
        </Reveal>
        <Stagger className="relative mt-8 grid gap-4 before:absolute before:inset-x-[10%] before:top-8 before:h-[3px] before:rounded-full before:bg-linear-to-r before:from-sand before:via-gold-2 before:to-sand max-lg:before:hidden sm:grid-cols-2 lg:grid-cols-5 xl:mt-10 xl:gap-5">
          {c.journey.items.map(({ icon, title: t, text: d }, i) => { const to = journeyStops[i]; return (
            <Item key={t} className="relative max-lg:last:sm:col-span-2">
              <Link href={services.some((s) => s.slug === to) ? `/${to}` : "/services"} className="group flex h-full items-center gap-4 max-sm:rounded-2xl max-sm:border max-sm:border-white max-sm:bg-white/85 max-sm:shadow-card max-sm:p-4 sm:flex-col sm:gap-0 sm:text-center">
                <span className="relative grid size-14 shrink-0 sm:size-16 place-items-center rounded-full border-4 border-white bg-linear-to-br from-navy to-navy-2 text-sand shadow-lift transition duration-300 group-hover:-translate-y-1 group-hover:scale-105"><Icon name={icon} className="size-7" strokeWidth={1.8} /></span>
                <span className="flex flex-1 flex-col transition duration-300 sm:rounded-2xl sm:border sm:border-white sm:bg-white/85 sm:shadow-card sm:mt-4 sm:w-full sm:items-center sm:p-5 sm:group-hover:shadow-lift"><span className="block text-[1.1rem] leading-tight font-extrabold text-navy">{t}</span><span className="mt-1 block text-[0.95rem] leading-relaxed font-medium sm:mt-2 sm:mb-4">{d}</span><span className="mt-auto flex max-sm:hidden items-center gap-1.5 text-[0.93rem] font-bold text-navy group-hover:text-gold">{c.journey.more} <ArrowRight className="size-4 text-gold transition group-hover:translate-x-1" /></span></span>
              </Link>
            </Item>); })}
        </Stagger>
      </section>
    ),
    planning: (
      <section className={`${wrap} relative isolate grid items-center gap-8 pt-16 md:pt-20 xl:grid-cols-[42rem_1fr] xl:gap-[1.2rem] xl:pt-[6.5rem] xl:pr-[3.2rem] xl:pl-[3.4rem]`}>
      <Waves id="w-process" className="-top-6 left-0 h-[10rem] w-[9rem] max-xl:hidden" />
      <div id="process" className="grid items-center gap-6 md:grid-cols-[1fr_1.4fr] xl:grid-cols-[19.4rem_1fr] xl:gap-0 xl:pl-[1.6rem]">
        <Reveal dir="left">
          <span className="pill">{c.process.pill}</span>
          <h2 className="h2 mt-4 italic xl:text-[1.62rem] xl:whitespace-nowrap"><Lines>{c.process.title}</Lines></h2>
          <p className="mt-4 max-w-[18.6rem] text-[1.05rem] leading-relaxed font-medium">{c.process.text}</p>
          <Link href="/our-process" className="btn btn-gold mt-6">{c.process.button} <ArrowRight className="go size-4" /></Link>
        </Reveal>
        <Reveal dir="zoom"><Process steps={c.process.steps.map((s) => s.title)} /></Reveal>
      </div>

      <Reveal dir="right" className="min-w-0">
        <div id="mutual-funds" className="panel p-5 xl:px-[1.6rem] xl:py-8">
          <div className="flex flex-wrap items-end justify-between gap-3 xl:flex-nowrap">
            <div>
              <span className="pill">{c.funds.pill}</span>
              <h2 className="h2 mt-4"><Lines>{c.funds.title}</Lines></h2>
              <p className="mt-2 text-[0.97rem] font-medium">{c.funds.text}</p>
            </div>
            <div className="flex flex-wrap gap-2.5 sm:shrink-0 xl:flex-col xl:items-stretch">
              <SipButton className="!px-4 !py-1.5 !text-[0.88rem]" />
              <Link href="/mutual-funds" className="btn btn-line shrink-0 !px-4 !py-1.5 !text-[0.88rem]">{c.funds.button} <ArrowRight className="go size-4 text-gold" /></Link>
            </div>
          </div>
          {funds ? (<>
            <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_1.4fr] xl:gap-3">
              <Market {...funds.chart} />
              <div className="overflow-hidden rounded-xl border border-[#e4e3f0] bg-white">
                <table className="h-full w-full text-[0.95rem] font-bold text-navy xl:text-[0.91rem]">
                  <thead className="bg-[#dcdcec] text-[0.86rem] xl:text-[0.8rem]"><tr><th scope="col" className="px-3 py-3 text-left">Scheme (Example)</th><th scope="col" className="px-2 whitespace-nowrap">NAV (₹)</th><th scope="col" className="px-3 whitespace-nowrap">1Y Return</th></tr></thead>
                  <tbody>
                    {funds.rows.map((f) => (
                      <tr key={f.code} className="border-t border-[#ececf6] transition hover:bg-[#fdf8ea]"><td className="px-3 py-3"><Link href={`/mutual-funds/${f.code}`} className="block py-1 leading-tight hover:text-gold">{f.name}<span className="block text-[0.8rem] font-medium text-ink">{f.plan} · {f.option}</span></Link></td><td className="px-2 text-center tabular-nums">{f.nav.toFixed(2)}</td><td className={`px-3 text-center whitespace-nowrap tabular-nums ${f.year === null ? "" : f.year >= 0 ? "text-[#0a7a35]" : "text-[#b3261e]"}`}>{f.year === null ? "–" : <>{f.year >= 0 ? "▲" : "▼"} {percent(f.year, true)}</>}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <p className="mt-5 flex items-start justify-center gap-2 text-[0.84rem] font-medium xl:text-[0.79rem]"><Info className="mt-0.5 size-4 shrink-0 text-gold" /> <span>NAV of {longDate(funds.date)}, source: AMFI. These schemes are examples and not recommendations. Past performance does not guarantee future returns. {riskLine}</span></p>
          </>) : <p className="mt-6 rounded-xl border border-[#e4e3f0] bg-white p-6 text-[1rem] font-semibold">The NAV data is not available right now. Please try again in a few minutes, or see the <a href="https://www.amfiindia.com" target="_blank" rel="noopener noreferrer" className="underline">AMFI website</a>. {riskLine}</p>}
        </div>
      </Reveal>
      <ol className="grid gap-4 sm:grid-cols-2 xl:col-span-2 xl:mt-4 xl:grid-cols-4">
        {c.process.stages.map(({ title: t, text: d }, i) => <li key={t} className="card flex gap-4 p-5"><span aria-hidden="true" className="tile grid size-10 shrink-0 place-items-center rounded-xl font-serif text-[1.1rem] font-extrabold">{i + 1}</span><span><b className="block text-[1.05rem] leading-tight text-navy">{t}</b><span className="mt-1.5 block text-[0.95rem] leading-relaxed font-medium">{d}</span></span></li>)}
      </ol>
    </section>
    ),
    houses: logos.houses.length > 0 && (
      <section id="houses" className={`${wrap} pt-12 md:pt-14 xl:pt-[4.5rem] xl:pr-[3.2rem] xl:pl-[3.4rem]`}>
        <Reveal className="min-w-0"><LogoStrip list={logos.houses} label={c.houses.title} note={<>{c.houses.text} <Link href="/mutual-funds/amcs" className="font-bold text-navy underline decoration-gold decoration-2 underline-offset-4 hover:text-gold">{c.houses.button}</Link></>}><h2 className="h2 !text-[1.35rem] xl:!text-[1.5rem]"><Lines>{c.houses.title}</Lines></h2></LogoStrip></Reveal>
      </section>
    ),
    stocks: (
      <section id="stock-market" className={`${wrap} pt-16 md:pt-20 xl:pt-[6.5rem] xl:pr-[3.2rem] xl:pl-[3.4rem]`}>
      <Reveal className="min-w-0">
        <div className="panel p-5 md:p-8 xl:p-[2.4rem]">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><span className="pill">{c.stocks.pill}</span><h2 className="h2 mt-4"><Lines>{c.stocks.title}</Lines> {c.stocks.accent && <em className="text-gold">{c.stocks.accent}</em>}</h2><p className="mt-2 text-[1.05rem] font-medium">{c.stocks.text}</p></div>
            <Link href="/mutual-funds/market" className="btn btn-line">{c.stocks.button} <ArrowRight className="go size-4 text-gold" /></Link>
          </div>
          <div className="mt-6 overflow-hidden rounded-xl border border-[#e4e3f0] bg-white"><StockTape /></div>
          <div className="mt-4 overflow-hidden rounded-xl border border-[#e4e3f0] bg-white p-2 md:p-4"><StockChart /></div>
          <div className="mt-5"><StockNote /></div>
        </div>
      </Reveal>
    </section>
    ),
    sip: (
      <section id="start-sip" className={`${wrap} pt-16 md:pt-20 xl:pt-[6.5rem] xl:pr-[3.2rem] xl:pl-[3.4rem]`}>
      <Reveal className="min-w-0">
        <div className="relative isolate grid items-center gap-8 overflow-hidden rounded-[1.6rem] bg-linear-to-br from-navy to-navy-2 p-6 text-white shadow-lift md:grid-cols-[1fr_auto] md:p-10 xl:gap-16 xl:px-[4rem] xl:py-[3.4rem]">
          <span aria-hidden="true" className="absolute -top-24 -left-24 -z-10 size-72 rounded-full border-[2.4rem] border-gold-2/10" />
          <span aria-hidden="true" className="absolute -right-20 -bottom-28 -z-10 size-96 rounded-full bg-gold-2/20 blur-3xl" />
          <div>
            <span className="pill">{c.sip.pill}</span>
            <h2 className="h2 mt-5 !text-white xl:!text-[2.4rem]"><Lines>{c.sip.title}</Lines> {c.sip.accent && <em className="text-gold-2">{c.sip.accent}</em>}</h2>
            <p className="mt-3 max-w-[34rem] text-[1.05rem] leading-relaxed font-medium text-white/90">{c.sip.text}</p>
            <ol className="mt-7 grid gap-4 xl:grid-cols-3 xl:gap-6">
              {c.sip.steps.map(({ icon, title, text }, i) => (
                <li key={title} className="flex items-start gap-3.5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/10 text-sand"><Icon name={icon} className="size-5" /></span>
                  <span><span className="block text-[1.05rem] font-bold">{i + 1}. {title}</span><span className="block text-[0.95rem] leading-snug font-medium text-white/85">{text}</span></span>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
              <SipButton className="!min-h-12 !text-[1.06rem]" />
              <p className="text-[0.95rem] font-medium text-white/85">{c.sip.hint}</p>
            </div>
          </div>
          <figure className="mx-auto w-full max-w-[17.5rem] rounded-[1.4rem] bg-white p-4 text-center shadow-lift ring-4 ring-gold-2/60">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={sip.qr} alt="QR code that opens the GRINVEST page on AssetPlus to start a SIP" width={57} height={57} loading="lazy" className="h-auto w-full" />
            <figcaption className="pb-1 text-navy"><span className="block text-[1.15rem] font-extrabold">{c.sip.qrTitle}</span><span className="mt-0.5 block text-[0.88rem] font-medium text-ink">{c.sip.qrText}</span></figcaption>
          </figure>
          <p className="border-t border-white/15 pt-5 text-[0.88rem] font-medium text-white/80 md:col-span-2">Mutual fund investments are subject to market risks. Please read all scheme-related documents carefully.</p>
        </div>
      </Reveal>
    </section>
    ),
    works: (
      <section id="how-it-works" className={`${wrap} pt-16 md:pt-20 xl:pt-[6.5rem] xl:pr-[3.2rem] xl:pl-[3.4rem]`}>
        <Reveal className="panel p-5 md:p-8 xl:p-[2.6rem]">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-[46rem]"><span className="pill">{c.works.pill}</span><h2 className="h2 mt-4"><Lines>{c.works.title}</Lines> {c.works.accent && <em className="text-gold">{c.works.accent}</em>}</h2><p className="mt-2 text-[1.05rem] leading-relaxed font-medium">{c.works.text}</p></div>
            <Link href={bookHref} className="btn btn-gold"><CalendarDays className="size-4" /> {site.labels.book}</Link>
          </div>
          <ol className="mt-7 grid gap-4 md:grid-cols-2 xl:mt-9 xl:grid-cols-5">
            {c.works.steps.map(({ icon, title: t, text: d }, i) => (
              <li key={t} className="relative flex gap-4 rounded-2xl border border-[#e4e3f0] bg-white p-5 max-xl:md:last:odd:col-span-2 xl:flex-col">
                <span className="tile grid size-12 shrink-0 place-items-center rounded-2xl"><Icon name={icon} className="size-6" strokeWidth={1.9} /></span>
                <span aria-hidden="true" className="absolute top-4 right-5 font-serif text-[2.2rem] leading-none font-extrabold text-gold-2/35 italic">{i + 1}</span>
                <span className="max-xl:pr-8"><b className="block text-[1.08rem] leading-tight text-navy">{t}</b><span className="mt-1.5 block text-[0.95rem] leading-relaxed font-medium">{d}</span></span>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>
    ),
    calculators: (
      <section id="calculators" className={`${wrap} pt-16 md:pt-20 xl:pt-[6.5rem] xl:pr-[3.2rem] xl:pl-[3.4rem]`}>
      <div className="panel grid items-center gap-5 overflow-hidden !bg-linear-to-r from-[#e8e4fa] to-white p-4 xl:grid-cols-[32.6rem_1fr] xl:gap-0 xl:p-0">
        <Reveal dir="left" className="grid items-center gap-2 sm:grid-cols-[15rem_1fr] xl:grid-cols-[13.2rem_1fr] xl:pl-[0.4rem]">
          <Pic src={c.calculators.picture} width={1459} height={984} sizes="16rem" className="a-float mx-auto h-auto w-[14.4rem] xl:w-[13rem] drop-shadow-[0_1rem_1rem_rgb(43_41_105/.25)]" />
          <div>
            <h2 className="flex items-center gap-2 font-serif font-extrabold text-navy italic">
              <span className="bg-linear-to-b from-[#dda032] to-[#a96b08] bg-clip-text pr-1 text-[3.8rem] leading-[0.9] tracking-[-0.05em] text-transparent">{calculators.length}</span>
              <span className="text-[1.42rem] leading-[1.08] tracking-[-0.03em]"><Lines>{c.calculators.title}</Lines></span>
            </h2>
            <p className="mt-2 max-w-[16rem] text-[0.99rem] leading-relaxed font-medium xl:ml-[2.3rem]">{c.calculators.text}</p>
            <Link href="/calculators" className="btn btn-gold mt-5 xl:ml-[2.9rem]">{c.calculators.button} <ArrowRight className="go size-4" /></Link>
          </div>
        </Reveal>
        <Stagger gap={0.03} className="grid grid-cols-3 gap-2 rounded-[1.5rem] bg-white/70 sm:grid-cols-5 xl:grid-cols-10 xl:gap-x-[0.45rem] xl:gap-y-[0.9rem] xl:px-[0.8rem] xl:py-[1.5rem]">
          {mainCalculators.map(({ slug, name }) => { const I = calculatorIcons[slug]; return (
            <Item key={slug} className="max-sm:last:col-span-2">
              <Link href={`/calculators/${slug}`} className="card group flex h-full min-h-[4.6rem] flex-col items-center justify-center gap-2 rounded-xl px-0.5 text-center transition duration-300 hover:-translate-y-1 hover:border-gold-2 hover:shadow-lift xl:min-h-[7rem]">
                <I className="size-6 text-gold transition group-hover:scale-125" strokeWidth={1.9} />
                <span className="text-[0.86rem] leading-[1.1] font-bold text-navy xl:text-[0.77rem]">{name}</span>
              </Link>
            </Item>
          ); })}
        </Stagger>
      </div>
    </section>
    ),
    life: logos.life.length > 0 && (
      <section id="life" className={`${wrap} pt-12 md:pt-14 xl:pt-[4.5rem] xl:pr-[3.2rem] xl:pl-[3.4rem]`}>
        <Reveal className="min-w-0"><LogoStrip list={logos.life} label={c.life.title} note={c.life.text}><h2 className="h2 !text-[1.35rem] xl:!text-[1.5rem]"><Lines>{c.life.title}</Lines></h2></LogoStrip></Reveal>
      </section>
    ),
    corporate: (
      <section id="corporate" className={`${wrap} grid items-center gap-7 pt-16 md:pt-20 md:grid-cols-2 xl:grid-cols-[21.6rem_20.6rem_1fr] xl:gap-[1.6rem] xl:pt-[6.5rem] xl:pr-[3.2rem] xl:pl-[3.2rem]`}>
      <Reveal dir="left" className="drop-shadow-[0_.8rem_1rem_rgb(43_41_105/.2)]">
        <div className="group overflow-hidden [clip-path:url(#clip-corporate)]">
          <Pic src={c.corporate.photo} alt={c.corporate.alt} width={1100} height={563} sizes="(min-width:1280px) 26vw, 95vw"
            className="aspect-[246/150] w-full scale-[1.02] object-cover object-[22%_62%] transition duration-[1.5s] group-hover:scale-110 max-xl:aspect-[2/1]" />
        </div>
      </Reveal>
      <Reveal>
        <span className="pill">{c.corporate.pill}</span>
        <h2 className="h2 mt-4 xl:text-[1.6rem] xl:whitespace-nowrap"><Lines>{c.corporate.title}</Lines></h2>
        <p className="mt-3 text-[1.03rem] leading-relaxed font-medium">{c.corporate.text}</p>
        <Link href="/corporate-solutions" className="btn btn-gold mt-5">{c.corporate.button} <ArrowRight className="go size-4" /></Link>
      </Reveal>
      <div className="min-w-0 md:col-span-2 xl:col-span-1 xl:border-l-2 xl:border-navy/40 xl:pl-[0.8rem]">
        <Stagger className="panel grid grid-cols-2 gap-y-5 px-2 py-5 sm:grid-cols-5 xl:min-h-[13.5rem] xl:content-center xl:grid-cols-[1fr_1fr_1.35fr_1.2fr_1fr] xl:py-4">
          {c.corporate.items.map(({ icon, title }, i) => (
            <Item key={title} className={`group px-2 text-center ${i ? "sm:border-l sm:border-[#dcdcec]" : ""} max-sm:last:col-span-2`}>
              <Icon name={icon} className="mx-auto mb-4 size-9 text-gold transition duration-300 group-hover:-translate-y-1 group-hover:scale-110" strokeWidth={1.7} />
              <span className="block text-[0.97rem] leading-[1.35] font-bold text-balance text-navy">{title}</span>
            </Item>
          ))}
        </Stagger>
      </div>
    </section>
    ),
    assistant: (
      <section className={`${wrap} grid gap-5 pt-16 md:pt-20 xl:grid-cols-[45.2rem_1fr] xl:gap-[1.3rem] xl:pt-[6.5rem] xl:pr-[3.2rem] xl:pl-[3.4rem]`}>
      <Reveal dir="left" className="min-w-0">
        <div id="assistant" className="relative grid h-full items-center gap-4 overflow-hidden rounded-[1.6rem] border border-white bg-linear-to-r from-[#d9d3f8] via-[#ebe7fc] to-[#d6cffa] p-4 shadow-card sm:grid-cols-[10rem_1fr] md:grid-cols-[11rem_1fr_15rem] xl:min-h-[17rem] xl:grid-cols-[11.6rem_18rem_1fr] xl:py-2 xl:pr-[1.6rem] xl:pl-2">
          <div className="relative h-[12rem] sm:h-full sm:min-h-[9rem]">
            <Pic src={c.assistant.picture} alt="GRINVEST AI assistant robot waving" width={720} height={804} sizes="14rem" className="a-float absolute top-0 left-1/2 h-auto w-[10.5rem] max-w-none xl:top-1/2 xl:w-[12.6rem] xl:-mt-[7rem] -translate-x-1/2 sm:-top-1 [translate:-50%_0] ![--tw-translate-x:0]" />
          </div>
          <div>
            <h2 className="flex items-center gap-2 text-[1.35rem] font-extrabold tracking-[-0.01em] text-navy"><span><Lines>{c.assistant.title}</Lines></span> <span className="rounded-lg bg-linear-to-br from-[#7b5cf5] to-[#4f33d6] px-2 py-0.5 text-[0.92rem] text-white">AI</span></h2>
            <p className="mt-2 text-[0.97rem] leading-relaxed font-medium">{c.assistant.text}</p>
            <ul className="mt-4 grid gap-[0.7rem] text-[0.94rem] leading-tight font-bold text-navy">
              {c.assistant.points.map((t) => (
                <li key={t} className="flex items-center gap-2.5"><CircleCheck className="size-[1.1rem] shrink-0 fill-[#17b352] text-white" />{t}</li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2"><AskButton className="btn btn-navy !px-5">{c.assistant.button}</AskButton><Link href="/ai-assistant" className="font-bold text-navy underline decoration-gold decoration-2 underline-offset-4 hover:text-gold">{c.assistant.more}</Link></div>
          </div>
          <div className="sm:col-span-2 md:col-span-1"><ChatDemo bot={c.assistant.bot} user={c.assistant.user} /></div>
        </div>
      </Reveal>

      <Reveal dir="right" className="min-w-0">
        <div id="privacy" className="panel grid h-full items-center gap-3 overflow-hidden !bg-linear-to-r from-white via-[#f7f4fb] to-[#e4ddf2] p-4 sm:grid-cols-[1fr_11rem] xl:grid-cols-[1fr_8.8rem] xl:min-h-[17rem] xl:py-6 xl:pl-6">
          <div>
            <div className="flex gap-3">
              <ShieldCheck className="size-9 shrink-0 text-gold" strokeWidth={1.7} />
              <div>
                <h2 className="h2 text-[1.45rem] leading-[1.15] xl:text-[1.6rem]"><Lines>{c.privacy.title}</Lines></h2>
                <p className="mt-3 text-[0.97rem] leading-relaxed font-medium">{c.privacy.text} <Link href="/privacy-policy" className="font-bold text-navy underline underline-offset-2 hover:text-gold">Privacy Policy</Link></p>
              </div>
            </div>
            <ul className="mt-7 grid grid-cols-2 gap-y-5 text-center text-[0.92rem] xl:text-[0.82rem] font-bold text-navy sm:grid-cols-4">
              {c.privacy.items.map(({ icon, title: t }, i) => (
                <li key={t} className={i ? "sm:border-l sm:border-[#dcdcec]" : ""}><Icon name={icon} className="mx-auto mb-2 size-6 text-gold" strokeWidth={1.9} />{t}</li>
              ))}
            </ul>
          </div>
          <div className="relative mx-auto w-[10.4rem] xl:w-[8.8rem]">
            <span className="a-glow absolute inset-2 rounded-full bg-[#ffd98a] blur-2xl" />
            <Pic src={c.privacy.picture} width={640} height={755} sizes="12rem" className="a-float relative h-auto w-full" />
          </div>
        </div>
      </Reveal>
    </section>
    ),
    health: logos.health.length > 0 && (
      <section id="health" className={`${wrap} pt-12 md:pt-14 xl:pt-[4.5rem] xl:pr-[3.2rem] xl:pl-[3.4rem]`}>
        <Reveal className="min-w-0"><LogoStrip list={logos.health} label={c.health.title} note={c.health.text}><h2 className="h2 !text-[1.35rem] xl:!text-[1.5rem]"><Lines>{c.health.title}</Lines></h2></LogoStrip></Reveal>
      </section>
    ),
    guide: (
      <section className={`${wrap} pt-16 md:pt-20 xl:pt-[6.5rem] xl:pr-[3.2rem] xl:pl-[3.4rem]`}>
      <div className="grid items-center gap-8 md:grid-cols-[17rem_1fr] xl:grid-cols-[19rem_1fr_31rem] xl:gap-[3rem]">
        <Reveal dir="left">
          <div className="mx-auto max-w-[19rem] overflow-hidden rounded-[2rem] bg-linear-to-b from-[#fff3d8] to-[#f3c969] shadow-lift"><Pic src={c.guide.photo} alt={c.guide.accent} width={901} height={1310} quality={90} sizes="19rem" className="h-auto w-full px-3 pt-6" /></div>
        </Reveal>
        <Reveal>
          <span className="pill">{c.guide.pill}</span>
          <h2 className="h2 mt-4"><Lines>{c.guide.title}</Lines> {c.guide.accent && <em className="text-gold">{c.guide.accent}</em>}</h2>
          <p className="mt-1 font-bold text-navy">{c.guide.role}</p>
          <p className="mt-4 max-w-[36rem] text-[1.05rem] leading-[1.7] font-medium">{c.guide.text}</p>
          <dl className="mt-5 grid max-w-[36rem] gap-2.5 sm:grid-cols-2">
            {[[c.guide.years, `${site.experience}+ ${c.stats.unit}`], ...credentials.items.slice(1, 4).map((x) => [x.label, x.value])].map(([label, v]) => <div key={label} className="rounded-xl border border-[#e4e3f0] bg-white px-4 py-3"><dt className="text-[0.84rem] font-semibold">{label}</dt><dd className="mt-0.5 leading-snug font-extrabold text-navy">{v}</dd></div>)}
          </dl>
          <div className="mt-6 flex flex-wrap gap-3"><Link href="/about" className="btn btn-gold">{c.guide.button} <ArrowRight className="go size-4" /></Link><Link href={bookHref} className="btn btn-line">{site.labels.book}</Link></div>
        </Reveal>
        <Reveal dir="right" className="md:col-span-2 xl:col-span-1">
          <div className="panel p-6 xl:p-8">
            <h2 className="h2 !text-[1.6rem]"><Lines>{c.why.title}</Lines> {c.why.accent && <em className="text-gold">{c.why.accent}</em>}</h2>
            <ul className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
              {[{ icon: "award", title: c.why.expert, text: `${site.experience}+ ${c.why.expertText}` }, ...c.why.items].map(({ icon, title: t, text: d }) => <li key={t} className="flex gap-4"><span className="tile grid size-12 shrink-0 place-items-center rounded-2xl"><Icon name={icon} className="size-6" strokeWidth={1.9} /></span><span><b className="block text-[1.08rem] text-navy">{t}</b><span className="text-[0.98rem] font-medium">{d}</span></span></li>)}
            </ul>
          </div>
        </Reveal>
      </div>
      <Reveal className="mt-8 xl:mt-12">
        <p className="flex flex-col items-center justify-center gap-x-6 gap-y-1 rounded-[1.6rem] bg-linear-to-r from-navy to-navy-2 px-6 py-7 text-center text-white shadow-lift md:flex-row"><span className="font-serif text-[2.4rem] leading-none font-extrabold text-sand">{number(site.clients)}+</span><span className="text-[1.15rem] font-extrabold tracking-[0.08em] uppercase">{c.why.clients}</span><span className="text-[1.08rem] font-medium text-white/90">{c.why.strip}</span></p>
      </Reveal>
    </section>
    ),
    careers: (
      <section id="join-our-team" className={`${wrap} pt-16 md:pt-20 xl:pt-[6.5rem] xl:pr-[3.2rem] xl:pl-[3.4rem]`}>
      <Reveal className="min-w-0">
        <div className="relative isolate overflow-hidden rounded-[1.6rem] bg-linear-to-br from-navy to-navy-2 p-6 text-white shadow-lift md:p-10 xl:px-[4rem] xl:py-[3.6rem]">
          <span aria-hidden="true" className="absolute -top-28 -right-24 -z-10 size-80 rounded-full border-[2.4rem] border-gold-2/10" />
          <span aria-hidden="true" className="absolute -bottom-32 -left-20 -z-10 size-96 rounded-full bg-gold-2/15 blur-3xl" />
          <span className="pill">{c.careers.pill}</span>
          <div className="mt-5 grid items-end gap-4 lg:grid-cols-[1.35fr_1fr] xl:gap-14">
            <h2 className="h2 !text-white xl:!text-[2.4rem]"><Lines>{c.careers.title}</Lines> {c.careers.accent && <em className="block text-gold-2">{c.careers.accent}</em>}</h2>
            <p className="text-[1.05rem] leading-relaxed font-medium text-white/90">{c.careers.text}</p>
          </div>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {team.benefits.items.map(({ icon, title: t }) => <li key={t} className="flex items-center gap-3.5 rounded-2xl border border-white/12 bg-white/[.06] px-4 py-3.5"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-linear-to-b from-[#f3cf7d] to-[#c98d22] text-navy"><Icon name={icon} className="size-5" strokeWidth={2} /></span><span className="text-[0.98rem] leading-snug font-bold">{t}</span></li>)}
          </ul>
          <CareerButtons c={team.hero} link={site.joinHref} light className="mt-8" />
        </div>
      </Reveal>
    </section>
    ),
    reviews: (
      <section className={`${wrap} pt-16 md:pt-20 xl:pt-[6.5rem] xl:pr-[3.2rem] xl:pl-[3.4rem]`}>
      <Reveal className="min-w-0">
        <div id="testimonials" className="panel p-5 md:px-8 xl:px-[2.6rem] xl:py-9">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-3">
              <Quote className="size-8 shrink-0 rotate-180 fill-gold text-gold" />
              <div><h2 className="h2 text-[1.5rem] xl:text-[2rem]"><Lines>{c.reviews.title}</Lines></h2><p className="mt-1 text-[0.97rem] font-medium xl:text-[1.05rem]">{average ? <><b className="text-navy">{average.toFixed(1)} out of 5</b> from {genuine.length} client reviews on this website.</> : c.reviews.text}</p></div>
            </div>
            <div className="flex flex-wrap gap-2.5"><Popup label={c.reviews.button} title={c.reviews.button} text={c.reviews.popup}><ReviewForm /></Popup>{genuine.length > 0 && <Link href="/reviews" className="btn btn-line">All Reviews</Link>}</div>
          </div>
          {reviews.length ? <Testimonials reviews={reviews} /> : <p className="mt-6 rounded-xl bg-white p-6 text-[1.03rem] font-semibold">{c.reviews.empty}</p>}
        </div>
      </Reveal>
    </section>
    ),
    google: (google || site.gmap) && (
      <section id="google-reviews" className={`${wrap} pt-16 md:pt-20 xl:pt-[6.5rem] xl:pr-[3.2rem] xl:pl-[3.4rem]`}>
        <Reveal className="panel p-5 md:px-8 xl:px-[2.6rem] xl:py-9">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div><h2 className="h2"><Lines>{c.google.title}</Lines> {c.google.accent && <em className="text-gold">{c.google.accent}</em>}</h2>{google ? <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1"><b className="font-serif text-[2rem] leading-none text-navy">{google.rating.toFixed(1)}</b><Stars rating={Math.round(google.rating)} /><span className="font-semibold">{number(google.count)} {google.count === 1 ? "review" : "reviews"} on Google</span></div> : <p className="mt-2 text-[1.05rem] font-medium">{c.google.text}</p>}</div>
            <a href={google?.href || site.gmap} target="_blank" rel="noopener noreferrer" className="btn btn-line">{c.google.button} <ExternalLink className="size-3.5 text-gold" /><span className="sr-only">(opens in a new tab)</span></a>
          </div>
          {google?.reviews.length > 0 && <ul className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{google.reviews.map((r) => (
            <li key={r.id} className="card flex flex-col p-6">
              <div className="flex items-center gap-3">{r.photo ? <Image src={r.photo} alt="" width={44} height={44} className="size-11 rounded-full" /> : <span aria-hidden="true" className="tile grid size-11 place-items-center rounded-full font-extrabold">{[...r.name][0]?.toUpperCase()}</span>}<span className="min-w-0">{r.href ? <a href={r.href} target="_blank" rel="noopener noreferrer" className="block font-bold break-words text-navy hover:text-gold">{r.name}</a> : <b className="block break-words text-navy">{r.name}</b>}<span className="text-[0.88rem] font-medium">{r.when}</span></span></div>
              <div className="mt-3"><Stars rating={r.rating} /></div>
              {r.text && <p className="mt-3 line-clamp-6 leading-relaxed font-medium break-words whitespace-pre-line">{r.text}</p>}
            </li>))}</ul>}
          {google && <p className="mt-5 text-[0.86rem] font-medium">{c.google.note}</p>}
        </Reveal>
      </section>
    ),
    stories: (stories.length > 0 || told.length > 0) && (
      <section id="success-stories" className={`${wrap} pt-16 md:pt-20 xl:pt-[6.5rem] xl:pr-[3.2rem] xl:pl-[3.4rem]`}>
        <Reveal>
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><h2 className="h2"><Lines>{c.stories.title}</Lines> {c.stories.accent && <em className="text-gold">{c.stories.accent}</em>}</h2><p className="mt-2 text-[1.05rem] font-medium">{c.stories.text}</p></div><Link href="/reviews" className="btn btn-line">{c.stories.button} <ArrowRight className="go size-3.5 text-gold" /></Link></div>
          {stories.length > 0 && <ul className={`grid gap-5 ${stories.length > 1 ? "lg:grid-cols-2" : ""} ${told.length ? "mb-6" : ""}`}>{stories.map((r) => (
            <li key={r.id}><figure className="card flex h-full flex-col border-l-4 !border-l-gold-2 p-6 xl:p-8">{r.topic && <span className="self-start rounded-full bg-[#fdf0cf] px-3 py-1 text-[0.85rem] font-bold text-navy">{r.topic}</span>}<blockquote className="mt-4 mb-5 line-clamp-[9] text-[1.05rem] leading-relaxed font-medium break-words whitespace-pre-line">{r.story}</blockquote><figcaption className="mt-auto flex items-center gap-4 border-t border-[#ececf6] pt-5"><Face name={r.name} img={r.photo && `/api/media/${r.photo}`} /><span className="min-w-0"><b className="block text-[1.1rem] break-words text-navy">{r.name}</b>{r.role && <span className="block text-[0.95rem] font-semibold break-words">{r.role}</span>}</span></figcaption></figure></li>))}</ul>}
          {told.length > 0 && <VideoGallery videos={told} />}
        </Reveal>
      </section>
    ),
    videos: clips.length > 0 && (
      <section id="videos" className={`${wrap} pt-16 md:pt-20 xl:pt-[6.5rem] xl:pr-[3.2rem] xl:pl-[3.4rem]`}>
        <Reveal>
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><h2 className="h2"><Lines>{c.videos.title}</Lines> {c.videos.accent && <em className="text-gold">{c.videos.accent}</em>}</h2><p className="mt-2 text-[1.05rem] font-medium">{c.videos.text}</p></div><Link href="/videos" className="btn btn-line">{c.videos.button} <ArrowRight className="go size-3.5 text-gold" /></Link></div>
          <VideoGallery videos={clips} />
        </Reveal>
      </section>
    ),
    updates: mailReady() && (
      <section id="updates" className={`${wrap} pt-16 md:pt-20 xl:pt-[6.5rem] xl:pr-[3.2rem] xl:pl-[3.4rem]`}>
        <Reveal className="panel grid overflow-hidden lg:grid-cols-[2fr_3fr]">
          <div className="relative isolate overflow-hidden bg-linear-to-br from-navy to-navy-2 p-6 text-white md:p-8 xl:p-[2.8rem]"><span aria-hidden="true" className="absolute -right-16 -bottom-16 -z-10 size-64 rounded-full border-[2.2rem] border-gold-2/15" /><h2 className="h2 !text-white"><Lines>{c.updates.title}</Lines> {c.updates.accent && <em className="text-gold-2">{c.updates.accent}</em>}</h2><p className="mt-4 text-[1.05rem] leading-relaxed font-medium text-white/90">{c.updates.text}</p><p className="mt-4 font-medium text-white/85">{c.updates.note}</p><Pic src={c.updates.picture} width={520} height={520} sizes="16rem" className="mx-auto mt-8 h-auto w-56 max-lg:hidden" /></div>
          <div className="p-5 md:p-8 xl:p-[2.8rem]"><Subscribe /></div>
        </Reveal>
      </section>
    ),
    news: news.length > 0 && (
      <section id="financial-news" className={`${wrap} pt-16 md:pt-20 xl:pt-[6.5rem] xl:pr-[3.2rem] xl:pl-[3.4rem]`}>
        <Reveal className="panel p-5 md:px-8 xl:px-[2.6rem] xl:py-9">
          <span className="pill">{c.news.pill}</span>
          <h2 className="h2 mt-4"><Lines>{c.news.title}</Lines> {c.news.accent && <em className="text-gold">{c.news.accent}</em>}</h2>
          <p className="mt-2 text-[1.05rem] font-medium">{c.news.text}</p>
          <ul className="mt-6 grid gap-4 md:grid-cols-2 xl:mt-8 xl:grid-cols-3">{news.map((n) => { const out = n.href.startsWith("https:"), look = "card group flex h-full flex-col p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lift", inside = <><span className="flex flex-wrap items-center justify-between gap-2 text-[0.86rem] font-semibold"><span className="rounded-full bg-[#f0eefb] px-3 py-1 font-bold text-navy">{n.kind}</span>{longDate(n.at)}</span><span className="mt-3 mb-4 line-clamp-4 text-[1.05rem] leading-snug font-bold break-words text-navy group-hover:text-gold">{n.title}</span><span className="mt-auto flex items-center gap-1.5 text-[0.92rem] font-bold text-navy">{out ? <>Read on sebi.gov.in <ExternalLink className="size-3.5 text-gold" /><span className="sr-only">(opens in a new tab)</span></> : <>Read <ArrowRight className="size-4 text-gold" /></>}</span></>; return <li key={n.href} className="max-md:nth-[n+5]:hidden">{out ? <a href={n.href} target="_blank" rel="noopener noreferrer" className={look}>{inside}</a> : <Link href={n.href} className={look}>{inside}</Link>}</li>; })}</ul>
          <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#e4e3f0] pt-5 text-[0.93rem] font-semibold">{c.news.more} {officialSites.map(([t, href]) => <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-8 items-center gap-1.5 font-bold text-navy underline decoration-gold decoration-2 underline-offset-4 hover:text-gold">{t}<span className="sr-only"> (opens in a new tab)</span></a>)}</p>
        </Reveal>
      </section>
    ),
    blog: (
      <section className={`${wrap} pt-16 md:pt-20 xl:pt-[6.5rem] xl:pr-[3.2rem] xl:pl-[3.4rem]`}>
      <Reveal className="min-w-0">
        <div id="blog" className="panel p-5 md:px-8 xl:px-[2.6rem] xl:py-9">
          <div className="flex flex-wrap items-center justify-between gap-3 xl:flex-nowrap">
            <div className="flex gap-3">
              <BookOpen className="size-8 shrink-0 text-gold" />
              <div><h2 className="h2 text-[1.5rem] xl:text-[2rem]"><Lines>{c.blog.title}</Lines></h2><p className="mt-1 text-[0.97rem] xl:text-[1.05rem] font-medium text-balance">{c.blog.text}</p></div>
            </div>
            <Link href="/blog" className="btn btn-line">{c.blog.button} <ArrowRight className="go size-3.5 text-gold" /></Link>
          </div>
          <Stagger className="mt-6 grid gap-4 sm:grid-cols-3 xl:mt-8 xl:gap-6">
            {posts.map((p) => (
              <Item key={p.id}>
                <Link href={`/blog/${p.slug}`} className="card group flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1.5 hover:shadow-lift">
                  <span className="block overflow-hidden"><Pic src={p.image || "/images/family.webp"} width={800} height={409} sizes="(min-width:1280px) 30vw, (min-width:640px) 32vw, 95vw" className="aspect-[2/1] w-full object-cover transition duration-700 group-hover:scale-110" /></span>
                  <span className="flex flex-1 flex-col px-4 py-5 xl:px-6">
                    <span className="block text-[1.04rem] leading-[1.3] font-bold text-balance xl:text-[1.25rem] text-navy">{p.title}</span>
                    <span className="mt-auto flex items-center justify-between pt-4 text-[0.93rem] font-medium">
                      <span className="flex items-center gap-1.5"><CalendarDays className="size-3.5" />{longDate(p.published)}</span>
                      <span className="grid size-6 place-items-center rounded-full bg-gold text-white transition group-hover:translate-x-1"><ArrowRight className="size-3.5" /></span>
                    </span>
                  </span>
                </Link>
              </Item>
            ))}
          </Stagger>
        </div>
      </Reveal>
    </section>
    ),
    faq: faqs.length > 0 && (
      <section id="faq" className={`${wrap} grid gap-7 pt-16 md:pt-20 lg:grid-cols-[2fr_3fr] xl:gap-14 xl:pt-[6.5rem] xl:pr-[3.2rem] xl:pl-[5rem]`}>
        <Reveal dir="left">
          <span className="pill">{c.faq.pill}</span>
          <h2 className="h2 mt-4"><Lines>{c.faq.title}</Lines> {c.faq.accent && <em className="text-gold">{c.faq.accent}</em>}</h2>
          <p className="mt-3 max-w-[28rem] text-[1.05rem] leading-relaxed font-medium">{c.faq.text}</p>
          <Link href="/faq" className="btn btn-line mt-6">{c.faq.button} <ArrowRight className="go size-4 text-gold" /></Link>
        </Reveal>
        <Reveal><Faqs items={[...faqs.slice(0, 5), ...c.faq.more.map((x) => [x.q, x.a])]} /></Reveal>
      </section>
    ),
    office: site.address && (
      <section id="office" className={`${wrap} pt-16 md:pt-20 xl:pt-[6.5rem] xl:pr-[3.2rem] xl:pl-[3.4rem]`}>
        <Reveal className="panel grid overflow-hidden lg:grid-cols-[2fr_3fr]">
          <div className="p-6 md:p-8 xl:p-[2.8rem]">
            <span className="pill">{c.office.pill}</span>
            <h2 className="h2 mt-4"><Lines>{c.office.title}</Lines> {c.office.accent && <em className="text-gold">{c.office.accent}</em>}</h2>
            <p className="mt-3 text-[1.05rem] leading-relaxed font-medium">{c.office.text}</p>
            <address className="mt-5 flex items-start gap-3.5 text-[1.05rem] font-bold whitespace-pre-line text-navy not-italic"><span className="tile grid size-11 shrink-0 place-items-center rounded-xl"><MapPin className="size-5" /></span>{site.address}</address>
            <div className="mt-6 flex flex-wrap gap-3"><a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(site.address)}`} target="_blank" rel="noopener noreferrer" className="btn btn-gold"><MapPin className="size-4" /> {c.office.button}<span className="sr-only"> (opens in a new tab)</span></a><a href={site.callHref} className="btn btn-line"><Phone className="size-4" /> {site.labels.call}</a></div>
          </div>
          <OfficeMap address={site.address} label={c.office.map} />
        </Reveal>
      </section>
    ),
    contact: (
      <section className={`${wrap} pt-16 md:pt-20 xl:pt-[6.5rem] xl:pr-[3.2rem] xl:pl-[3.4rem]`}>
      <Reveal className="min-w-0">
        <div id="contact" className="panel scroll-mt-8 grid overflow-hidden lg:grid-cols-[2fr_3fr]">
          <div className="relative isolate flex flex-col overflow-hidden bg-linear-to-br from-navy to-navy-2 p-6 text-white md:p-8 xl:p-[2.8rem]">
            <span aria-hidden="true" className="absolute -right-16 -bottom-16 -z-10 size-64 rounded-full border-[2.2rem] border-gold-2/15" />
            <span className="pill self-start">{c.contact.pill}</span>
            <h2 className="h2 mt-5 !text-white"><Lines>{c.contact.title}</Lines> {c.contact.accent && <em className="text-gold-2">{c.contact.accent}</em>}</h2>
            <p className="mt-4 max-w-[26rem] text-[1.05rem] leading-relaxed font-medium text-white/90">{c.contact.text}</p>
            <ul className="mt-8 space-y-4 text-[1.05rem] font-bold">
              <li><a href={site.mailHref} className="group inline-flex items-center gap-3.5 break-all hover:text-sand"><span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/10 text-sand"><Mail className="size-5" /></span>{site.email}</a></li>
              {site.phones.map(([n, href]) => <li key={n}><a href={href} className="inline-flex items-center gap-3.5 hover:text-sand"><span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/10 text-sand"><Phone className="size-5" /></span>{n}</a></li>)}
              {site.whatsapps.map(([n, href]) => <li key={n}><a href={href} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp: ${n}`} className="inline-flex items-center gap-3.5 hover:text-sand"><span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/10 text-sand"><BrandIcon name="whatsapp" className="size-5" /></span>{site.whatsapps.length > 1 ? n : "WhatsApp"}</a></li>)}
            </ul>
            <p className="mt-10 flex items-start gap-3 text-[0.95rem] leading-relaxed font-medium text-white/85 lg:mt-auto lg:pt-10"><LockKeyhole className="mt-0.5 size-5 shrink-0 text-sand" /> {c.contact.note}</p>
          </div>
          <div className="p-5 md:p-8 xl:p-[2.8rem]"><ContactForm /></div>
        </div>
      </Reveal>
    </section>
    ),
    cta: (
      <section className="relative isolate mt-16 overflow-hidden md:mt-20 xl:mt-[6.5rem] xl:h-[23rem]">
      <Waves id="w-cta" flip className="right-0 bottom-0 h-[9rem] w-[12rem] max-xl:hidden" />
      <div className="relative -z-10 h-56 overflow-hidden sm:h-72 xl:absolute xl:inset-y-0 xl:left-0 xl:h-full xl:w-[47%] xl:[mask-image:linear-gradient(90deg,#000_72%,transparent)]">
        <Parallax by={6} className="absolute -inset-y-1.5 inset-x-0">
          <Pic src={c.cta.photo} width={2000} height={667} sizes="(min-width:1280px) 60vw, 100vw" className="h-full w-full object-cover object-[62%_30%]" />
        </Parallax>
      </div>
      <div className="mx-auto grid max-w-[90rem] items-center gap-6 px-4 py-8 text-center sm:px-8 md:grid-cols-[1fr_auto] md:text-left xl:h-full xl:grid-cols-[25rem_1fr] xl:gap-0 xl:py-0 xl:pr-[5rem] xl:pl-[42rem]">
        <Reveal>
          <h2 className="font-serif text-[2.1rem] leading-[1.1] font-extrabold tracking-[-0.02em] text-navy italic xl:text-[2.35rem]"><Lines>{c.cta.title}</Lines> {c.cta.accent && <><br /><span className="text-[1.15em] text-gold">{c.cta.accent}</span></>}</h2>
          <p className="mt-4 text-[1.08rem] leading-relaxed font-medium xl:max-w-[22rem] xl:text-[1.05rem]">{c.cta.text}</p>
        </Reveal>
        <Reveal dir="right" className="flex flex-col items-stretch gap-4 xl:border-l xl:border-gold xl:py-8 xl:pl-[2.2rem]">
          <Link href={bookHref} className="btn btn-gold !min-h-12 !text-[1.06rem]"><CalendarDays className="size-5" /> {site.labels.book} <ArrowRight className="go size-4" /></Link>
          <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-navy !min-h-12 !text-[1.06rem]"><BrandIcon name="whatsapp" className="size-5" /> {site.labels.whatsapp}</a>
          <a href={site.callHref} className="btn btn-line !min-h-12 !border-navy/40 !text-[1.06rem]"><Phone className="size-4" /> {site.labels.call}</a>
          <a href={site.mailHref} className="btn btn-line !min-h-12 !border-navy/40 !text-[1.06rem]"><Mail className="size-4" /> {c.cta.email}</a>
        </Reveal>
      </div>
    </section>
    ),
  };
  return (
    <>
      <JsonLd data={{ "@type": "WebSite", name: "GRINVEST", alternateName: brand.name, url: `${brand.url}/`, inLanguage: "en-IN", publisher: { "@id": company } }} />
      <JsonLd data={{ "@type": site.address ? "FinancialService" : "Organization", "@id": company, name: brand.name, alternateName: "GRINVEST", founder: { "@type": "Person", name: "Gaurav Thakur", url: `${brand.url}/about` }, knowsAbout: ["Mutual funds", "SIP", "Life insurance", "Health insurance", "Retirement planning"], url: brand.url, logo: `${brand.url}/images/app-512.png`, image: `${brand.url}${shareImage}`, email: site.email, ...(site.phone && { telephone: site.phone }), areaServed: "India", ...(site.address && { address: { "@type": "PostalAddress", streetAddress: site.address, addressCountry: "IN" } }), sameAs: Object.values(site.social).filter(Boolean) }} />
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <clipPath id="clip-about" clipPathUnits="objectBoundingBox"><path d="M.16.015C.175.004.19 0 .21 0H.82C.93.005.985.1.99.28L1 .85C1 .95.97 1 .93 1H.1C.03.99-.01.9.012.78L.115.12C.125.06.14.03.16.015Z" /></clipPath>
        <clipPath id="clip-corporate" clipPathUnits="objectBoundingBox"><path d="M.19 0H.9C.975 0 1.002.1.982.24L.875.86C.855.96.82 1 .77 1H.1C.02 1-.018.86.01.7L.12.14C.135.05.155 0 .19 0Z" /></clipPath>
      </svg>
      <ScrollBar />
      <main id="main" className="overflow-x-clip">
        <Hero c={c.hero} stats={{ ...c.stats, count: calculators.length }} />

        {c.layout.order.filter((x) => x.on).map((x) => <Fragment key={x.id}>{parts[x.id]}</Fragment>)}
      </main>
    </>
  );
}
