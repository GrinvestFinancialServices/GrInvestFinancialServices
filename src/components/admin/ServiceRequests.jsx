"use client";

import { Download, Mail, Phone, Star } from "lucide-react";
import BrandIcon from "@/components/BrandIcons";
import { icons } from "@/components/icons";
import { feedbackQuestions, findDesk, requestMarks } from "@/lib/service-desk";
import { ActionButton } from "./Form";
import { Badge, when } from "./Parts";

const looks = { new: "warn", progress: "draft", waiting: "warn", done: "approved", cancelled: "rejected" }, small = "btn btn-line !min-h-10 !px-4";
const says = { new: "we received your service request.", progress: "we are working on your service request.", waiting: "we need something from you for your service request.", done: "your service request is completed.", cancelled: "your service request is closed." };
function wa(r) {
  const d = r.contact.mobile.replace(/\D/g, "").replace(/^0(?=\d{10}$)/, ""), text = `Hello ${r.contact.name}, this is GRINVEST Financial Services: ${says[r.status]}\n${findDesk(r.service)?.name}\nService Request ID: ${r.ref}${r.link && !r.feedback ? `\nHow was our service? ${r.link}` : ""}`;
  return `https://wa.me/${d.length === 10 ? `91${d}` : d}?text=${encodeURIComponent(text)}`;
}

export default function ServiceRequests({ items, change, remove }) {
  return (
    <ul className="grid gap-4 xl:grid-cols-2">{items.map((r) => { const s = findDesk(r.service), Icon = icons[s?.icon || "help"], closed = ["done", "cancelled"].includes(r.status); return (
      <li key={r.id} className="flex min-w-0 flex-col rounded-2xl border border-[#e4e3f0] bg-white p-5 shadow-card md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><p className="flex items-center gap-2.5 text-[1.2rem] font-extrabold text-navy"><Icon className="size-5 shrink-0 text-gold" />{s?.name || r.service}</p><p className="mt-0.5 font-medium tabular-nums">{r.ref}, {when(r.at)}</p></div><Badge look={looks[r.status]}>{requestMarks[r.status]}</Badge></div>
        {r.contact ? (<>
          <p className="mt-4 text-[1.1rem] font-extrabold break-words text-navy">{r.contact.name}</p>
          <p className="font-medium break-words">{r.contact.mobile}{r.contact.email && `, ${r.contact.email} (${r.verified ? "verified" : "not verified"})`}</p>
          <dl className="mt-4 divide-y divide-[#ececf6] rounded-xl border border-[#ececf6] px-4">{r.details.map(([l, v]) => <div key={l} className="grid gap-x-4 py-2 sm:grid-cols-[1fr_1.2fr]"><dt className="font-medium">{l}</dt><dd className="font-bold break-words whitespace-pre-line text-navy">{v}</dd></div>)}</dl>
          {r.files.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{r.files.map((f) => <a key={f.id} href={`/admin/service-requests/file/${f.id}`} download className={`${small} max-w-full`}><Download className="size-4 shrink-0 text-gold" /><span className="truncate">{f.name || "Document"}</span></a>)}</div>}
          {r.feedback && <div className="mt-4 rounded-xl border-l-4 border-gold-2 bg-[#fffaf0] p-4"><p className="flex items-center gap-2 font-extrabold text-navy"><Star className="size-4 text-gold" /> Feedback</p><ul className="mt-1.5 font-medium">{feedbackQuestions.map(([k, q]) => <li key={k}>{q} <b className="text-navy">{r.feedback[k]}</b></li>)}</ul>{r.feedback.comment && <p className="mt-2 break-words whitespace-pre-line">“{r.feedback.comment}”</p>}</div>}
          <div className="mt-4 flex flex-wrap gap-2"><a href={`tel:${r.contact.mobile}`} className={small}><Phone className="size-4 text-gold" />Call</a><a href={wa(r)} target="_blank" rel="noopener noreferrer" className={small}><BrandIcon name="whatsapp" className="size-4 text-[#168a3a]" />{r.link && !r.feedback ? "Ask for feedback" : "Tell on WhatsApp"}</a>{r.contact.email && <a href={`mailto:${r.contact.email}?subject=${encodeURIComponent(`Service request ${r.ref}`)}`} className={small}><Mail className="size-4 text-gold" />Email</a>}</div>
        </>) : <p className="mt-4 font-semibold text-[#b02a20]">This request cannot be opened. APP_SECRET on the server has changed since it was saved.</p>}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">{Object.entries(requestMarks).filter(([k]) => k !== r.status && k !== "new").map(([k, l]) => <ActionButton key={k} action={change} fields={{ id: r.id, status: k }} confirm={k === "cancelled" ? "Cancel this request?" : undefined} className={k === "done" ? "btn btn-navy !min-h-10 !px-4" : small}>{closed && k === "progress" ? "Open again" : l}</ActionButton>)}
          {closed && <ActionButton action={remove} fields={{ id: r.id }} confirm="Delete it with its documents for good?" className="btn !min-h-10 border border-[#e6b9b5] bg-white !px-4 text-[#b02a20]">Delete</ActionButton>}</div>
      </li>); })}</ul>
  );
}
