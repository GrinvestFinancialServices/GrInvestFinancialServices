import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, ListPlus } from "lucide-react";
import { icons } from "@/components/icons";
import { ActionButton } from "@/components/admin/Form";
import PageEditor from "@/components/admin/PageEditor";
import { Banner, bannerButton } from "@/components/admin/Parts";
import { findPage, pageMenu, websitePictures } from "@/lib/content/pages";
import { requireUser } from "@/lib/server/auth";
import { changedSections, getAllServices, getPage, getPortfolio, getRaw } from "@/lib/server/settings";
import { toggleServiceAction } from "../../../actions";

export const generateMetadata = async ({ params }) => ({ title: `Edit ${(await getPage((await params).slug))?.name || "page"}` });
/** What the browser needs to draw a field. Original values stay on the server, except pictures and icons. */
const plain = ({ def, of, ...f }) => ({ ...f, ...(["pic", "icon"].includes(f.type) && { def }), ...(of && { of: of.map(plain) }) });
// Pages with a list of their own: where its entries are added and changed
const lists = { services: ["/admin/services", "Add or Edit Services"], blog: ["/admin/posts", "Add or Edit Articles"], reviews: ["/admin/reviews", "Add or Edit Reviews"], faq: ["/admin/faqs", "Add or Edit Questions"] };
/** The parts that are changed most come first, and Google comes last. */
const last = (s) => ["layout", "seo"].indexOf(s.id);

export default async function EditPage({ params }) {
  const page = await getPage((await params).slug);
  if (!page) notFound();
  await requireUser(page.owner ? "owner" : undefined);
  const { slug } = page, entry = pageMenu.find((e) => e.pages.includes(slug)), portfolio = slug === "portfolio-management";
  const [values, edited, service] = await Promise.all([getRaw(slug), changedSections(page), entry ? null : portfolio ? getPortfolio() : getAllServices().then((all) => all.find((s) => s.slug === slug))]);
  const off = service && !service.live, name = service?.title || entry?.name || page.name, sections = page.sections.toSorted((a, b) => last(a) - last(b));
  return (<>
    <Banner icon={icons[service?.icon || entry?.icon || page.icon] || icons.document} title={name.replace(/ Pages?$/, "")} gold={slug !== "shared" && (/ Pages$/.test(name) ? "Pages" : "Page")} text={off ? `Visitors cannot see this page yet.${portfolio ? " You can switch it on in Website Settings." : ""}` : "Choose a part of the page, change it and save."}>
      {service && !portfolio && <ActionButton key={String(off)} action={toggleServiceAction} fields={{ id: slug, live: off ? "1" : "0" }} className={`${bannerButton} cursor-pointer`}>{off ? <><Eye className="size-4 text-gold-2" /> Show on Website</> : <><EyeOff className="size-4 text-gold-2" /> Hide</>}</ActionButton>}
      {service && <Link href="/admin/services" className={bannerButton}><ArrowLeft className="size-4 text-gold-2" /> All Services</Link>}
      {lists[slug] && <Link href={lists[slug][0]} className={bannerButton}><ListPlus className="size-4 text-gold-2" /> {lists[slug][1]}</Link>}
    </Banner>
    {entry?.pages.length > 1 && <nav aria-label={`Pages: ${entry.name}`} className="mb-5 flex flex-wrap gap-2">{entry.pages.map((k) => <Link key={k} href={`/admin/pages/${k}`} aria-current={k === slug ? "page" : undefined} className={`flex min-h-11 items-center rounded-full px-4 font-bold ${k === slug ? "bg-navy text-white" : "border border-[#dcd9ef] bg-white text-navy hover:border-gold"}`}>{findPage(k).name}</Link>)}</nav>}
    <PageEditor key={slug} slug={slug} values={values} edited={edited} pictures={websitePictures} view={off ? "" : page.view} sections={sections.map((s) => ({ ...s, fields: s.fields.map(plain) }))} />
  </>);
}
