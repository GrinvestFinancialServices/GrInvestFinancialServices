import Link from "next/link";
import { ArrowRight, CalendarDays, ChevronDown, ChevronRight, Phone } from "lucide-react";
import Art, { Ribbon } from "./Art";
import BrandIcon from "./BrandIcons";
import { Lines } from "./Pic";
import Waves from "./Waves";
import EnquiryForm from "./ContactForm";
import { Reveal } from "./Motion";
import { getContent, getSite } from "@/lib/server/settings";
import { bookHref, site as brand } from "@/lib/site";
import { waFor, waLink } from "@/lib/whatsapp";

// Building blocks for the inner pages.
export const wrap = "mx-auto w-full max-w-[90rem] px-4 sm:px-8 xl:px-[5rem]";
export const gap = "pt-14 md:pt-18 xl:pt-[5.5rem]";

/** Structured data for search engines. "<" is escaped so the text can never close the script tag. */
export function JsonLd({ data }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }} />;
}

const tones = {
  light: "bg-linear-to-br from-[#fff7e6] via-[#faf8ff] to-[#e6e1fa]",
  navy: "bg-[radial-gradient(60rem_34rem_at_82%_20%,#2b3a94_0%,transparent_62%),linear-gradient(120deg,#0a1034,#0d1440_45%,#1b2766)] text-white",
  midnight: "bg-[#000730] text-white",
  cream: "bg-[radial-gradient(46rem_30rem_at_88%_10%,#fbe3a8_0%,transparent_65%),linear-gradient(120deg,#fffdf8,#fff4dc)]",
  lavender: "bg-[radial-gradient(50rem_30rem_at_50%_-10%,#ffffff_0%,transparent_70%),linear-gradient(135deg,#eeebfd,#d9d2fa)]",
  gold: "bg-[radial-gradient(44rem_30rem_at_12%_0%,#fffaf0_0%,transparent_70%),linear-gradient(125deg,#fdf0cf,#f6d68b)]",
};

/**
 * Top of a page. Each page picks its own look:
 * `tone` is the background, `art` a 3D picture, `aside` any panel on the right, `flip` puts the text on the right,
 * `center` centres the text, `card` puts the text on a card, `backdrop` fills the space behind, `below` is a full-width row under the text
 * and `overlap` leaves room for the next section to move up over the hero.
 */
