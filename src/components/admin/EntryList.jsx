"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Eye, EyeOff, Pencil, Search, Trash2 } from "lucide-react";
import { ActionForm } from "./Form";
import { iconLook, IconAction, IconButton, Modal, useView, ViewSwitch } from "./Lists";
import { Badge } from "./Parts";

/**
 * Short entries (services, FAQs, knowledge) as a table or a grid, with search and icons to move, show, edit and delete.
 * @param items [{ id, mark, title, text, live, tag, form }], or with `edit` (address of the editor) instead of `form`. `view` is the page on the website, `keep` means it cannot be deleted and `still` that it can only be edited.
 * @param words { kind: "question", head: "Question", on: "On the website", off: "Hidden", show: "Show", hide: "Hide", no: "No." }
 * @param move only when the list is complete and in order
 */
export default function EntryList({ name, items, words, save, toggle, move, remove, children }) {
  const moving = items.filter((x) => !x.still), [view, choose] = useView(`grinvest-${name}-view`), [id, setId] = useState(null), [find, setFind] = useState("");
  const current = items.find((x) => x.id === id), want = find.trim().toLowerCase(), list = want ? items.filter((x) => `${x.title} ${x.text}`.toLowerCase().includes(want)) : items;
  const status = (x) => <span className="flex flex-wrap gap-1.5"><Badge look={x.live ? "published" : "draft"}>{x.live ? words.on : words.off}</Badge>{x.tag && <Badge look="warn">{x.tag}</Badge>}</span>;
  const mark = (x) => <span className="tile grid size-11 shrink-0 place-items-center rounded-xl font-extrabold">{x.mark}</span>;
  const tools = (x) => (
    <span className="flex flex-wrap items-center gap-2">
      {move && !want && !x.still && <><IconAction icon={ArrowUp} label={`Move Up: ${x.title}`} action={move} fields={{ id: x.id, way: "up" }} disabled={x === moving[0]} /><IconAction icon={ArrowDown} label={`Move Down: ${x.title}`} action={move} fields={{ id: x.id, way: "down" }} disabled={x === moving.at(-1)} /></>}
      {!x.still && <IconAction icon={x.live ? EyeOff : Eye} tone={x.live ? "plain" : "good"} label={`${x.live ? words.hide : words.show}: ${x.title}`} action={toggle} fields={{ id: x.id, live: x.live ? "0" : "1" }} />}
      {x.edit ? <Link href={x.edit} title="Edit" aria-label={`Edit: ${x.title}`} className={iconLook()}><Pencil className="size-[1.15rem]" /></Link> : <IconButton icon={Pencil} label={`Edit: ${x.title}`} onClick={() => setId(x.id)} />}
      {x.view && <Link href={x.view} prefetch={false} target="_blank" title="View on Website" aria-label={`View on Website: ${x.title}`} className={iconLook()}><ExternalLink className="size-[1.15rem]" /></Link>}
      {!x.keep && !x.still && <IconAction icon={Trash2} tone="bad" label={`Delete: ${x.title}`} action={remove} fields={{ id: x.id }} confirm={`Delete this ${words.kind}?`} />}
    </span>
  );
  return (<>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">{children}
      <div className="flex flex-wrap items-center gap-3 max-sm:w-full">
        <label className="relative max-sm:w-full"><span className="sr-only">Search</span><Search aria-hidden="true" className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-gold" /><input type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search" className="min-h-12 w-full rounded-full border border-[#dcd9ef] bg-white pr-4 pl-11 font-medium text-navy sm:w-56" /></label>
        <ViewSwitch view={view} choose={choose} />
      </div>
    </div>
    {want && !list.length && <p role="status" className="rounded-2xl border border-[#e4e3f0] bg-white p-8 text-center text-[1.05rem] font-bold text-navy shadow-card">Nothing matches your search.</p>}
    {list.length > 0 && view !== "grid" && (
      <div className={`overflow-x-auto rounded-2xl border border-[#e4e3f0] bg-white shadow-card ${view ? "" : "hidden lg:block"}`}>
        <table className="w-full min-w-[54rem] text-left">
          <thead className="bg-navy text-[0.95rem] text-white"><tr>{[words.no || "No.", words.head, "Status", "Actions"].map((h) => <th key={h} scope="col" className="px-4 py-3.5 font-bold first:pl-6 last:pr-6">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-[#ececf6]">{list.map((x) => (
            <tr key={x.id} className={`transition hover:bg-[#fffaf0] ${x.live ? "" : "bg-[#faf9fd]"}`}>
              <td className="w-20 py-3.5 pr-4 pl-6">{mark(x)}</td>
              <td className="px-4 py-3.5"><b className="block text-[1.05rem] break-words text-navy">{x.title}</b><span className="mt-0.5 line-clamp-2 max-w-[42rem] font-medium break-words">{x.text}</span></td>
              <td className="px-4 py-3.5">{status(x)}</td>
              <td className="w-px py-3.5 pr-6 pl-4"><span className="[&>span]:flex-nowrap">{tools(x)}</span></td>
            </tr>))}</tbody>
        </table>
      </div>
    )}
    {list.length > 0 && view !== "table" && (
      <ul className={`grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3 ${view ? "" : "lg:hidden"}`}>{list.map((x) => (
        <li key={x.id} className="flex flex-col rounded-2xl border border-[#e4e3f0] bg-white p-5 shadow-card transition hover:border-gold-2">
          <div className="flex items-center justify-between gap-3">{mark(x)}{status(x)}</div>
          <h2 className="mt-4 text-[1.12rem] leading-snug font-extrabold break-words text-navy">{x.title}</h2>
          <p className="mt-2 mb-4 line-clamp-3 font-medium break-words">{x.text}</p>
          <div className="mt-auto border-t border-[#ececf6] pt-4">{tools(x)}</div>
        </li>))}</ul>
    )}
    {current && <Modal key={id} title={`Edit ${words.kind}`} onClose={() => setId(null)}><ActionForm action={save} onDone={() => setId(null)}>{current.form}</ActionForm></Modal>}
  </>);
}
