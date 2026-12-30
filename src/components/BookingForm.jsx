"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, CalendarCheck, LoaderCircle } from "lucide-react";
import BrandIcon from "./BrandIcons";
import ContactForm, { Field } from "./ContactForm";
import { useSite } from "./SiteProvider";
import { checkBooking, dayText, slotText, topics } from "@/lib/booking";
import { limits } from "@/lib/enquiry";
import { waLink } from "@/lib/whatsapp";

const chip = (on) => `min-h-11 cursor-pointer rounded-xl border px-3.5 text-[0.95rem] font-bold transition ${on ? "border-navy bg-navy text-white" : "border-[#dcd9ef] bg-white text-navy hover:border-gold"}`;

/** Choose a topic, a day and a free time, then leave the contact details. /book?topic=corporate chooses the topic. */
export default function BookingForm({ closed }) {
  const site = useSite(), form = useRef(null);
  const [times, setTimes] = useState(null), [topic, setTopic] = useState(""), [day, setDay] = useState(""), [slot, setSlot] = useState("");
  const [errors, setErrors] = useState({}), [state, setState] = useState("idle"), [done, setDone] = useState(null);

  const load = async () => {
    try {
      const res = await fetch("/api/appointments", { signal: AbortSignal.timeout(20_000) });
      if (!res.ok) throw new Error(String(res.status));
      setTimes(await res.json());
    } catch { setTimes({ failed: true, days: [] }); }
  };
  useEffect(() => { const t = new URLSearchParams(location.search).get("topic"); if (t && Object.hasOwn(topics, t)) setTopic(t); load(); }, []);

  async function submit(e) {
    e.preventDefault();
    if (state === "sending") return;
    const f = new FormData(e.currentTarget), values = { ...Object.fromEntries(f), topic, day, slot, consent: f.get("consent") === "on" }, { errors: found } = checkBooking(values);
    setErrors(found);
    if (Object.keys(found).length) { setState("idle"); return form.current.querySelector(`[data-field="${Object.keys(found).find((k) => ["topic", "day", "slot"].includes(k)) || Object.keys(found)[0]}"]`)?.scrollIntoView({ block: "center" }); }
    setState("sending");
    try {
      const res = await fetch("/api/appointments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values), signal: AbortSignal.timeout(30_000) }), out = await res.json().catch(() => ({}));
      if (res.ok) return setDone({ ref: out.ref, day, slot, topic });
      if (res.status === 409) { setSlot(""); await load(); return setState("taken"); }
      if (res.status === 422 && out.errors) { setErrors(out.errors); return setState("idle"); }
      setState(res.status === 429 ? "busy" : "failed");
    } catch { setState("failed"); }
  }

  if (done) return (
    <div role="status" className="grid min-h-[24rem] place-content-center justify-items-center text-center">
      <CalendarCheck className="size-14 text-[#1fa34a]" strokeWidth={1.6} />
      <h2 className="mt-4 font-serif text-[1.7rem] font-extrabold text-navy">Your request is with us</h2>
      <p className="mt-2 text-[1.1rem] font-bold text-navy">{topics[done.topic]}<br />{dayText(done.day)}, {slotText(done.slot)}</p>
      <p className="mt-3 max-w-[26rem] text-[1.03rem] leading-relaxed font-medium">We keep this time for you. The GRINVEST team will confirm it by phone, WhatsApp or email.</p>
      {done.ref && <p className="mt-4 rounded-xl bg-[#fdf0cf] px-5 py-2.5 font-bold text-navy">Your reference: {done.ref}</p>}
      <a href={waLink(site, `Hi GRINVEST, I requested an appointment on your website: ${topics[done.topic]}, ${dayText(done.day)}, ${slotText(done.slot)}. Reference: ${done.ref}.`)} target="_blank" rel="noopener noreferrer" className="btn btn-gold mt-6"><BrandIcon name="whatsapp" className="size-4" /> Continue on WhatsApp</a>
    </div>
  );
  if (!times) return <p role="status" className="grid min-h-[24rem] place-content-center justify-items-center gap-3 font-semibold"><LoaderCircle className="size-8 animate-spin text-gold" /> Loading the free times…</p>;
  if (!times.days.length) return <><p className="mb-6 rounded-xl bg-[#fffaf0] px-5 py-4 font-semibold">{times.failed || times.on ? "There is no free time to choose right now. Please send us your details, and we will arrange a time with you." : closed}</p><ContactForm /></>;

  const slots = times.days.find(([d]) => d === day)?.[1] || [], problem = (k) => errors[k] && <p role="alert" className="mt-2 text-[0.88rem] font-semibold text-[#b02a20]">{errors[k]}</p>;
  return (
    <form ref={form} onSubmit={submit} noValidate className="grid gap-7">
      <fieldset data-field="topic"><legend className="text-[1.1rem] font-extrabold text-navy">1. What would you like to talk about?</legend>
        <div className="mt-3 flex flex-wrap gap-2">{Object.entries(topics).map(([k, t]) => <button key={k} type="button" aria-pressed={topic === k} onClick={() => setTopic(k)} className={chip(topic === k)}>{t}</button>)}</div>{problem("topic")}</fieldset>
      <fieldset data-field="day" className="min-w-0"><legend className="text-[1.1rem] font-extrabold text-navy">2. Choose a date</legend>
        <div className="mt-3 grid max-h-[15.5rem] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3" tabIndex={-1}>{times.days.map(([d]) => <button key={d} type="button" aria-pressed={day === d} onClick={() => { setDay(d); setSlot(""); }} className={chip(day === d)}>{dayText(d)}</button>)}</div>{problem("day")}</fieldset>
      <fieldset data-field="slot"><legend className="text-[1.1rem] font-extrabold text-navy">3. Choose a time <span className="text-[0.92rem] font-medium text-ink">(Indian time, {times.minutes} minutes)</span></legend>
        {day ? <div className="mt-3 flex flex-wrap gap-2">{slots.map((t) => <button key={t} type="button" aria-pressed={slot === t} onClick={() => setSlot(t)} className={chip(slot === t)}>{slotText(t)}</button>)}</div> : <p className="mt-2 font-medium">Please choose a date first.</p>}{problem("slot")}</fieldset>
      <fieldset><legend className="text-[1.1rem] font-extrabold text-navy">4. Your details</legend>
        <div className="mt-3 grid gap-5 sm:grid-cols-2">
          <div data-field="name"><Field name="name" label="Your name" error={errors.name}>{(p) => <input {...p} type="text" autoComplete="name" maxLength={limits.name} required />}</Field></div>
          <div data-field="mobile"><Field name="mobile" label="Mobile number" error={errors.mobile}>{(p) => <input {...p} type="tel" inputMode="tel" autoComplete="tel" maxLength={limits.mobile} required />}</Field></div>
          <div data-field="email" className="sm:col-span-2"><Field name="email" label="Email" optional error={errors.email}>{(p) => <input {...p} type="email" autoComplete="email" maxLength={limits.email} />}</Field></div>
          <div data-field="message" className="sm:col-span-2"><Field name="message" label="Message" optional error={errors.message}>{(p) => <textarea {...p} rows={3} maxLength={limits.message} placeholder="Is there anything we should know before the call?" />}</Field></div>
        </div></fieldset>
      <div className="hidden" aria-hidden="true"><label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div data-field="consent"><label className="flex items-start gap-3 text-[0.95rem] leading-relaxed font-medium"><input type="checkbox" name="consent" required aria-invalid={Boolean(errors.consent)} className="mt-1 size-4.5 shrink-0 accent-gold" /><span>I agree that GRINVEST may contact me about this appointment, as described in the <Link href="/privacy-policy" className="font-bold text-navy underline underline-offset-2 hover:text-gold">Privacy Policy</Link>.</span></label>{problem("consent")}</div>
      <div><button type="submit" disabled={state === "sending"} className="btn btn-gold !min-h-12 !text-[1.06rem] disabled:opacity-70 max-sm:w-full">{state === "sending" ? "Sending…" : <>Request This Appointment <ArrowRight className="go size-4" /></>}</button>
        <p role="alert" className="text-[0.95rem] font-semibold text-[#b02a20]">{state === "taken" && <span className="mt-4 block">Somebody has just taken this time. Please choose another one.</span>}{state === "busy" && <span className="mt-4 block">Too many requests in a short time. Please try again later, or call us.</span>}{state === "failed" && <span className="mt-4 block">Your request could not be sent. Please try again, or email <a href={`mailto:${site.email}`} className="underline">{site.email}</a>.</span>}</p></div>
    </form>
  );
}
