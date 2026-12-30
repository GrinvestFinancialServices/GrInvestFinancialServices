"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, CircleCheck, ClipboardCheck, FileText, Paperclip, Plus, Save, X } from "lucide-react";
import BrandIcon from "./BrandIcons";
import { Field } from "./ContactForm";
import { icons } from "./icons";
import { PdfButton } from "./ReportBar";
import ServiceAccess, { callDesk } from "./ServiceAccess";
import { useSite } from "./SiteProvider";
import { dayText } from "@/lib/booking";
import { limits } from "@/lib/enquiry";
import { ACTION_NOTE, MAX_SERVICES, PROOF_NOTE, checkRequest, fileLimits, findDesk, optionsOf, requestReport, services, shownFields } from "@/lib/service-desk";
import { waLink } from "@/lib/whatsapp";

const numeric = { amount: "decimal", units: "decimal", day: "numeric", years: "numeric", months: "numeric", share: "numeric", last4: "numeric" };
const upload = { size: "This file is larger than 4 MB. Please choose a smaller one.", type: "Please choose a PDF, JPG or PNG file.", many: `You can attach up to ${fileLimits.each} files to one service.`, too_many: "Too many files in a short time. Please try again later.", verify: "Your check has expired. Please verify your email again." };
const kb = (n) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1000))} KB`);

function Answer({ f, name, value, error, onChange, list }) {
  const wide = f.type === "area" ? "sm:col-span-2" : "";
  return (
    <div className={wide}><Field name={name} label={<>{f.label}{!f.optional && <span aria-hidden="true" className="text-[#b02a20]"> *</span>}</>} optional={f.optional} error={error}>{(p) => {
      const on = { ...p, value, onChange: (e) => onChange(e.target.value), required: !f.optional };
      if (f.type === "choice") return <><select {...on} className={`${p.className} cursor-pointer appearance-none pr-11`}><option value="">Please choose</option>{optionsOf(f).map((o) => <option key={o}>{o}</option>)}</select><ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-gold" /></>;
      if (f.type === "area") return <textarea {...on} rows={4} maxLength={f.max} />;
      return <><input {...on} type={{ date: "date", email: "email", mobile: "tel" }[f.type] || "text"} inputMode={numeric[f.type]} maxLength={f.type === "date" ? undefined : f.type === "last4" ? 4 : f.max || 160} autoComplete="off" list={list?.length ? `${p.id}-list` : undefined} className={`${p.className} ${f.type === "amount" ? "pl-9" : ""}`} />
        {f.type === "amount" && <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 font-bold text-navy">₹</span>}{list?.length > 0 && <datalist id={`${p.id}-list`}>{list.map((x) => <option key={x} value={x} />)}</datalist>}</>;
    }}</Field>{f.hint && !error && <p className="mt-1.5 text-[0.88rem] font-medium">{f.hint}</p>}</div>
  );
}

function Files({ service, state, reload }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), mine = state?.files?.filter((f) => f.service === service) || [];
  const act = async (go) => { setBusy(true); setError(""); try { const r = await go(); if (!r.ok) setError(upload[r.error] || "The file could not be sent. Please try again."); await reload(); } catch { setError("The file could not be sent. Please try again."); } setBusy(false); };
  const add = (e) => { const file = e.target.files[0]; e.target.value = ""; if (!file) return; if (file.size > fileLimits.size) return setError(upload.size); const f = new FormData(); f.set("service", service); f.set("file", file); act(() => callDesk("/files", "POST", f)); };
  if (!state?.mail) return null;
  if (!state.email) return <p className="mt-4 flex items-start gap-2.5 font-medium"><Paperclip className="mt-0.5 size-5 shrink-0 text-gold" /><span>To attach a document, please <a href="#verify" className="font-bold text-navy underline underline-offset-2 hover:text-gold">verify your email</a> first.</span></p>;
  return (
    <div className="mt-4">
      {mine.length > 0 && <ul className="mb-3 grid gap-2">{mine.map((f) => <li key={f.id} className="flex items-center gap-3 rounded-xl border border-[#e4e3f0] bg-white px-4 py-1.5"><FileText className="size-5 shrink-0 text-gold" /><span className="min-w-0 flex-1 font-semibold break-words text-navy">{f.name} <span className="font-medium text-ink">({kb(f.size)})</span></span><button type="button" disabled={busy} onClick={() => act(() => callDesk(`/files?id=${f.id}`, "DELETE"))} aria-label={`Remove ${f.name}`} className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-navy hover:bg-[#f0eefb]"><X className="size-5" /></button></li>)}</ul>}
      <label className={`btn btn-line focus-within:outline-2 focus-within:outline-gold ${busy || mine.length >= fileLimits.each ? "pointer-events-none opacity-60" : "cursor-pointer"}`}><Paperclip className="size-4 text-gold" /> {busy ? "Please wait…" : "Attach a document"}<input type="file" accept="application/pdf,image/jpeg,image/png" onChange={add} disabled={busy || mine.length >= fileLimits.each} className="sr-only" /></label>
      <p className="mt-2 text-[0.88rem] font-medium">PDF, JPG or PNG, up to 4 MB each. Files are stored encrypted, and only GRINVEST can open them.</p>
      <p role="alert" className="font-semibold text-[#b02a20]">{error}</p>
    </div>
  );
}

/** Forms for one or more services. `start` is the service of the page; every service keeps its own fields, checklist and request. */
export default function ServiceForm({ start }) {
  const site = useSite(), form = useRef(null), top = useRef(null);
  const [state, setState] = useState(null), [contact, setContact] = useState({ name: "", mobile: "", email: "" }), [chosen, setChosen] = useState([start]), [values, setValues] = useState({}), [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState({}), [phase, setPhase] = useState("idle"), [note, setNote] = useState(""), [done, setDone] = useState(null), [opened, setOpened] = useState(false);

  const resume = (d) => { setOpened(true); setChosen(d.services); setValues(d.values); setContact((c) => ({ ...c, name: d.contact.name || c.name, mobile: d.contact.mobile || c.mobile })); setErrors({}); setNote("Your saved form is open. Please check it and send it."); };
  const load = async () => {
    let s = { mail: false, email: null };
    try { const r = await callDesk(""); if (r.ok) s = r; } catch {}
    setState(s);
    // Saved details fill only the empty fields.
    if (s.email) setContact((c) => ({ email: s.email, name: c.name || s.profile?.name || "", mobile: c.mobile || s.profile?.mobile || "" })); else setContact((c) => ({ ...c }));
    return s;
  };
  useEffect(() => { load().then((s) => { if (s.draft && new URLSearchParams(location.search).has("resume")) resume(s.draft); }); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (slug, k, v) => { setValues((o) => ({ ...o, [slug]: { ...o[slug], [k]: v } })); setErrors(({ [`${slug}.${k}`]: _, ...rest }) => rest); };
  const person = (k) => ({ value: contact[k], onChange: (e) => { const v = e.target.value; setContact((c) => ({ ...c, [k]: v })); setErrors(({ [`contact.${k}`]: _, ...rest }) => rest); } });
  const showErrors = (list) => {
    setErrors(list); setPhase("idle");
    setTimeout(() => { const el = form.current?.querySelector("[aria-invalid=true]"); el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: "center" }); }, 0);
  };
  async function submit(e) {
    e.preventDefault();
    if (phase === "sending") return;
    const body = { contact, consent, website: form.current.elements.website.value, items: chosen.map((service) => ({ service, values: values[service] || {} })) }, { errors: found } = checkRequest(body);
    if (Object.keys(found).length) return showErrors(found);
    setErrors({}); setPhase("sending");
    try {
      const r = await callDesk("", "POST", body);
      if (r.ok) { setDone({ at: r.at, contact: { ...contact }, items: r.items }); return setTimeout(() => top.current?.scrollIntoView({ block: "center" }), 0); }
      if (r.status === 422 && r.errors) return showErrors(r.errors);
      setPhase(r.status === 429 ? "busy" : "failed");
    } catch { setPhase("failed"); }
  }
  const save = async () => {
    setNote("");
    try {
      const r = await callDesk("/draft", "POST", { contact, services: chosen, values });
      setNote(r.ok ? "Saved. Verify the same email on this page within 14 days to continue." : r.message || (r.status === 401 ? upload.verify : "The form could not be saved. Please try again."));
      if (r.status === 401) await load();
    } catch { setNote("The form could not be saved. Please try again."); }
  };
  const drop = async () => { try { await callDesk("/draft", "DELETE"); } catch {} setNote(""); await load(); };

  if (done?.items) {
    const names = done.items.map((x) => `${findDesk(x.service).name} (${x.ref})`), when = new Date(done.at).toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Kolkata" });
    return (
      <div ref={top} role="status" data-sent className="grid min-h-[24rem] place-content-center justify-items-center text-center">
        <CircleCheck className="size-14 text-[#1fa34a]" strokeWidth={1.6} />
        <h2 className="mt-4 font-serif text-[1.8rem] font-extrabold text-navy">We received your request</h2>
        <p className="mt-2 font-semibold">Submitted on {when}</p>
        <ul className="mt-5 grid w-full max-w-[32rem] gap-2.5">{done.items.map((x) => <li key={x.ref} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-xl bg-[#fdf0cf] px-5 py-3 text-left font-bold text-navy"><span>{findDesk(x.service).name}</span><span className="tabular-nums">{x.ref}</span></li>)}</ul>
        <p className="mt-5 max-w-[32rem] text-[1.03rem] leading-relaxed font-medium">The GRINVEST team will contact you about the next step.{done.contact.email && ` We are also sending a confirmation to ${done.contact.email}.`} {ACTION_NOTE}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3"><PdfButton kind="service" make={() => requestReport(done)}>Download Acknowledgement</PdfButton>
          <a href={waLink(site, `Hi GRINVEST, I sent a service request on your website: ${names.join(", ")}.`)} target="_blank" rel="noopener noreferrer" className="btn btn-line"><BrandIcon name="whatsapp" className="size-4 text-[#168a3a]" /> Get Help on WhatsApp</a>
          <Link href="/service-centre" className="btn btn-line">Back to Service Centre</Link></div>
      </div>
    );
  }
  const more = services.filter((s) => !chosen.includes(s.slug)), draft = !opened && state?.draft;
  return (
    <form ref={form} onSubmit={submit} noValidate className="grid gap-8">
      <div id="verify" className="scroll-mt-28"><ServiceAccess state={state} onChange={load}>
        {state?.profile && <p className="mt-2 font-medium">Your name, mobile number and folios from earlier requests are filled in or suggested below.</p>}
        {draft && <div className="mt-4 rounded-xl bg-white p-4"><p className="font-semibold text-navy">You have a saved form from {dayText(draft.at.slice(0, 10))}: {draft.services.map((x) => findDesk(x)?.name).join(", ")}</p><div className="mt-3 flex flex-wrap gap-3"><button type="button" onClick={() => resume(draft)} className="btn btn-gold !min-h-11">Continue It</button><button type="button" onClick={drop} className="btn btn-line !min-h-11">Delete It</button></div></div>}
      </ServiceAccess></div>

      <fieldset><legend className="text-[1.2rem] font-extrabold text-navy">Your details</legend><p className="mt-1 text-[0.92rem] font-medium">Fields with <span className="font-bold text-[#b02a20]">*</span> must be filled in.</p>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <Field name="contact-name" label={<>Client name<span aria-hidden="true" className="text-[#b02a20]"> *</span></>} error={errors["contact.name"]}>{(p) => <input {...p} {...person("name")} type="text" autoComplete="name" maxLength={limits.name} required />}</Field>
          <Field name="contact-mobile" label={<>Registered mobile number<span aria-hidden="true" className="text-[#b02a20]"> *</span></>} error={errors["contact.mobile"]}>{(p) => <input {...p} {...person("mobile")} type="tel" inputMode="tel" autoComplete="tel" maxLength={limits.mobile} required />}</Field>
          <div className="sm:col-span-2"><Field name="contact-email" label="Registered email address" optional={!state?.email} error={errors["contact.email"]}>{(p) => <input {...p} {...person("email")} type="email" autoComplete="email" maxLength={limits.email} readOnly={Boolean(state?.email)} />}</Field><p className="mt-1.5 text-[0.88rem] font-medium">{state?.email ? "This is your verified email." : "We send the confirmation to this address."}</p></div>
        </div></fieldset>

      {chosen.map((slug, i) => { const s = findDesk(slug), Icon = icons[s.icon], v = values[slug] || {}; return (
        <fieldset key={slug} data-service={slug} className="min-w-0 rounded-2xl border border-[#e4e3f0] bg-white/70 p-4 sm:p-6"><legend className="sr-only">{s.name}</legend>
          <div className="flex items-start gap-4"><span className="tile grid size-12 shrink-0 place-items-center rounded-xl"><Icon className="size-6" /></span><div className="min-w-0 flex-1"><h2 className="font-serif text-[1.4rem] leading-tight font-extrabold text-navy">{s.name}</h2><p className="mt-1.5 leading-relaxed font-medium">{s.guide}</p></div>
            {chosen.length > 1 && <button type="button" onClick={() => setChosen((c) => c.filter((x) => x !== slug))} aria-label={`Remove ${s.name}`} className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-navy hover:bg-[#f0eefb]"><X className="size-5" /></button>}</div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">{shownFields(s, v).map((f) => <Answer key={f.key} f={f} name={`${slug}-${f.key}`} value={v[f.key] ?? ""} error={errors[`${slug}.${f.key}`]} onChange={(x) => set(slug, f.key, x)} list={["folio", "scheme"].includes(f.key) ? state?.profile?.[f.key] : null} />)}</div>
          <details open={i === 0} className="group mt-6 rounded-xl bg-[#fffaf0]"><summary className="flex min-h-12 cursor-pointer items-center gap-2.5 px-4 font-bold text-navy sm:px-5"><ClipboardCheck className="size-5 shrink-0 text-gold" /><span className="flex-1">What you may need</span><ChevronDown aria-hidden="true" className="size-5 text-gold transition group-open:rotate-180" /></summary>
            <div className="px-4 pb-4 sm:px-5"><ul className="grid gap-2">{s.docs.map((d) => <li key={d} className="flex items-start gap-2.5 font-medium"><CircleCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-gold" /><span>{d}</span></li>)}</ul><p className="mt-3 text-[0.92rem] font-semibold text-navy">{PROOF_NOTE}</p></div></details>
          {s.upload && <Files service={slug} state={state} reload={load} />}
        </fieldset>); })}

      {chosen.length < MAX_SERVICES && <details className="group rounded-2xl border border-dashed border-[#cfcbe8] px-4 sm:px-5"><summary className="flex min-h-13 cursor-pointer items-center gap-2.5 font-bold text-navy"><Plus className="size-5 text-gold transition group-open:rotate-45" /> Add another service to this visit</summary>
        <div className="flex flex-wrap gap-2 pb-5">{more.map((s) => <button key={s.slug} type="button" onClick={() => setChosen((c) => [...c, s.slug])} className="min-h-11 cursor-pointer rounded-xl border border-[#dcd9ef] bg-white px-3.5 text-[0.95rem] font-bold text-navy hover:border-gold">{s.name}</button>)}</div></details>}

      <div className="hidden" aria-hidden="true"><label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div><label className="flex items-start gap-3 text-[0.95rem] leading-relaxed font-medium"><input type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); setErrors(({ consent: _, ...rest }) => rest); }} aria-invalid={Boolean(errors.consent)} className="mt-1 size-4.5 shrink-0 accent-gold" /><span>I agree that GRINVEST uses these details to help me with this request and contacts me about it, as described in the <Link href="/privacy-policy" className="font-bold text-navy underline underline-offset-2 hover:text-gold">Privacy Policy</Link>.</span></label>{errors.consent && <p role="alert" className="mt-2 text-[0.88rem] font-semibold text-[#b02a20]">{errors.consent}</p>}</div>
      <div>
        <div className="flex flex-wrap gap-3"><button type="submit" disabled={phase === "sending"} className="btn btn-gold !min-h-12 !text-[1.06rem] disabled:opacity-70 max-sm:w-full">{phase === "sending" ? "Sending…" : <>Submit Request <ArrowRight className="go size-4" /></>}</button>
          {state?.email && <button type="button" onClick={save} className="btn btn-line !min-h-12 max-sm:w-full"><Save className="size-4 text-gold" /> Save and Continue Later</button>}
          <Link href="/service-centre" className="btn btn-line !min-h-12 max-sm:w-full">Cancel</Link></div>
        <p role="status" className={note ? "mt-4 font-semibold text-navy" : "sr-only"}>{note}</p>
        <p role="alert" className="font-semibold text-[#b02a20]">{errors.items && <span className="mt-4 block">{errors.items}</span>}{phase === "busy" && <span className="mt-4 block">Too many requests in a short time. Please try again later, or call us.</span>}{phase === "failed" && <span className="mt-4 block">Your request could not be sent. Please try again, or email <a href={`mailto:${site.email}`} className="underline">{site.email}</a>.</span>}{Object.keys(errors).length > 0 && !errors.items && <span className="mt-4 block">Please check the marked fields.</span>}</p>
        <p className="mt-4 text-[0.92rem] leading-relaxed font-medium">Never enter passwords, PINs, OTPs, PAN, Aadhaar or full account numbers. {ACTION_NOTE}</p>
      </div>
    </form>
  );
}
