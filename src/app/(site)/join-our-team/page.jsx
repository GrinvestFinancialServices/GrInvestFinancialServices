import Link from "next/link";
import { ArrowRight } from "lucide-react";
import CareerButtons from "@/components/CareerButtons";
import { icons } from "@/components/icons";
import { Item, Stagger } from "@/components/Motion";
import { EnquirySection, Heading, Note, PageHero, gap, wrap } from "@/components/Page";
import { careerRoles } from "@/lib/enquiry";
import { getContent, getSite, metaFor } from "@/lib/server/settings";

export const generateMetadata = () => metaFor("join-our-team");

/** For people who want to work with GRINVEST. Companies that need its services have their own page: corporate-solutions. */
export default async function JoinPage({ searchParams }) {
  const [c, site, { role }] = await Promise.all([getContent("join-our-team"), getSite(), searchParams]), keys = Object.keys(careerRoles);
  const Icon = ({ name, ...rest }) => { const I = icons[name]; return <I {...rest} />; };
  return (
    <main id="main">
      <PageHero {...c.hero} tone="navy" art={c.hero.picture}><CareerButtons c={c.hero} link={site.joinHref} light /></PageHero>

      <section className={`${wrap} ${gap}`}>
        <Heading pill={c.roles.pill} title={c.roles.title} accent={c.roles.accent} />
        <Stagger className="mt-8 grid gap-5 md:grid-cols-2 2xl:grid-cols-4">
          {c.roles.items.map(({ icon, title, text }, i) => (
            <Item key={title} className="panel flex flex-col p-6 xl:p-8">
              <span className="grid size-14 place-items-center rounded-2xl bg-linear-to-br from-navy to-navy-2 text-gold-2"><Icon name={icon} className="size-7" strokeWidth={1.8} /></span>
              <h3 className="mt-5 text-[1.35rem] font-extrabold text-navy">{title}</h3>
              <p className="mt-2 mb-6 text-[1.03rem] leading-relaxed font-medium">{text}</p>
              <Link href={`/join-our-team?role=${keys[i]}#enquiry`} aria-label={`${c.roles.button}: ${title}`} className="btn btn-line mt-auto self-start max-xl:md:!px-4">{c.roles.button} <ArrowRight className="go size-4 text-gold" /></Link>
            </Item>
          ))}
        </Stagger>
      </section>

      <section className={`${wrap} ${gap}`}>
        <Heading center pill={c.benefits.pill} title={c.benefits.title} accent={c.benefits.accent} />
        <Stagger gap={0.04} className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-5">
          {c.benefits.items.map(({ icon, title, text }) => (
            <Item key={title} className="card p-5 xl:p-6">
              <span className="tile grid size-12 place-items-center rounded-2xl"><Icon name={icon} className="size-6" strokeWidth={1.9} /></span>
              <h3 className="mt-4 text-[1.12rem] leading-snug font-extrabold text-navy">{title}</h3>
              <p className="mt-1.5 text-[1rem] leading-relaxed font-medium">{text}</p>
            </Item>
          ))}
        </Stagger>
      </section>

      <EnquirySection kind="career" service={Object.hasOwn(careerRoles, String(role)) ? careerRoles[role] : ""} {...c.enquiry} />
      <div className={`${wrap} pt-8 pb-14 xl:pb-24`}><Note>{c.note.text}</Note></div>
    </main>
  );
}
