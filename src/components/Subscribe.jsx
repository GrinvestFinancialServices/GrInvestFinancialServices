"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { MailCheck } from "lucide-react";
import { Field } from "./ContactForm";
import { checkSubscribe, newsTopics, topicKeys } from "@/lib/newsletter";

const problems = { too_many: "Too many attempts. Please try again later." };
export const topicBox = (on) => `flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2 text-[0.96rem] font-semibold text-navy transition has-focus-visible:outline-2 has-focus-visible:outline-gold ${on ? "border-gold bg-[#fff6e0]" : "border-[#dcd9ef] bg-white hover:border-gold"}`;
export const Topics = ({ value, onChange }) => <div className="grid gap-2 sm:grid-cols-2">{topicKeys.map((k) => <label key={k} className={topicBox(value.includes(k))}><input type="checkbox" checked={value.includes(k)} onChange={() => onChange(value.includes(k) ? value.filter((x) => x !== k) : [...value, k])} className="size-[1.15rem] shrink-0 accent-gold" />{newsTopics[k]}</label>)}</div>;

export default function Subscribe() {
  const form = useRef(null), [topics, setTopics] = useState(topicKeys), [errors, setErrors] = useState({}), [state, setState] = useState("idle"), [problem, setProblem] = useState("");
  const show = (list) => { setErrors(list); setState("idle"); (list.email ? form.current.elements.email : list.topics ? form.current.querySelector("fieldset input") : form.current.elements.consent)?.focus(); };
  const submit = async (e) => {
    e.preventDefault();
    if (state === "sending") return;
    const f = new FormData(e.currentTarget), values = { email: f.get("email"), website: f.get("website"), topics, consent: f.get("consent") === "on" }, { errors: found } = checkSubscribe(values);
    setProblem("");
    if (Object.keys(found).length) return show(found);
    setErrors({}); setState("sending");
    try {
      const res = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values), signal: AbortSignal.timeout(40_000) });
      if (res.ok) return setState("sent");
      const out = await res.json().catch(() => ({}));
      if (out.errors) return show(out.errors);
      setProblem(problems[out.error] || "Your subscription could not be sent. Please try again.");
    } catch { setProblem("Your subscription could not be sent. Please try again."); }
    setState("idle");
  };
  if (state === "sent") return <div role="status" className="grid min-h-[18rem] place-content-center justify-items-center text-center"><MailCheck className="size-14 text-[#1fa34a]" strokeWidth={1.6} /><p className="mt-4 font-serif text-[1.7rem] font-extrabold text-navy">Please check your inbox</p><p className="mt-2 max-w-[27rem] font-medium">We have sent you an email. Click the button in it to confirm your address. If you do not see it, look in the spam folder.</p></div>;
  return (
    <form ref={form} onSubmit={submit} noValidate className="grid gap-5">
      <Field name="email" label="Your email address" error={errors.email}>{(p) => <input {...p} type="email" autoComplete="email" maxLength={120} required placeholder="name@example.com" />}</Field>
      <fieldset><legend className="mb-2 text-[0.95rem] font-bold text-navy">I am interested in</legend><Topics value={topics} onChange={setTopics} />{errors.topics && <p className="mt-1.5 text-[0.88rem] font-semibold text-[#b02a20]">{errors.topics}</p>}</fieldset>
      <div className="hidden" aria-hidden="true"><label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div><label className="flex items-start gap-3 text-[0.97rem] font-medium"><input type="checkbox" name="consent" aria-invalid={Boolean(errors.consent)} className="mt-1 size-5 shrink-0 accent-gold" /><span>GRINVEST may send me these updates by email. I can unsubscribe at any time. See the <Link href="/privacy-policy" className="font-bold text-navy underline">Privacy Policy</Link>.</span></label>{errors.consent && <p className="mt-1.5 text-[0.88rem] font-semibold text-[#b02a20]">{errors.consent}</p>}</div>
      <div><button type="submit" disabled={state === "sending"} className="btn btn-gold !min-h-12 disabled:opacity-70 max-sm:w-full">{state === "sending" ? "Sending…" : "Subscribe"}</button><p role="alert" className={problem ? "mt-3 font-semibold text-[#b02a20]" : "sr-only"}>{problem}</p></div>
    </form>
  );
}