export function PageHero({ kicker, title, accent, text, trail = [], children, aside, art, narrow, tone = "light", center, flip, card, backdrop, below, overlap, cols }) {
  const crumbs = [["Home", "/"], ...trail], dark = tone === "navy" || tone === "midnight", both = aside && art;
  const grid = cols || (both ? (flip ? "md:grid-cols-[1.25fr_1fr] xl:grid-cols-[1.15fr_.95fr_1.55fr] xl:gap-7" : "md:grid-cols-[1.25fr_1fr] xl:grid-cols-[1.55fr_.95fr_1.15fr] xl:gap-7") : aside ? "md:grid-cols-[1.35fr_1fr] xl:gap-16" : art ? (flip ? "md:grid-cols-[1fr_1.5fr] xl:gap-14" : "md:grid-cols-[1.5fr_1fr] xl:gap-14") : "");
  return (
    <section className={`relative isolate overflow-hidden border-b ${dark ? "border-navy" : "border-white"} ${tones[tone]}`}>
      {backdrop}
      {tone === "light" && <Waves id="w-page" className="top-0 left-0 h-full w-[7rem] max-xl:hidden" />}
      {!backdrop && <span aria-hidden="true" className={`absolute -top-28 -z-10 size-[26rem] rounded-full border-[3rem] ${flip ? "-left-24" : "-right-24"} ${dark ? "border-white/[.035]" : "border-gold-2/10"}`} />}
      {!backdrop && <Ribbon flip={flip} className={`bottom-0 h-28 w-[60%] max-md:hidden ${flip ? "left-0" : "right-0"} ${dark ? "opacity-25" : "opacity-70"}`} />}
      <div className={`${wrap} grid items-center gap-8 pt-10 md:pt-14 xl:pt-[4rem] ${overlap ? "pb-28 md:pb-32 xl:pb-[9rem]" : "pb-10 md:pb-14 xl:pb-[4rem]"} ${grid}`}>
        <Reveal className={`min-w-0 ${both ? "max-xl:md:col-span-2" : ""} ${flip ? "md:order-last" : ""} ${center ? "mx-auto w-full max-w-[58rem] text-center" : ""} ${card ? "rounded-[1.8rem] border border-white/70 bg-[#fffaf0]/95 p-6 shadow-lift sm:p-8 xl:p-10" : ""}`}>
          <nav aria-label="Breadcrumb"><ol className={`flex flex-wrap items-center gap-1.5 text-[0.9rem] font-semibold ${center ? "justify-center" : ""}`}>
            {crumbs.map(([l, h]) => <li key={l} className="flex items-center gap-1.5"><Link href={h} className={`py-1 ${dark ? "text-white/85 hover:text-sand" : "hover:text-gold"}`}>{l}</Link><ChevronRight className={`size-3.5 ${dark ? "text-gold-2" : "text-gold"}`} /></li>)}
            <li aria-current="page" className={dark ? "text-white" : "text-navy"}>{kicker}</li>
          </ol></nav>
          <h1 className={`mt-4 font-serif text-[2.2rem] leading-[1.08] font-extrabold tracking-[-0.025em] text-balance sm:text-[2.8rem] ${dark ? "text-white" : "text-navy"} ${narrow || both || card ? "xl:text-[2.85rem]" : "xl:text-[3.3rem]"}`}><Lines>{title}</Lines> {accent && <em className={dark ? "text-[#f0b844]" : tone === "gold" ? "text-[#8a5606]" : "text-gold"}>{accent}</em>}</h1>
          {text && <p className={`mt-4 max-w-[42rem] text-[1.1rem] leading-[1.65] font-medium ${dark ? "text-white/90" : ""} ${center ? "mx-auto" : ""}`}>{text}</p>}
          {children && <div className={`mt-7 flex flex-wrap gap-3 ${center ? "justify-center" : ""}`}>{children}</div>}
        </Reveal>
        {art && <Reveal dir="zoom" className={`relative min-w-0 ${both ? (flip ? "xl:-ml-10" : "xl:-mx-10") : ""}`}><span aria-hidden="true" className={`absolute inset-[12%] -z-10 rounded-full blur-3xl ${dark ? "bg-gold-2/35" : "bg-[#ffd98a]/45"}`} /><Art name={art} preload sizes="(min-width:1280px) 34rem, 18rem" className={`mx-auto w-[14rem] drop-shadow-[0_1.4rem_1.2rem_rgb(20_20_70/.28)] ${both ? "xl:w-full" : "sm:w-[17rem] xl:w-[24rem]"}`} /></Reveal>}
        {aside && <Reveal dir={flip ? "left" : "right"} className={`min-w-0 ${flip && both ? "xl:order-first" : ""}`}>{aside}</Reveal>}
        {below && <Reveal className="col-span-full min-w-0">{below}</Reveal>}
      </div>
      <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: crumbs.map(([name, h], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${brand.url}${h}` })) }} />
    </section>
  );
}

export function Heading({ pill, title, accent, text, center }) {
  return (
    <Reveal className={center ? "mx-auto max-w-[44rem] text-center" : "max-w-[46rem]"}>
      {pill && <span className="pill">{pill}</span>}
      <h2 className="h2 mt-4 text-balance"><Lines>{title}</Lines> {accent && <em className="text-gold">{accent}</em>}</h2>
      {text && <p className="mt-3 text-[1.05rem] leading-relaxed font-medium">{text}</p>}
    </Reveal>
  );
}

export function Faqs({ items, schema }) {
  return (
    <div className="grid gap-3">
      {items.map(([q, a]) => (
        <details key={q} className="group card open:shadow-lift">
          <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 text-[1.08rem] font-bold text-navy md:px-6"><h3>{q}</h3><ChevronDown className="size-5 shrink-0 text-gold transition duration-300 group-open:rotate-180" /></summary>
          <p className="px-5 pb-5 text-[1.03rem] leading-relaxed font-medium whitespace-pre-line md:px-6">{a}</p>
        </details>
      ))}
      {schema && <JsonLd data={{ "@type": "FAQPage", mainEntity: items.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) }} />}
    </div>
  );
}

/** `about` is the address of a service: the WhatsApp message then names it. */
export async function ContactButtons({ book = true, light, join, about }) {
  const site = await getSite();
  const line = light ? "btn !border !border-white/40 !bg-white/10 !text-white hover:!bg-white/20" : "btn btn-line";
  return (<>
    {book && <Link href={bookHref} className="btn btn-gold"><CalendarDays className="size-4" /> {site.labels.book}</Link>}
    <a href={join ? site.joinHref : waFor[about] ? waLink(site, waFor[about]) : site.whatsappHref} target="_blank" rel="noopener noreferrer" className={line}><BrandIcon name="whatsapp" className={`size-[1.1rem] ${light ? "" : "text-[#168a3a]"}`} /> {site.labels.whatsapp}</a>
    <a href={site.callHref} className={line}><Phone className="size-4" /> {site.labels.call}</a>
  </>);
}

/** Questions next to a heading and a 3D picture. */
export function FaqSection({ items, title = "Questions people", accent = "often ask" }) {
  return (
    <section className={`${wrap} ${gap} relative isolate grid items-center gap-8 lg:grid-cols-[1fr_1.7fr] xl:gap-14`}>
      <Ribbon flip className="top-0 left-0 h-36 w-[55%] opacity-60 max-md:hidden" />
      <div><Heading pill="FAQ" title={title} accent={accent} /><Art name="question" sizes="20rem" className="mt-5 w-[17rem] max-lg:hidden xl:ml-4 xl:w-[20rem]" /></div>
      <Reveal><Faqs items={items} schema /></Reveal>
    </section>
  );
}

/** Enquiry form (`on` can hide it) with call and WhatsApp buttons, used on every service page. */
export async function EnquirySection({ on = true, service, kind, about, title = "Talk to", accent = "our team", text = "Share a few details, and the GRINVEST team will contact you." }) {
  const { enquiry } = await getContent("shared");
  if (!on) return null;
  return (
    <section id="enquiry" className={`${wrap} ${gap} scroll-mt-10`}>
      <div className="panel grid overflow-hidden lg:grid-cols-[2fr_3fr]">
        <div className="relative isolate flex flex-col overflow-hidden bg-linear-to-br from-navy to-navy-2 p-6 text-white md:p-8 xl:p-[2.8rem]">
          <span aria-hidden="true" className="absolute -right-16 -bottom-16 -z-10 size-64 rounded-full border-[2.2rem] border-gold-2/15" />
          <h2 className="h2 !text-white"><Lines>{title}</Lines> {accent && <em className="text-gold-2">{accent}</em>}</h2>
          <p className="mt-4 text-[1.05rem] leading-relaxed font-medium text-white/90">{text}</p>
          <div className="mt-7 flex flex-wrap gap-3"><ContactButtons book={false} light join={kind === "career"} about={about} /></div>
          <Art name={enquiry.picture} float={false} sizes="20rem" className="mt-8 ml-auto w-[13rem] max-lg:hidden xl:-mr-4 xl:w-[17rem]" />
          <p className="mt-8 text-[0.95rem] leading-relaxed font-medium text-white/85 lg:mt-auto lg:pt-6">{enquiry.note}</p>
        </div>
        <div className="p-5 md:p-8 xl:p-[2.8rem]"><EnquiryForm key={service} service={service} kind={kind} /></div>
      </div>
    </section>
  );
}

export function More({ href, children }) {
  return <Link href={href} className="btn btn-line">{children} <ArrowRight className="go size-4 text-gold" /></Link>;
}
export function Note({ children }) {
  return <p className="rounded-2xl border border-[#f0dcae] bg-[#fffaf0] px-5 py-4 text-[0.95rem] leading-relaxed font-medium">{children}</p>;
}
