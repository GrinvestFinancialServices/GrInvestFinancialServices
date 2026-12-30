"use client";

import { useState } from "react";
import { Ban, Check, Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import { Face, Stars } from "@/components/Testimonials";
import { ActionForm } from "./Form";
import { IconAction, IconButton, Modal, useView, ViewSwitch } from "./Lists";
import { Badge, when } from "./Parts";
import ReviewFields from "./ReviewFields";

const photo = (r) => r.photo && `/api/media/${r.photo}`;
const Source = ({ r }) => (r.source === "sample" ? <Badge look="warn">Sample, not shown</Badge> : r.source === "admin" ? <Badge look="draft">Added by admin</Badge> : <Badge look="published">From website</Badge>);

/** Reviews as a table or a grid, with icons to read, edit, approve and delete. */
export default function ReviewList({ items, topics, save, status, remove, children }) {
  const [view, choose] = useView("grinvest-review-view"), [open, setOpen] = useState(null), current = open && items.find((r) => r.id === open.id);
  const tools = (r) => (
    <span className="flex flex-wrap items-center gap-2">
      <IconButton icon={Eye} label={`Read: ${r.name}`} onClick={() => setOpen({ id: r.id, mode: "read" })} />
      <IconButton icon={Pencil} label={`Edit: ${r.name}`} onClick={() => setOpen({ id: r.id, mode: "edit" })} />
      {r.status !== "approved" && <IconAction icon={Check} tone="good" label={`Approve: ${r.name}`} action={status} fields={{ id: r.id, status: "approved" }} />}
      {r.status !== "rejected" && <IconAction icon={r.status === "approved" ? EyeOff : Ban} label={`${r.status === "approved" ? "Take Down" : "Reject"}: ${r.name}`} action={status} fields={{ id: r.id, status: "rejected" }} />}
      <IconAction icon={Trash2} tone="bad" label={`Delete: ${r.name}`} action={remove} fields={{ id: r.id }} confirm={`Delete the review from ${r.name}?`} />
    </span>
  );
  return (<>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">{children}<ViewSwitch view={view} choose={choose} /></div>
    {items.length > 0 && view !== "grid" && (
      <div className={`overflow-x-auto rounded-2xl border border-[#e4e3f0] bg-white shadow-card ${view ? "" : "hidden lg:block"}`}>
        <table className="w-full min-w-[54rem] text-left">
          <thead className="bg-navy text-[0.95rem] text-white"><tr>{["Client", "Review", "Rating", "Source", "Actions"].map((h) => <th key={h} scope="col" className="px-4 py-3.5 font-bold first:pl-6 last:pr-6">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-[#ececf6]">{items.map((r) => (
            <tr key={r.id} className="transition hover:bg-[#fffaf0]">
              <td className="py-3.5 pr-4 pl-6"><span className="flex items-center gap-3 [&>img]:size-12 [&>span:first-child]:size-12"><Face name={r.name} img={photo(r)} /><span className="min-w-0"><b className="block break-words text-navy">{r.name}</b><span className="text-[0.94rem] font-medium">{[r.role, r.topic || "No service given"].filter(Boolean).join(" | ")}</span></span></span></td>
              <td className="px-4 py-3.5 font-medium"><span className="line-clamp-2 max-w-[24rem] min-w-[12rem] break-words">{r.text}</span></td>
              <td className="px-4 py-3.5"><Stars rating={r.rating} /></td>
              <td className="px-4 py-3.5"><span className="flex flex-wrap gap-1.5"><Source r={r} />{r.featured === 1 && <Badge look="approved">Featured</Badge>}{r.story && <Badge look="draft">Story</Badge>}</span></td>
              <td className="py-3.5 pr-6 pl-4"><span className="[&>span]:flex-nowrap">{tools(r)}</span></td>
            </tr>))}</tbody>
        </table>
      </div>
    )}
    {items.length > 0 && view !== "table" && (
      <ul className={`grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3 ${view ? "" : "lg:hidden"}`}>{items.map((r) => (
        <li key={r.id} className="flex flex-col rounded-2xl border border-[#e4e3f0] bg-white p-5 shadow-card">
          <div className="flex items-center gap-3"><Face name={r.name} img={photo(r)} /><div className="min-w-0"><h2 className="text-[1.15rem] leading-snug font-extrabold break-words text-navy">{r.name}</h2><p className="text-[0.95rem] font-medium">{[r.role, r.topic || "No service given"].filter(Boolean).join(" | ")}</p></div></div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2"><Stars rating={r.rating} /><span className="flex flex-wrap gap-1.5"><Source r={r} />{r.featured === 1 && <Badge look="approved">Featured</Badge>}</span></div>
          <p className="mt-3 mb-4 line-clamp-3 font-medium break-words">{r.text}</p>
          <div className="mt-auto border-t border-[#ececf6] pt-4">{tools(r)}</div>
        </li>))}</ul>
    )}
    {current && (
      <Modal key={`${open.id}${open.mode}`} title={open.mode === "edit" ? "Edit review" : current.name} onClose={() => setOpen(null)}>
        {open.mode === "edit"
          ? <><p className="mb-5 font-medium">Correct spelling if needed, but never change what the client meant.</p><ActionForm action={save} onDone={() => setOpen(null)}><ReviewFields r={current} topics={topics} /></ActionForm></>
          : <><div className="flex flex-wrap items-center gap-4"><Face name={current.name} img={photo(current)} /><div><Stars rating={current.rating} /><p className="mt-1 font-medium">{[current.role, current.topic || "No service given"].filter(Boolean).join(" | ")} · {when(current.at)}</p></div><span className="ml-auto"><Source r={current} /></span></div>
            <p className="mt-5 rounded-xl border-l-4 border-gold-2 bg-[#fffaf0] p-4 text-[1.05rem] font-medium break-words whitespace-pre-line">{current.text}</p>{current.story && <p className="mt-4 font-medium break-words whitespace-pre-line">{current.story}</p>}<div className="mt-6">{tools(current)}</div></>}
      </Modal>
    )}
  </>);
}
