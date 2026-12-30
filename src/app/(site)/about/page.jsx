import Link from "next/link";
import { ArrowRight, CircleCheck, Globe, HeartHandshake, Mail, Phone, Quote } from "lucide-react";
import Art from "@/components/Art";
import { FamilyBackdrop } from "@/components/HeroArt";
import { icons } from "@/components/icons";
import { Item, Reveal, Stagger } from "@/components/Motion";
import { ContactButtons, EnquirySection, Heading, JsonLd, More, Note, PageHero, gap, wrap } from "@/components/Page";
import Pic, { Lines } from "@/components/Pic";
import { PdfButton } from "@/components/ReportBar";
import { companyProfile } from "@/lib/server/company";
import { getContent, getSite, metaFor } from "@/lib/server/settings";
import { site as brand } from "@/lib/site";

export const generateMetadata = () => metaFor("about");

// The page that each area of expertise links to, in the order of the areas.
const areaLinks = ["/mutual-funds-sip", "/services", "/corporate-solutions", "/join-our-team"];
const dark = "relative isolate overflow-hidden rounded-[1.6rem] bg-linear-to-br from-navy to-navy-2 text-white shadow-lift";

function Icon({ name, ...rest }) { const I = icons[name]; return <I {...rest} />; }
const Mark = ({ name }) => <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-navy to-navy-2 text-gold-2"><Icon name={name} className="size-6" strokeWidth={1.9} /></span>;
const Paragraphs = ({ text, className = "" }) => <div className={`space-y-4 leading-[1.75] font-medium ${className}`}>{text.map((t) => <p key={t}>{t}</p>)}</div>;

