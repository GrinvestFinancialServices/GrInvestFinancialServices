"use client";

import { useState } from "react";
import { BadgeCheck, LockKeyhole } from "lucide-react";
import { Field } from "./ContactForm";
import { useSite } from "./SiteProvider";

export const callDesk = async (path, method = "GET", body) => {
  const res = await fetch(`/api/service-centre${path}`, { method, cache: "no-store", signal: AbortSignal.timeout(45_000), ...(body instanceof FormData ? { body } : body && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }) });
  return { status: res.status, ok: res.ok, ...(await res.json().catch(() => ({}))) };
};
const texts = {
  invalid: "Please enter a valid email address or mobile number.", too_many: "Too many attempts. Please try again later, or call us.", wrong: "This code is not correct. Please check it and try again.",
  expired: "This code has expired. Please ask for a new one.", off: "Codes by email are not available right now. You can still send your request.",
};
const failed = "This did not work. Please try again in a moment.";

/** Email check with a code. `onChange` loads the new state after signing in or out. It is not a <form>, because it can stand inside one. */
export default function ServiceAccess({ state, onChange, children }) {
  const site = useSite(), [id, setId] = useState(""), [code, setCode] = useState(""), [sent, setSent] = useState(""), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const run = async (body, then) => {
    if (busy) return;
    setBusy(true); setError("");
    try { const r = await callDesk("/access", "POST", body); if (r.ok) await then(); else setError(texts[r.error] || failed); } catch { setError(failed); }
    setBusy(false);
  };
  const start = () => run({ action: "start", id }, () => { setSent(id.trim()); setCode(""); }), confirm = () => run({ action: "confirm", code }, async () => { await onChange(); setSent(""); setCode(""); });
  const enter = (go) => (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } };
  // While the state loads, the panel already has its usual size, so the form below does not jump.
  if (state?.email) return (
    <div className="rounded-2xl border border-[#bfe6cb] bg-[#f1fbf4] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><p className="flex min-w-0 items-center gap-2.5 font-bold text-navy"><BadgeCheck className="size-6 shrink-0 text-[#168a3a]" /><span className="min-w-0 break-words">Verified: {state.email}</span></p>
        <button type="button" disabled={busy} onClick={() => run({ action: "end" }, onChange)} className="min-h-11 cursor-pointer font-bold text-navy underline underline-offset-4 hover:text-gold">Sign out</button></div>
      {children}<p role="alert" className="font-semibold text-[#b02a20]">{error}</p>
    </div>
  );
  if (state && !state.mail) return <p className="rounded-2xl border border-[#e4e3f0] bg-white/70 px-5 py-4 font-medium">Saved forms and document upload are not available at the moment. You can send your request now, or email us at <a href={`mailto:${site.email}`} className="font-bold text-navy underline underline-offset-2">{site.email}</a>.</p>;
  return (
    <div className="rounded-2xl border border-[#e4e3f0] bg-[#fbfaff] p-5">
      <p className="flex items-center gap-2.5 text-[1.08rem] font-extrabold text-navy"><LockKeyhole className="size-5 shrink-0 text-gold" /> Verify your email <span className="font-medium text-ink">(optional)</span></p>
      <p className="mt-1.5 font-medium">With a verified email you can save a form and finish it later, attach documents, and fill in the details from your last request.</p>
      {sent ? (<>
        <p role="status" className="mt-4 rounded-xl bg-[#fdf0cf] px-4 py-3 font-semibold text-navy">{sent.includes("@") ? `We sent a 6-digit code to ${sent}.` : "If this mobile number is known from a verified request, a code is on its way to the email address of that request."} It works for 10 minutes.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end"><Field name="access-code" label="Code">{(p) => <input {...p} type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={7} value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={enter(confirm)} />}</Field>
          <button type="button" disabled={busy} onClick={confirm} className="btn btn-navy !min-h-[3.2rem] disabled:opacity-60">Check the Code</button><button type="button" onClick={() => { setSent(""); setError(""); }} className="btn btn-line !min-h-[3.2rem]">Back</button></div>
      </>) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end"><Field name="access-id" label="Email or registered mobile number">{(p) => <input {...p} type="text" inputMode="email" autoComplete="email" maxLength={120} value={id} onChange={(e) => setId(e.target.value)} onKeyDown={enter(start)} />}</Field>
          <button type="button" disabled={busy || !state} onClick={start} className="btn btn-navy !min-h-[3.2rem] disabled:opacity-60">{busy ? "Please wait…" : "Send Me a Code"}</button></div>
      )}
      <p role="alert" className={error ? "mt-3 font-semibold text-[#b02a20]" : "sr-only"}>{error}</p>
    </div>
  );
}
