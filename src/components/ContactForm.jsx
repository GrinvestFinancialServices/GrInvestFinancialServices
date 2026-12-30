"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { ArrowRight, ChevronDown, CircleCheck } from "lucide-react";
import { careerExperience, careerRoles, checkEnquiry, choices, corporateServices, employeeRanges, enquiryServices, limits } from "@/lib/enquiry";
import { useSite } from "./SiteProvider";
import BrandIcon from "./BrandIcons";
import { waLink } from "@/lib/whatsapp";

const box = "block min-h-[3.2rem] w-full rounded-xl border bg-white px-4 py-3 text-[1rem] font-medium text-navy transition placeholder:text-[#6d7192] hover:border-gold-2 focus:border-gold focus:outline-2 focus:outline-offset-0 focus:outline-gold/40";

export function Field({ name, label, optional, error, children }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-[0.95rem] font-bold text-navy">{label}{optional && <span className="font-medium text-ink"> (optional)</span>}</label>
      <div className="relative mt-1.5">{children({ id, name, "aria-invalid": Boolean(error), "aria-describedby": error ? `${id}-error` : undefined, className: `${box} ${error ? "border-[#c0362c]" : "border-[#d9d8ea]"}` })}</div>
      {error && <p id={`${id}-error`} className="mt-1.5 text-[0.88rem] font-semibold text-[#b02a20]">{error}</p>}
    </div>
  );
}

