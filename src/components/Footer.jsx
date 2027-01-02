import Link from "next/link";
import { ChevronRight, Mail, MapPin, Phone, Send } from "lucide-react";
import Logo from "./Logo";
import BrandIcon from "./BrandIcons";
import { Lines } from "./Pic";
import { getContent, getSite } from "@/lib/server/settings";
import { officialSites, riskLine } from "@/lib/site";

const cols = [
  ["links", [["Home", "/"], ["About Us", "/about"], ["Services", "/services"], ["Our Process", "/our-process"], ["Join Our Team", "/join-our-team"], ["Client Testimonials", "/reviews"], ["Newsletter", "/newsletter"]]],
  ["solutions", [["Mutual Fund NAV", "/mutual-funds"], ["Calculators", "/calculators"], ["Financial Tools", "/tools"], ["Financial Health Check", "/financial-health-check"], ["Planning Report", "/financial-plan"], ["Service Centre", "/service-centre"], ["Book a Free Consultation", "/book"], ["Corporate Solutions", "/corporate-solutions"], ["Blog", "/blog"], ["Learning Centre", "/learning-centre"], ["Video Gallery", "/videos"], ["FAQ", "/faq"]]],
];
const legal = [["Privacy Policy", "/privacy-policy"], ["Terms & Conditions", "/terms"], ["Investment Risk Disclaimer", "/risk-disclaimer"], ["Grievance Redressal", "/grievance-redressal"], ["AI Usage Policy", "/ai-usage-policy"]];
const social = { facebook: "Facebook", instagram: "Instagram", youtube: "YouTube", linkedin: "LinkedIn", x: "X" };

export default async function Footer() {
  const site = await getSite(), { footer: c } = await getContent("shared");
  const row = "inline-flex items-center gap-2 py-1 transition hover:translate-x-1 hover:text-gold xl:py-[0.3rem]";
  return (
    <footer className="border-t border-white bg-linear-to-b from-[#f6f5fc] to-white text-[0.93rem] font-semibold text-navy">
      <div className="mx-auto grid max-w-[90rem] grid-cols-2 gap-x-4 gap-y-7 px-4 py-8 sm:gap-8 sm:px-8 lg:grid-cols-3 xl:grid-cols-[16.2rem_16rem_9.8rem_10.4rem_14.2rem_1fr] xl:gap-x-5 xl:py-12 xl:pr-[3.4rem] xl:pl-[3.4rem]">
        <Logo className="self-start max-sm:col-span-2" />
        <p className="self-start leading-relaxed max-sm:col-span-2 font-medium text-ink xl:border-l xl:border-[#dcdcec] xl:pt-1 xl:pl-6"><Lines>{c.title}</Lines></p>
        {cols.map(([title, links]) => (
          <nav key={title} aria-label={c[title]}>
            <h2 className="mb-3 text-[1.03rem] font-extrabold">{c[title]}</h2>
            <ul>{links.map(([l, h]) => <li key={l}><Link href={h} className={row}><ChevronRight className="size-3 text-gold" strokeWidth={3} />{l}</Link></li>)}</ul>
          </nav>
        ))}
        <div className="max-sm:col-span-2">
          <h2 className="mb-3 text-[1.03rem] font-extrabold">{c.contact}</h2>
          <ul>
            <li><Link className={row} href="/contact"><Send className="size-3.5" />Get in Touch</Link></li>
            <li><a className={row} href={`mailto:${site.email}`}><Mail className="size-3.5" />{site.email}</a></li>
            <li><a className={row} href={site.callHref}><Phone className="size-3.5 fill-navy" />{site.phone || site.labels.call}</a></li>
            <li><a className={row} href={site.whatsappHref} target="_blank" rel="noopener noreferrer"><BrandIcon name="whatsapp" className="size-3.5 text-[#1fae4b]" />{site.whatsapp ? `WhatsApp ${site.whatsapp.replace("+91 ", "")}` : "WhatsApp"}</a></li>
            {site.address && <li className="flex gap-2 py-1 font-medium whitespace-pre-line"><MapPin className="mt-1 size-3.5 shrink-0" />{site.address}</li>}
          </ul>
        </div>
        <div className="max-sm:col-span-2">
          <h2 className="mb-4 text-[1.03rem] font-extrabold xl:text-center">{c.social}</h2>
          <ul className="flex gap-2.5 xl:justify-center">
            {Object.entries(social).filter(([k]) => site.social[k]).map(([k, label]) => (
              <li key={k}>
                <a href={site.social[k]} target="_blank" rel="noopener noreferrer" aria-label={`GRINVEST on ${label} (opens in a new tab)`} className="grid size-11 place-items-center rounded-full border-[1.5px] border-navy transition hover:-translate-y-1 hover:bg-navy hover:text-white xl:size-10"><BrandIcon name={k} className="size-[1.15rem]" /></a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-[#dcdcec]">
        <p className="mx-auto max-w-[90rem] px-4 pt-4 text-[0.86rem] font-medium text-ink sm:px-8 xl:px-[3.7rem]">{riskLine}{site.arn && ` AMFI-registered mutual fund distributor: ${site.arn}.`} {c.insurance}</p>
        <p className="mx-auto flex max-w-[90rem] flex-wrap gap-x-4 gap-y-1 px-4 pt-3 text-[0.86rem] sm:px-8 xl:px-[3.7rem]"><span className="py-1 font-medium text-ink">{c.official}:</span>{officialSites.map(([l, h]) => <a key={h} href={h} target="_blank" rel="noopener noreferrer" className="py-1 hover:text-gold">{l}<span className="sr-only"> (opens in a new tab)</span></a>)}</p>
        <div className="mx-auto flex max-w-[90rem] flex-col gap-3 px-4 py-4 text-[0.86rem] sm:px-8 xl:flex-row xl:justify-between xl:py-5 xl:pr-[3.4rem] xl:pl-[3.7rem]">
          <p>{c.rights.replace(/©\s*\d{4}/, `© ${new Date().getFullYear()}`)}</p>
          <ul className="flex flex-wrap gap-y-2">
            {legal.map(([l, h], i) => <li key={l} className={i ? "max-sm:mr-4 sm:ml-3 sm:border-l sm:border-navy/50 sm:pl-3" : "max-sm:mr-4"}><Link href={h} className="hover:text-gold">{l}</Link></li>)}
          </ul>
        </div>
      </div>
    </footer>
  );
}
