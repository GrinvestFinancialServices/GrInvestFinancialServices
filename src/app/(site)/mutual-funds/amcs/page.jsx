import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { DataError, FundTabs, Source } from "@/components/FundParts";
import { HouseWall } from "@/components/HeroArt";
import { PageHero, wrap } from "@/components/Page";
import { amcSites } from "@/lib/content/amcs";
import { getAmcs, getDirectory } from "@/lib/server/funds";
import { getContent, metaFor } from "@/lib/server/settings";

export const generateMetadata = () => metaFor("amcs");

export default async function AmcsPage() {
  const { hero } = await getContent("amcs");
  const data = await Promise.all([getAmcs(), getDirectory()]).catch((e) => { console.error("Fund houses failed.", e.message); return null; });
  return (
    <main id="main">
      <PageHero tone="lavender" {...(data ? { cols: "md:grid-cols-[1.25fr_1fr] xl:gap-20", aside: <HouseWall names={data[0].map((a) => a.name)} /> } : { art: "corporate" })} {...hero} trail={[["Mutual Funds", "/mutual-funds-sip"], ["NAV & Search", "/mutual-funds"]]} />
      <div className={`${wrap} pt-8 pb-14 xl:pb-24`}>
        <FundTabs current="/mutual-funds/amcs" />
        {!data ? <DataError /> : (<>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {data[0].map((a, i) => (
              <li key={a.slug} className="card flex flex-col p-6">
                <div className="flex items-center gap-4"><span aria-hidden="true" className="grid size-13 shrink-0 place-items-center rounded-2xl text-[1.1rem] font-extrabold tile">{a.name.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase()}</span><div><h2 className="text-[1.12rem] leading-tight font-extrabold text-navy">{a.name}</h2><p className="mt-0.5 font-semibold">{a.funds} {a.funds === 1 ? "fund" : "funds"}</p></div></div>
                <p className="mt-4 mb-5 text-[0.95rem] font-medium">{Object.entries(a.groups).sort((x, y) => y[1] - x[1]).slice(0, 5).map(([g, n]) => `${g} (${n})`).join(", ")}</p>
                <div className="mt-auto flex flex-wrap gap-2.5"><Link href={`/mutual-funds?amc=${a.slug}`} className="btn btn-navy !px-5">See Schemes<span className="sr-only"> of {a.name}</span></Link>{amcSites[a.slug] && <a href={amcSites[a.slug]} target="_blank" rel="noopener noreferrer" className="btn btn-line !px-5">Website <ExternalLink className="size-3.5 text-gold" /><span className="sr-only"> of {a.name} (opens in a new tab)</span></a>}</div>
              </li>
            ))}
          </ul>
          <div className="mt-8"><Source fetchedAt={data[1].fetchedAt} /></div>
        </>)}
      </div>
    </main>
  );
}
