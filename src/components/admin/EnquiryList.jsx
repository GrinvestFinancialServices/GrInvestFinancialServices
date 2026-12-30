"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Check, Eye, Mail, Phone, X } from "lucide-react";
import BrandIcon from "@/components/BrandIcons";
import { enquiryMarks } from "@/lib/enquiry";
import { ActionButton } from "./Form";
import { useView, ViewSwitch } from "./Lists";
import { Badge, when } from "./Parts";

const looks = { new: "warn", contacted: "draft", done: "approved" };
const wa = (m) => { const d = m.replace(/\D/g, ""); return `https://wa.me/${d.length === 10 ? `91${d}` : d}`; };
const nameOf = (r) => r.data?.name || "Cannot be opened";
const Mark = ({ r }) => <Badge look={looks[r.status]}>{enquiryMarks[r.status]}</Badge>;
const Face = ({ r, className = "size-11 text-[1.1rem]" }) => <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full bg-linear-to-br from-navy to-[#2c3a8c] font-extrabold text-gold-2 ${className}`}>{nameOf(r)[0].toUpperCase()}</span>;
const Kind = ({ r }) => <>{r.data?.kind === "corporate" && <Badge look="warn">Corporate</Badge>}{r.data?.kind === "career" && <Badge look="approved">Team</Badge>}{r.source !== "website" && <Badge look="published">{r.source}</Badge>}</>;
const View = ({ r, open }) => <button type="button" onClick={() => open(r.id)} aria-label={`View enquiry from ${nameOf(r)}`} className="btn btn-navy !min-h-10 !px-4"><Eye className="size-4 text-gold-2" /> View</button>;

/** Table or grid of enquiries. Until the owner chooses, phones show the grid and laptops the table. */
export default function EnquiryList({ items, mark, remove, children }) {
  const [view, choose] = useView("grinvest-enquiry-view"), [id, setId] = useState(null), current = items.find((r) => r.id === id);
  return (<>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      {children}
      <ViewSwitch view={view} choose={choose} />
    </div>

    {items.length > 0 && view !== "grid" && (
      <div className={`overflow-x-auto rounded-2xl border border-[#e4e3f0] bg-white shadow-card ${view ? "" : "hidden lg:block"}`}>
        <table className="w-full min-w-[46rem] text-left">
          <thead className="bg-navy text-[0.95rem] text-white"><tr>{["Name", "Service", "Message", "Received", "Status", ""].map((h) => <th key={h} scope="col" className={`px-4 py-3.5 font-bold first:pl-6 last:pr-6 ${h === "Message" ? "hidden 2xl:table-cell" : ""}`}>{h || <span className="sr-only">Open</span>}</th>)}</tr></thead>
          <tbody className="divide-y divide-[#ececf6]">{items.map((r) => (
            <tr key={r.id} className={`transition hover:bg-[#fffaf0] ${r.status === "new" ? "bg-[#fffdf7]" : ""}`}>
              <td className="py-3.5 pr-4 pl-6"><span className="flex items-center gap-3"><Face r={r} /><span className="min-w-0"><b className="block break-words text-navy">{nameOf(r)}</b><span className="font-medium">{r.data?.mobile}</span><span className="block text-[0.86rem] font-medium">{r.ref}</span></span></span></td>
              <td className="px-4 py-3.5 font-semibold"><span className="flex flex-wrap items-center gap-2">{r.service}<Kind r={r} /></span></td>
              <td className="hidden px-4 py-3.5 font-medium 2xl:table-cell"><span className="line-clamp-2 max-w-[20rem] break-words">{r.data?.message || "No message"}</span></td>
              <td className="px-4 py-3.5 font-medium">{when(r.at)}</td>
              <td className="px-4 py-3.5"><Mark r={r} /></td>
              <td className="py-3.5 pr-6 pl-4 text-right"><View r={r} open={setId} /></td>
            </tr>))}</tbody>
        </table>
      </div>
    )}
    {items.length > 0 && view !== "table" && (
      <ul className={`grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3 ${view ? "" : "lg:hidden"}`}>{items.map((r) => (
        <li key={r.id} className="flex flex-col rounded-2xl border border-[#e4e3f0] bg-white p-5 shadow-card">
          <div className="flex items-start gap-3"><Face r={r} /><div className="min-w-0 flex-1"><h2 className="text-[1.15rem] leading-snug font-extrabold break-words text-navy">{nameOf(r)}</h2><p className="text-[0.95rem] font-medium">{when(r.at)}</p><p className="text-[0.86rem] font-medium">{r.ref}</p></div><Mark r={r} /></div>
          <div className="mt-3 flex flex-wrap gap-2"><Badge look="draft">{r.service}</Badge><Kind r={r} /></div>
          <p className="mt-3 mb-4 line-clamp-2 font-medium break-words">{r.data?.message || "No message"}</p>
          <div className="mt-auto flex items-center gap-2 border-t border-[#ececf6] pt-4">
            {r.data && <><a href={`tel:${r.data.mobile}`} aria-label={`Call ${nameOf(r)}`} className="grid size-11 place-items-center rounded-full border border-gold hover:bg-[#fffaf0]"><Phone className="size-[1.1rem] text-gold" /></a><a href={wa(r.data.mobile)} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${nameOf(r)}`} className="grid size-11 place-items-center rounded-full border border-gold hover:bg-[#fffaf0]"><BrandIcon name="whatsapp" className="size-[1.15rem] text-[#168a3a]" /></a></>}
            <span className="ml-auto"><View r={r} open={setId} /></span>
          </div>
        </li>))}</ul>
    )}
    {current && <Details key={current.id} r={current} close={() => setId(null)} mark={mark} remove={remove} />}
  </>);
}

function Details({ r, close, mark, remove }) {
  const box = useRef(null), [busy, start] = useTransition(), [problem, setProblem] = useState("");
  useEffect(() => { const d = box.current; if (!d.open) d.showModal(); return () => d.close(); }, []);
  const set = (status) => start(async () => {
    const f = new FormData();
    f.set("id", r.id); f.set("status", status); setProblem("");
    try { const a = await mark(null, f); if (!a?.ok) setProblem(a?.message || "This was not saved."); } catch { setProblem("This was not saved. Please check your internet and try again."); }
  });
  const facts = [["Lead ID", r.ref], ["Mobile", r.data?.mobile], ["Email", r.data?.email || "Not given"], ["Service", r.service], ["Received", when(r.at)], ...(r.data?.company ? [["Company", r.data.company], ["Employees", r.data.employees]] : []), ...(r.data?.kind === "career" ? [["City", r.data.city], ["Experience", r.data.experience]] : [])];
  return (
    <dialog ref={box} aria-labelledby="enquiry-name" onClose={() => box.current && !box.current.open && close()} onClick={(e) => e.target === box.current && close()} className="modal">
      <div className="p-5 sm:p-8">
        <div className="flex items-start gap-4"><Face r={r} className="size-14 text-[1.4rem]" /><div className="min-w-0 flex-1"><h2 id="enquiry-name" className="font-serif text-[1.6rem] leading-tight font-extrabold break-words text-navy">{nameOf(r)}</h2><p className="mt-1.5 flex flex-wrap gap-2"><Mark r={r} /><Kind r={r} /></p></div>
          <button type="button" autoFocus onClick={close} aria-label="Close" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-[#f3f1fb] text-navy hover:bg-[#fdf0cf]"><X className="size-5" /></button></div>
        {r.data ? (<>
          <dl className="mt-6 grid gap-x-6 gap-y-4 rounded-2xl bg-[#f7f6fc] p-5 sm:grid-cols-2">{facts.map(([k, v]) => <div key={k} className="min-w-0"><dt className="text-[0.92rem] font-semibold">{k}</dt><dd className="font-bold break-words text-navy">{v}</dd></div>)}</dl>
          <h3 className="mt-6 font-bold text-navy">Message</h3>
          <p className="mt-2 rounded-xl border-l-4 border-gold-2 bg-[#fffaf0] p-4 text-[1.05rem] font-medium break-words whitespace-pre-line">{r.data.message || "No message"}</p>
          <div className="mt-5 flex flex-wrap gap-2.5"><a href={`tel:${r.data.mobile}`} className="btn btn-gold !min-h-11 !px-5"><Phone className="size-4" />Call</a><a href={wa(r.data.mobile)} target="_blank" rel="noopener noreferrer" className="btn btn-line !min-h-11 !px-5"><BrandIcon name="whatsapp" className="size-4 text-[#168a3a]" />WhatsApp</a>{r.data.email && <a href={`mailto:${r.data.email}`} className="btn btn-line !min-h-11 !px-5"><Mail className="size-4 text-gold" />Email</a>}</div>
        </>) : <p className="mt-5 font-semibold text-[#b02a20]">This enquiry cannot be opened. APP_SECRET on the server has changed since it was saved.</p>}
        <div className="mt-7 flex flex-wrap items-end justify-between gap-4 border-t border-[#ececf6] pt-5">
          <div><p className="mb-2 font-bold text-navy">Mark as</p><div role="group" aria-label="Mark as" className="flex flex-wrap gap-2">{Object.entries(enquiryMarks).map(([k, text]) => <button key={k} type="button" disabled={busy} aria-pressed={r.status === k} onClick={() => r.status !== k && set(k)} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 font-bold transition disabled:opacity-60 ${r.status === k ? "bg-navy text-white" : "border border-[#dcd9ef] bg-white text-navy hover:border-gold"}`}>{r.status === k && <Check className="size-4 text-gold-2" />}{text}</button>)}</div></div>
          <ActionButton action={remove} fields={{ id: r.id }} confirm="Delete for good?" className="btn !min-h-11 border border-[#e6b9b5] bg-white !px-5 text-[#b02a20] hover:bg-[#fdf1f0]">Delete</ActionButton>
        </div>
        <p role="status" className="font-semibold text-[#b02a20]">{problem && <span className="mt-3 block">{problem}</span>}</p>
      </div>
    </dialog>
  );
}
