"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, ChevronDown, CircleCheck, Star } from "lucide-react";
import { Field } from "./ContactForm";
import { useSite } from "./SiteProvider";
import { checkReview, reviewLimits, topicsFor } from "@/lib/review";

export default function ReviewForm() {
  const form = useRef(null), topics = topicsFor(useSite().offer);
  const [rating, setRating] = useState(0), [hover, setHover] = useState(0);
  const [errors, setErrors] = useState({}), [state, setState] = useState("idle"); // idle | sending | sent | failed | busy

  const showErrors = (list) => {
    setErrors(list); setState("idle");
    let field = form.current?.elements[Object.keys(list)[0]];
    if (field instanceof RadioNodeList) field = field[0];
    field?.focus({ preventScroll: true }); field?.closest("fieldset, div")?.scrollIntoView({ block: "center" });
  };

  async function submit(e) {
    e.preventDefault();
    if (state === "sending") return;
    const f = new FormData(e.currentTarget), photo = f.get("photo"), { errors: found } = checkReview(Object.fromEntries(f), topics);
    if (photo?.size > reviewLimits.photo) found.photo = "Please choose a photo smaller than 3 MB.";
    if (f.get("consent") !== "on") found.consent = "Please tick this box so we can publish your review.";
    if (Object.keys(found).length) return showErrors(found);
    setErrors({}); setState("sending");
    try {
      const res = await fetch("/api/reviews", { method: "POST", body: f, signal: AbortSignal.timeout(60_000) });
      if (res.ok) return setState("sent");
      const out = await res.json().catch(() => ({}));
      if (out.errors) return showErrors(out.errors);
      setState(res.status === 429 ? "busy" : "failed");
    } catch { setState("failed"); }
  }

  if (state === "sent") return <div data-sent="" role="status" className="grid min-h-[22rem] place-content-center justify-items-center text-center"><CircleCheck className="size-14 text-[#1fa34a]" strokeWidth={1.6} /><p className="mt-4 font-serif text-[1.7rem] font-extrabold text-navy">Thank you!</p><p className="mt-2 max-w-[26rem] text-[1.05rem] leading-relaxed font-medium">We have received your review. Our team checks each review before it appears on the website.</p></div>;

  const show = hover || rating;
  return (
    <form ref={form} onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
      <fieldset className="sm:col-span-2" onMouseLeave={() => setHover(0)}>
        <legend className="text-[0.95rem] font-bold text-navy">Your rating</legend>
        <div className="mt-1.5 flex">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} onMouseEnter={() => setHover(n)} className="cursor-pointer rounded-lg p-1.5 has-focus-visible:outline-2 has-focus-visible:outline-gold">
              <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="sr-only" aria-describedby={errors.rating ? "rating-error" : undefined} />
              <span className="sr-only">{n} {n === 1 ? "star" : "stars"}</span><Star aria-hidden="true" className={`size-9 transition ${n <= show ? "fill-[#e59a12] text-[#e59a12]" : "text-[#8d90ad]"}`} strokeWidth={1.6} />
            </label>
          ))}
        </div>
        {errors.rating && <p id="rating-error" className="mt-1 text-[0.88rem] font-semibold text-[#b02a20]">{errors.rating}</p>}
      </fieldset>
      <Field name="name" label="Your name" error={errors.name}>{(p) => <input {...p} type="text" autoComplete="name" maxLength={reviewLimits.name} required />}</Field>
      <Field name="role" label="Your work or designation" optional error={errors.role}>{(p) => <input {...p} type="text" autoComplete="organization-title" maxLength={reviewLimits.role} placeholder="e.g. Teacher, Delhi" />}</Field>
      <Field name="topic" label="Service" optional error={errors.topic}>{(p) => <><select {...p} defaultValue="" className={`${p.className} cursor-pointer appearance-none pr-11`}><option value="">Please choose</option>{topics.map((t) => <option key={t}>{t}</option>)}</select><ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-gold" /></>}</Field>
      <div className="sm:col-span-2"><Field name="text" label="Your experience" error={errors.text}>{(p) => <textarea {...p} rows={5} maxLength={reviewLimits.text} required placeholder="What went well? What could be better?" />}</Field></div>
      <div className="sm:col-span-2"><Field name="photo" label="Your photo" optional error={errors.photo}>{(p) => <input {...p} type="file" accept="image/jpeg,image/png,image/webp" />}</Field><p className="mt-1.5 text-[0.88rem] font-medium">JPG, PNG or WebP, up to 3 MB.</p></div>
      <div className="hidden" aria-hidden="true"><label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="sm:col-span-2">
        <label className="flex items-start gap-3 text-[0.95rem] leading-relaxed font-medium"><input type="checkbox" name="consent" className="mt-1 size-4.5 shrink-0 accent-gold" /><span>This is my own experience. I agree that GRINVEST may show my name, review and photo on this website, as described in the <Link href="/privacy-policy" className="font-bold text-navy underline underline-offset-2 hover:text-gold">Privacy Policy</Link>.</span></label>
        {errors.consent && <p className="mt-1.5 text-[0.88rem] font-semibold text-[#b02a20]">{errors.consent}</p>}
      </div>
      <div className="sm:col-span-2">
        <button type="submit" disabled={state === "sending"} className="btn btn-gold !min-h-12 !text-[1.06rem] disabled:opacity-70 max-sm:w-full">{state === "sending" ? "Sending…" : <>Send Review <ArrowRight className="go size-4" /></>}</button>
        <p role="alert" className="text-[0.95rem] font-semibold text-[#b02a20]">{state === "busy" && <span className="mt-4 block">Too many reviews in a short time. Please try again later.</span>}{state === "failed" && <span className="mt-4 block">Your review could not be sent. Please try again in a few minutes.</span>}</p>
      </div>
    </form>
  );
}
