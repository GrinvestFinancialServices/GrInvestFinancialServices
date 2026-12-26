import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { number } from "@/lib/format";

export function Title({ children, text, action, icon: Icon }) {
  return <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><h1 className="h2 flex items-center gap-3.5">{Icon && <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-linear-to-br from-navy to-[#2c3a8c] text-gold-2 shadow-card"><Icon className="size-6" /></span>}{children}</h1>{text && <p className="mt-3 max-w-[46rem] text-[1.05rem] font-medium">{text}</p>}</div>{action}</div>;
}
/** Dark banner at the top of the Website Pages screens. `gold` is the part of the title in gold. */
export const Banner = ({ icon: Icon, title, gold, text, children }) => (
  <header className="relative isolate mb-5 flex min-h-28 flex-wrap items-center justify-between gap-4 overflow-hidden rounded-2xl bg-linear-to-r from-navy to-navy-2 px-4 py-5 text-white shadow-lift sm:px-7">
    <span aria-hidden="true" className="absolute -top-24 right-24 -z-10 size-64 rounded-full border-[2rem] border-gold-2/10" /><span aria-hidden="true" className="absolute -right-16 -bottom-28 -z-10 size-72 rounded-full border-[2.4rem] border-gold-2/15" />
    <div className="flex min-w-0 items-center gap-3.5 sm:gap-5">
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-[#fbe3a8] to-gold-2 text-navy shadow-lift sm:size-14"><Icon className="size-7" /></span>
      <div className="min-w-0 break-words"><h1 className="font-serif text-[1.8rem] leading-tight font-extrabold sm:text-[2.5rem]">{title} {gold && <span className="text-gold-2">{gold}</span>}</h1>{text && <p className="mt-1 text-[1.02rem] font-medium text-white/85">{text}</p>}</div>
    </div>
    {children && <div className="flex flex-wrap gap-3">{children}</div>}
  </header>
);
export const bannerButton = "inline-flex min-h-11 items-center gap-2 rounded-xl border border-gold-2 bg-navy/60 px-5 font-bold text-white transition hover:bg-gold-2/20";
export const Box = ({ children, className = "" }) => <section className={`rounded-2xl border border-[#e4e3f0] bg-white p-5 shadow-card md:p-7 ${className}`}>{children}</section>;
export const Head = ({ children, icon: Icon, action }) => <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="flex items-center gap-3 text-[1.25rem] font-extrabold text-navy">{Icon && <span className="tile grid size-9 shrink-0 place-items-center rounded-lg"><Icon className="size-[1.15rem]" /></span>}{children}</h2>{action}</div>;
export const Empty = ({ icon: Icon, title, children }) => <Box className="!py-12 text-center"><span className="tile mx-auto grid size-14 place-items-center rounded-2xl"><Icon className="size-7" /></span><p className="mt-4 text-[1.2rem] font-extrabold text-navy">{title}</p>{children && <p className="mx-auto mt-1 max-w-[30rem] font-medium">{children}</p>}</Box>;
const looks = { approved: "bg-[#dcf5e4] text-[#0a5a28]", published: "bg-[#dcf5e4] text-[#0a5a28]", pending: "bg-[#fdeec4] text-[#6b4300]", draft: "bg-[#eceaf8] text-navy", rejected: "bg-[#fbe0de] text-[#8c1f17]", warn: "bg-[#fdeec4] text-[#6b4300]" };
export const Badge = ({ look, children }) => <span className={`inline-block rounded-full px-3 py-0.5 text-[0.88rem] font-bold whitespace-nowrap ${looks[look]}`}>{children}</span>;
export const when = (iso) => new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
/** Links that filter a list with ?show=. Each tab: key, label, icon, count. */
export const Tabs = ({ label, tabs, now }) => <nav aria-label={label} className="flex flex-wrap gap-2">{tabs.map(([k, l, Icon, n]) => <Link key={k} href={`?show=${k}`} aria-current={now === k ? "page" : undefined} className={`flex min-h-11 items-center gap-2 rounded-full px-4 font-bold ${now === k ? "bg-navy text-white" : "border border-[#dcd9ef] bg-white text-navy hover:border-gold"}`}><Icon className={`size-4 ${now === k ? "text-gold-2" : "text-gold"}`} />{l} ({n})</Link>)}</nav>;
/** Number cards. Each item: label, number, short detail, link or null, icon. */
export const Stats = ({ items, className = "" }) => (
  <ul className={`grid grid-cols-2 gap-3 sm:gap-5 ${className}`}>{items.map(([label, n, detail, href, Icon]) => {
    const inside = (<>
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-gold-2 to-[#fbe3a8]" />
      <span aria-hidden="true" className="absolute -right-10 -bottom-12 size-32 rounded-full border-[1.1rem] border-gold-2/10 transition duration-500 group-hover:scale-125" />
      <span className="relative flex items-start justify-between gap-2"><span className="leading-snug font-bold text-navy sm:text-[1.05rem]">{label}</span><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-linear-to-br from-navy to-[#2c3a8c] text-gold-2 shadow-card sm:size-12"><Icon className="size-[1.15rem] sm:size-6" /></span></span>
      <span className="relative mt-auto block pt-3 text-[2.5rem] leading-none font-extrabold tracking-[-0.03em] text-navy sm:text-[3rem]">{typeof n === "string" ? n : number(n)}</span>
      <span className="relative mt-3 flex items-center justify-between gap-2 border-t border-[#ececf6] pt-3 text-[0.9rem] font-semibold sm:mt-4 sm:text-[0.98rem]">{detail}{href && <ArrowRight aria-hidden="true" className="hidden size-5 shrink-0 text-gold transition group-hover:translate-x-1 sm:block" />}</span>
    </>);
    const look = "group relative flex h-full flex-col overflow-hidden rounded-[1.4rem] border border-[#e4e3f0] bg-linear-to-br from-white to-[#f7f5fd] p-4 shadow-card sm:p-6";
    return <li key={label}>{href ? <Link href={href} className={`${look} transition duration-300 hover:-translate-y-1 hover:border-gold-2 hover:shadow-lift`}>{inside}</Link> : <div className={look}>{inside}</div>}</li>;
  })}</ul>
);