function Choice({ name, label, options, error, ...rest }) {
  return (
    <Field name={name} label={label} error={error}>
      {(p) => <><select {...p} {...rest} className={`${p.className} cursor-pointer appearance-none pr-11`} required><option value="" disabled>Please choose</option>{options.map((s) => <option key={s}>{s}</option>)}</select><ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-gold" /></>}
    </Field>
  );
}

/** The enquiry form. `kind` is general, corporate (with company details) or career (to join the team). */
export default function ContactForm({ service = "", kind = "general" }) {
  const site = useSite(), corporate = kind === "corporate", career = kind === "career";
  const form = useRef(null);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState("idle"); // idle | sending | sent | failed | busy
  const [lead, setLead] = useState("");

  const showErrors = (list) => {
    setErrors(list);
    setState("idle");
    // Centre the field so the sticky menu does not cover it.
    const field = form.current?.elements[Object.keys(list)[0]];
    field?.focus({ preventScroll: true });
    field?.scrollIntoView({ block: "center" });
  };

  async function submit(e) {
    e.preventDefault();
    if (state === "sending") return;
    const f = new FormData(e.currentTarget);
    const values = { ...Object.fromEntries(f), kind, consent: f.get("consent") === "on" };
    const { errors: found } = checkEnquiry(values, site.offer);
    if (Object.keys(found).length) return showErrors(found);
    setErrors({});
    setState("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values), signal: AbortSignal.timeout(30_000),
      });
      const out = await res.json().catch(() => ({}));
      if (res.ok) { setLead(out.ref || ""); return setState("sent"); }
      if (res.status === 422 && out.errors) return showErrors(out.errors);
      setState(res.status === 429 ? "busy" : "failed");
    } catch {
      setState("failed");
    }
  }

  if (state === "sent") {
    return (
      <div role="status" data-sent className="grid h-full min-h-[22rem] place-content-center justify-items-center text-center">
        <CircleCheck className="size-14 text-[#1fa34a]" strokeWidth={1.6} />
        <p className="mt-4 font-serif text-[1.7rem] font-extrabold text-navy">Thank you!</p>
        <p className="mt-2 max-w-[24rem] text-[1.05rem] leading-relaxed font-medium">{career ? "We have received your registration. The GRINVEST team will call you to talk about the next steps." : "We have received your enquiry. The GRINVEST team will get in touch with you."}</p>
        {lead && <p className="mt-4 rounded-xl bg-[#fdf0cf] px-5 py-2.5 font-bold text-navy">Your reference: {lead}</p>}
        <div className="mt-6 flex flex-wrap justify-center gap-3">{lead && <a href={waLink(site, `Hi GRINVEST, I sent ${career ? "a registration" : "an enquiry"} on your website. My reference is ${lead}.`)} target="_blank" rel="noopener noreferrer" className="btn btn-gold"><BrandIcon name="whatsapp" className="size-4" /> Continue on WhatsApp</a>}
        <button type="button" onClick={() => setState("idle")} className="btn btn-line">{career ? "Register someone else" : "Send another enquiry"}</button></div>
      </div>
    );
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
      {corporate && <Field name="company" label="Company name" error={errors.company}>{(p) => <input {...p} type="text" autoComplete="organization" maxLength={limits.company} required />}</Field>}
      <Field name="name" label={corporate ? "Contact person" : "Your name"} error={errors.name}>{(p) => <input {...p} type="text" autoComplete="name" maxLength={limits.name} required />}</Field>
      <Field name="mobile" label="Mobile number" error={errors.mobile}>{(p) => <input {...p} type="tel" inputMode="tel" autoComplete="tel" maxLength={limits.mobile} required />}</Field>
      <Field name="email" label="Email" optional={!corporate && !career} error={errors.email}>{(p) => <input {...p} type="email" autoComplete="email" maxLength={limits.email} />}</Field>
      {corporate && <Choice name="employees" label="Number of employees" options={employeeRanges} defaultValue="" error={errors.employees} />}
      {career && <Field name="city" label="City" error={errors.city}>{(p) => <input {...p} type="text" autoComplete="address-level2" maxLength={limits.city} required />}</Field>}
      {career && <Choice name="experience" label="Work experience" options={careerExperience} defaultValue="" error={errors.experience} />}
      <Choice name="service" label={career ? "I want to join as" : "Interested in"} options={corporate ? corporateServices : career ? Object.values(careerRoles) : choices(enquiryServices, site.offer)} defaultValue={service} error={errors.service} />
      <div className="sm:col-span-2">
        <Field name="message" label="Message" optional error={errors.message}>{(p) => <textarea {...p} rows={4} maxLength={limits.message} placeholder={career ? "Tell us a little about yourself." : "How can we help you?"} />}</Field>
        <p className="mt-2 text-[0.88rem] font-medium">Please do not share your PAN, Aadhaar, bank details or OTP here.</p>
      </div>
      <div className="hidden" aria-hidden="true"><label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="sm:col-span-2">
        <label className="flex items-start gap-3 text-[0.95rem] leading-relaxed font-medium">
          <input type="checkbox" name="consent" required aria-invalid={Boolean(errors.consent)} aria-describedby={errors.consent ? "consent-error" : undefined} className="mt-1 size-4.5 shrink-0 accent-gold" />
          <span>I agree that GRINVEST may contact me about this {career ? "registration" : "enquiry"}, as described in the <Link href="/privacy-policy" className="font-bold text-navy underline underline-offset-2 hover:text-gold">Privacy Policy</Link>.</span>
        </label>
        {errors.consent && <p id="consent-error" className="mt-1.5 text-[0.88rem] font-semibold text-[#b02a20]">{errors.consent}</p>}
      </div>
      <div className="sm:col-span-2">
        <button type="submit" disabled={state === "sending"} className="btn btn-gold !min-h-12 !text-[1.06rem] disabled:opacity-70 max-sm:w-full">{state === "sending" ? "Sending…" : <>{career ? "Register Now" : "Send Enquiry"} <ArrowRight className="go size-4" /></>}</button>
        <p role="alert" className="text-[0.95rem] font-semibold text-[#b02a20]">
          {(state === "failed" || state === "busy") && (
            <span className="mt-4 block">{state === "busy" ? "Too many enquiries in a short time. Please try again in a few minutes, or email " : "Your details could not be sent. Please email us at "}<a href={`mailto:${site.email}`} className="underline underline-offset-2">{site.email}</a>.</span>
          )}
        </p>
      </div>
    </form>
  );
}
