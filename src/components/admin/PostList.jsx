"use client";

import Link from "next/link";
import { ExternalLink, FileText, Pencil, Trash2 } from "lucide-react";
import { longDate } from "@/lib/format";
import { IconAction, iconLook, useView, ViewSwitch } from "./Lists";
import { Badge } from "./Parts";

// eslint-disable-next-line @next/next/no-img-element
const Cover = ({ p, className }) => (p.image ? <img src={p.image} alt="" loading="lazy" className={`${className} object-cover`} /> : <span aria-hidden="true" className={`${className} tile grid place-items-center`}><FileText className="size-6" /></span>);
const Marks = ({ p }) => <span className="flex flex-wrap gap-1.5"><Badge look={p.status}>{p.status === "published" ? "On the website" : "Draft"}</Badge>{p.ai === 1 && <Badge look="draft">AI draft</Badge>}{!p.reviewed_by && <Badge look="warn">Not reviewed</Badge>}</span>;

/** Articles as a table or a grid. */
export default function PostList({ items, remove, children }) {
  const [view, choose] = useView("grinvest-post-view"), edit = (p) => `/admin/posts/${p.id}`;
  const tools = (p) => (
    <span className="flex items-center gap-2">
      <Link href={edit(p)} title="Edit" aria-label={`Edit: ${p.title}`} className={iconLook()}><Pencil className="size-[1.15rem]" /></Link>
      {p.status === "published" && <a href={`/blog/${p.slug}`} target="_blank" rel="noopener noreferrer" title="Open on the website" aria-label={`Open on the website: ${p.title}`} className={iconLook()}><ExternalLink className="size-[1.15rem]" /></a>}
      <IconAction icon={Trash2} tone="bad" label={`Delete: ${p.title}`} action={remove} fields={{ id: p.id }} confirm="Delete this article?" />
    </span>
  );
  return (<>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">{children}<ViewSwitch view={view} choose={choose} /></div>
    {items.length > 0 && view !== "grid" && (
      <div className={`overflow-x-auto rounded-2xl border border-[#e4e3f0] bg-white shadow-card ${view ? "" : "hidden lg:block"}`}>
        <table className="w-full min-w-[50rem] text-left">
          <thead className="bg-navy text-[0.95rem] text-white"><tr>{["Article", "Category", "Status", "Changed", "Actions"].map((h) => <th key={h} scope="col" className="px-4 py-3.5 font-bold first:pl-6 last:pr-6">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-[#ececf6]">{items.map((p) => (
            <tr key={p.id} className="transition hover:bg-[#fffaf0]">
              <td className="py-3.5 pr-4 pl-6"><Link href={edit(p)} className="flex items-center gap-4 font-bold text-navy hover:text-gold"><Cover p={p} className="h-14 w-24 shrink-0 rounded-lg" /><span className="line-clamp-2 max-w-[22rem] break-words">{p.title}</span></Link></td>
              <td className="px-4 py-3.5 font-medium">{p.category || "None"}</td><td className="px-4 py-3.5"><Marks p={p} /></td><td className="px-4 py-3.5 font-medium whitespace-nowrap">{longDate(p.updated)}</td><td className="py-3.5 pr-6 pl-4">{tools(p)}</td>
            </tr>))}</tbody>
        </table>
      </div>
    )}
    {items.length > 0 && view !== "table" && (
      <ul className={`grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3 ${view ? "" : "lg:hidden"}`}>{items.map((p) => (
        <li key={p.id} className="flex flex-col overflow-hidden rounded-2xl border border-[#e4e3f0] bg-white shadow-card">
          <Link href={edit(p)} tabIndex={-1} aria-hidden="true"><Cover p={p} className="aspect-[2/1] w-full" /></Link>
          <div className="flex flex-1 flex-col p-5"><Marks p={p} /><h2 className="mt-3 text-[1.15rem] leading-snug font-extrabold break-words text-navy"><Link href={edit(p)} className="hover:text-gold">{p.title}</Link></h2><p className="mt-1 mb-4 text-[0.95rem] font-medium">{p.category || "No category"} · changed {longDate(p.updated)}</p><div className="mt-auto border-t border-[#ececf6] pt-4">{tools(p)}</div></div>
        </li>))}</ul>
    )}
  </>);
}