export default async function AboutPage() {
  const [c, site, company] = await Promise.all([getContent("about"), getSite(), companyProfile()]), url = new URL(brand.url);
  const contact = [site.phone && [Phone, "Mobile", site.phone, site.callHref], [Mail, "Email", site.email, site.mailHref], [Globe, "Website", url.host, brand.url]].filter(Boolean);
  return (
    <main id="main">
      <PageHero {...c.hero} tone="cream" card cols="md:grid-cols-[1.15fr_1fr] xl:grid-cols-[1fr_1.15fr]" backdrop={<FamilyBackdrop src={c.hero.photo} alt={c.hero.alt} />}>
        <ContactButtons />
      </PageHero>

      {c.profile.on && <section id="gaurav-thakur" className={`${wrap} ${gap} grid items-center gap-9 md:grid-cols-[minmax(0,22rem)_1fr] xl:gap-20`}>
        <Reveal dir="left">
          <figure className="relative mx-auto max-w-[22rem] overflow-hidden rounded-[2rem] bg-linear-to-b from-[#fff3d8] to-[#f3c969] shadow-lift">
            <Pic src={c.profile.photo} alt={c.profile.name} width={901} height={1310} quality={90} sizes="22rem" className="h-auto w-full px-4 pt-7" />
            <figcaption className="relative m-3 mt-0 rounded-2xl bg-white/95 px-5 py-3"><span className="block font-serif text-[1.4rem] font-extrabold text-navy">{c.profile.name}</span><span className="font-semibold">{c.profile.role}</span></figcaption>
          </figure>
        </Reveal>
        <div className="min-w-0">
          <Heading pill={c.profile.pill} title={c.profile.title} accent={c.profile.accent} />
          <Reveal className="mt-3 max-w-[46rem]">
            <p className="text-[1.05rem] leading-relaxed font-bold text-navy">{c.profile.roles}</p>
            <p className="mt-4 border-l-4 border-gold-2 pl-4 font-serif text-[1.2rem] leading-snug font-bold text-navy italic">{c.profile.tagline}</p>
            <Paragraphs text={c.profile.text} className="mt-5 text-[1.05rem]" />
          </Reveal>
          <div className="mt-7 flex flex-wrap gap-3"><PdfButton report={company} kind="profile">{c.profile.profile}</PdfButton><More href="/our-process">{c.profile.button}</More></div>
        </div>
      </section>}

      {c.credentials.on && <section className={`${wrap} ${gap}`}>
        <Heading pill={c.credentials.pill} title={c.credentials.title} accent={c.credentials.accent} />
        <Stagger className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-6 xl:gap-5">
          {c.credentials.items.map(({ icon, label, value }, i) => (
            <Item key={label} className={`card flex items-start gap-4 p-5 xl:p-6 ${c.credentials.items.length === 5 && i > 2 ? "lg:col-span-3" : "lg:col-span-2"} ${c.credentials.items.length % 2 ? "sm:max-lg:last:col-span-2" : ""}`}>
              <Mark name={icon} />
              <p className="min-w-0"><span className="block text-[0.95rem] font-semibold">{label}</span><b className="mt-0.5 block text-[1.12rem] leading-snug font-extrabold break-words text-navy">{value}</b></p>
            </Item>
          ))}
        </Stagger>
        <p className="mt-6 max-w-[46rem] text-[1.05rem] leading-relaxed font-medium">{c.credentials.text}</p>
      </section>}

      {c.journey.on && <section className={`${wrap} ${gap} grid gap-6 lg:grid-cols-[1fr_1.6fr] xl:gap-16`}>
        <Heading pill={c.journey.pill} title={c.journey.title} accent={c.journey.accent} />
        <Reveal className="panel p-6 md:p-8 xl:p-10"><Paragraphs text={c.journey.text} className="text-[1.05rem]" /></Reveal>
      </section>}

      {c.expertise.on && <section className={`${wrap} ${gap}`}>
        <Heading pill={c.expertise.pill} title={c.expertise.title} accent={c.expertise.accent} />
        <Stagger className="mt-8 grid gap-5 md:grid-cols-2">
          {c.expertise.items.map(({ icon, title, text, points, link }, i) => (
            <Item key={title} className="panel flex flex-col p-6 xl:p-8">
              <div className="flex items-center gap-4"><Mark name={icon} /><h3 className="text-[1.25rem] leading-snug font-extrabold text-navy">{title}</h3></div>
              <p className="mt-4 text-[1.03rem] leading-relaxed font-medium">{text}</p>
              <ul className="mt-4 mb-6 grid gap-x-4 gap-y-2 font-semibold text-navy xl:grid-cols-2">{points.map((x) => <li key={x} className="flex gap-2.5"><CircleCheck className="mt-0.5 size-5 shrink-0 fill-[#168a3a] text-white" />{x}</li>)}</ul>
              <Link href={areaLinks[i]} className="btn btn-line mt-auto self-start">{link} <ArrowRight className="go size-4 text-gold" /></Link>
            </Item>
          ))}
        </Stagger>
      </section>}

      {c.philosophy.on && <section className={`${wrap} ${gap}`}>
        <Heading center pill={c.philosophy.pill} title={c.philosophy.title} accent={c.philosophy.accent} text={c.philosophy.text} />
        <Stagger className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {c.philosophy.items.map(({ icon, title, text }) => <Item key={title} className="card p-5 xl:p-6"><Mark name={icon} /><h3 className="mt-4 text-[1.2rem] font-extrabold text-navy">{title}</h3><p className="mt-1.5 text-[1rem] leading-relaxed font-medium">{text}</p></Item>)}
        </Stagger>
      </section>}

      {c.connect.on && <section className={`${wrap} ${gap}`}>
        <Reveal className={`${dark} grid gap-8 p-6 md:p-10 lg:grid-cols-[1fr_1.25fr] xl:gap-16 xl:p-[3.6rem]`}>
          <div>
            <span className="pill">{c.connect.pill}</span>
            <h2 className="h2 mt-5 !text-white"><Lines>{c.connect.title}</Lines> {c.connect.accent && <em className="text-gold-2">{c.connect.accent}</em>}</h2>
            <p className="mt-4 text-[1.05rem] leading-relaxed font-medium text-white/90">{c.connect.text}</p>
            <p className="mt-4 text-[1.05rem] leading-relaxed font-medium text-white/90">{c.connect.end}</p>
          </div>
          <div>
            <h3 className="text-[1.15rem] font-extrabold text-sand">{c.connect.lead}</h3>
            <ul className="mt-4 grid gap-3">{c.connect.points.map((x) => <li key={x} className="flex gap-3 rounded-2xl border border-white/12 bg-white/[.06] px-4 py-3 text-[1.02rem] font-semibold"><CircleCheck className="mt-0.5 size-5 shrink-0 text-gold-2" />{x}</li>)}</ul>
          </div>
        </Reveal>
      </section>}

      {c.aims.on && <section className={`${wrap} ${gap}`}>
        <Stagger className="grid gap-5 md:grid-cols-2">
          {c.aims.items.map(({ icon, title, text }) => <Item key={title} className="panel border-t-4 !border-t-gold-2 p-6 xl:p-9"><Mark name={icon} /><h2 className="h2 mt-5 !text-[1.6rem]">{title}</h2><Paragraphs text={text} className="mt-3 text-[1.05rem]" /></Item>)}
        </Stagger>
      </section>}

      {c.values.on && <section className={`${wrap} ${gap}`}>
        <Heading center pill={c.values.pill} title={c.values.title} accent={c.values.accent} />
        <Stagger className="mt-9 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {c.values.items.map(({ picture, title, text }) => <Item key={title} className="card p-6 xl:p-8"><Art name={picture} sizes="7rem" float={false} className="h-20 w-auto" /><h3 className="mt-4 text-[1.2rem] font-extrabold text-navy">{title}</h3><p className="mt-1.5 text-[1.03rem] leading-relaxed font-medium">{text}</p></Item>)}
        </Stagger>
      </section>}

      {c.message.on && <section className={`${wrap} ${gap} grid gap-5 lg:grid-cols-[1.6fr_1fr]`}>
        <Reveal className="panel p-6 md:p-9 xl:p-11">
          <figure>
            <div className="flex items-center gap-4"><Quote aria-hidden="true" className="size-9 shrink-0 rotate-180 fill-gold text-gold" /><h2 className="pill">{c.message.pill}</h2></div>
            <blockquote><Paragraphs text={c.message.text} className="mt-6 font-serif text-[1.15rem] text-navy" /></blockquote>
          </figure>
        </Reveal>
        <Reveal className={`${dark} flex flex-col p-6 md:p-8 xl:p-10`}>
          <h2 className="h2 !text-[1.7rem] !text-white">{c.message.title}</h2>
          <p className="mt-4 text-[1.25rem] font-extrabold text-sand">{c.message.name}</p>
          <ul className="mt-1 space-y-0.5 font-medium text-white/90">{c.message.facts.map((x) => <li key={x}>{x}</li>)}</ul>
          <ul className="mt-6 space-y-3 border-t border-white/15 pt-6">
            {contact.map(([I, label, text, href]) => <li key={label}><a href={href} aria-label={`${label}: ${text}`} className="inline-flex min-h-11 items-center gap-3.5 font-bold break-all hover:text-sand"><span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/10 text-sand"><I className="size-5" /></span>{text}</a></li>)}
          </ul>
          <p className="mt-6 font-serif text-[1.1rem] leading-snug font-bold text-gold-2 italic lg:mt-auto lg:pt-6">{c.message.tagline}</p>
        </Reveal>
      </section>}

      {c.promise.on && <section className={`${wrap} ${gap}`}>
        <Reveal className="grid items-center gap-6 rounded-[1.6rem] bg-linear-to-br from-navy to-navy-2 p-7 text-white shadow-lift md:grid-cols-[auto_1fr] md:p-10 xl:gap-10">
          <HeartHandshake className="size-16 text-sand" strokeWidth={1.4} />
          <div><h2 className="h2 !text-white"><Lines>{c.promise.title}</Lines> {c.promise.accent && <em className="text-gold-2">{c.promise.accent}</em>}</h2><p className="mt-3 text-[1.08rem] font-medium text-white/90">{c.promise.text}</p></div>
        </Reveal>
      </section>}
      <EnquirySection {...c.enquiry} />
      <div className={`${wrap} pt-8 pb-14 xl:pb-24`}><Note><b className="text-navy">{c.note.title}</b> {c.note.text}</Note></div>
      {c.profile.on && <JsonLd data={{ "@type": "Person", name: c.profile.name, jobTitle: "Wealth Manager", url: `${brand.url}/about`, image: `${brand.url}/images/gaurav-thakur.webp`, description: "Wealth Manager and AMFI Registered Mutual Fund Distributor", worksFor: { "@type": "Organization", name: brand.name, url: brand.url } }} />}
    </main>
  );
}
