"use client";

import { useState } from "react";
import { CalendarDays, Check, Mail, Phone, X } from "lucide-react";
import BrandIcon from "@/components/BrandIcons";
import { bookingMarks, dayText, slotText, topics, weekdays } from "@/lib/booking";
import { ActionButton, ActionForm } from "./Form";
import { Badge, when } from "./Parts";
import { box } from "./box";

const looks = { requested: "warn", confirmed: "approved", done: "draft", declined: "rejected", cancelled: "rejected" };
const messages = {
  requested: "we received your appointment request.", confirmed: "your consultation is confirmed.", declined: "we cannot offer this time. Would another time suit you?", cancelled: "your consultation is cancelled. Would you like another time?", done: "thank you for talking with us.",
};
function wa(r, reminder) {
  const d = r.data.mobile.replace(/\D/g, "").replace(/^0(?=\d{10}$)/, ""), text = `Hello ${r.data.name}, this is GRINVEST Financial Services: ${reminder ? "a reminder of your consultation." : messages[r.status]}\n${topics[r.topic]}\n${dayText(r.day)}, ${slotText(r.slot)}\nReference: ${r.ref}`;
  return `https://wa.me/${d.length === 10 ? `91${d}` : d}?text=${encodeURIComponent(text)}`;
}
const small = "btn btn-line !min-h-10 !px-4";

export default function Appointments({ items, change, remove }) {
  const [move, setMove] = useState(null);
  return (
    <ul className="grid gap-4 xl:grid-cols-2">{items.map((r) => { const open = ["requested", "confirmed"].includes(r.status); return (
      <li key={r.id} className="flex flex-col rounded-2xl border border-[#e4e3f0] bg-white p-5 shadow-card md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="flex items-center gap-2 text-[1.2rem] font-extrabold text-navy"><CalendarDays className="size-5 text-gold" />{dayText(r.day)}, {slotText(r.slot)}</p><p className="mt-0.5 font-semibold">{topics[r.topic]}</p></div><Badge look={looks[r.status]}>{bookingMarks[r.status]}</Badge></div>
        {r.data ? (<>
          <p className="mt-4 text-[1.1rem] font-extrabold break-words text-navy">{r.data.name}</p>
          <p className="font-medium break-words">{r.data.mobile}{r.data.email && `, ${r.data.email}`}</p>
          {r.data.message && <p className="mt-3 rounded-xl border-l-4 border-gold-2 bg-[#fffaf0] p-3.5 font-medium break-words whitespace-pre-line">{r.data.message}</p>}
          <p className="mt-3 text-[0.92rem] font-medium">{r.ref}, sent {when(r.at)}</p>
          <div className="mt-4 flex flex-wrap gap-2"><a href={`tel:${r.data.mobile}`} className={small}><Phone className="size-4 text-gold" />Call</a><a href={wa(r)} target="_blank" rel="noopener noreferrer" className={small}><BrandIcon name="whatsapp" className="size-4 text-[#168a3a]" />Tell on WhatsApp</a>{r.status === "confirmed" && <a href={wa(r, true)} target="_blank" rel="noopener noreferrer" className={small}><BrandIcon name="whatsapp" className="size-4 text-[#168a3a]" />Send reminder</a>}{r.data.email && <a href={`mailto:${r.data.email}`} className={small}><Mail className="size-4 text-gold" />Email</a>}</div>
        </>) : <p className="mt-4 font-semibold text-[#b02a20]">This appointment cannot be opened. APP_SECRET on the server has changed since it was saved.</p>}
        <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-[#ececf6] pt-4 max-md:mt-4 md:[&]:mt-5">
          {r.status === "requested" && <><ActionButton action={change} fields={{ id: r.id, status: "confirmed" }} className="btn btn-gold !min-h-10 !px-4"><Check className="size-4" /> Confirm</ActionButton><ActionButton action={change} fields={{ id: r.id, status: "declined" }} confirm="Decline this request?"><X className="size-4 text-[#b02a20]" /> Decline</ActionButton></>}
          {r.status === "confirmed" && <><ActionButton action={change} fields={{ id: r.id, status: "done" }} className="btn btn-navy !min-h-10 !px-4"><Check className="size-4" /> Done</ActionButton><ActionButton action={change} fields={{ id: r.id, status: "cancelled" }} confirm="Cancel this appointment?">Cancel it</ActionButton></>}
          {open && <button type="button" aria-expanded={move === r.id} onClick={() => setMove(move === r.id ? null : r.id)} className={small}>Change time</button>}
          {!open && <ActionButton action={remove} fields={{ id: r.id }} confirm="Delete for good?" className="btn !min-h-10 border border-[#e6b9b5] bg-white !px-4 text-[#b02a20]">Delete</ActionButton>}
        </div>
        {move === r.id && <ActionForm action={change} submit="Move and confirm" className="mt-4 rounded-xl bg-[#f7f6fc] p-4" onDone={() => setMove(null)}><input type="hidden" name="id" value={r.id} /><div className="grid gap-3 sm:grid-cols-2"><label><b className="text-navy">New date</b><input type="date" name="day" defaultValue={r.day} required className={box} /></label><label><b className="text-navy">New time</b><input type="time" name="slot" defaultValue={r.slot} step="300" required className={box} /></label></div></ActionForm>}
      </li>); })}</ul>
  );
}

export function BookingTimes({ value: v, action }) {
  return (
    <ActionForm action={action}>
      <label className="flex cursor-pointer items-start gap-3"><input type="checkbox" name="on" defaultChecked={v.on} className="mt-1 size-5 accent-gold" /><span><b className="text-navy">Visitors can book online</b><span className="block text-[0.92rem]">When it is off, the page shows the enquiry form.</span></span></label>
      <fieldset className="mt-5"><legend className="font-bold text-navy">Weekdays</legend><div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">{weekdays.map((d, i) => <label key={d} className="flex min-h-9 cursor-pointer items-center gap-2 font-semibold"><input type="checkbox" name="days" value={i} defaultChecked={v.days.includes(i)} className="size-5 accent-gold" />{d}</label>)}</div></fieldset>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <label><b className="text-navy">From</b><input type="time" name="start" defaultValue={v.start} required className={box} /></label><label><b className="text-navy">Until</b><input type="time" name="end" defaultValue={v.end} required className={box} /></label>
        <label><b className="text-navy">Length</b><select name="minutes" defaultValue={v.minutes} className={box}>{[15, 20, 30, 45, 60].map((m) => <option key={m} value={m}>{m} minutes</option>)}</select></label>
        <label><b className="text-navy">Notice (hours)</b><input type="number" name="notice" min="0" max="168" defaultValue={v.notice} required className={box} /></label><label><b className="text-navy">Days ahead</b><input type="number" name="ahead" min="1" max="90" defaultValue={v.ahead} required className={box} /></label>
      </div>
      <label className="mt-5 block"><b className="text-navy">Closed dates</b><textarea name="off" rows={3} defaultValue={v.off.join("\n")} placeholder="2027-01-26" className={box} /><span className="mt-1 block text-[0.92rem]">One date in each line, as year-month-day.</span></label>
    </ActionForm>
  );
}
