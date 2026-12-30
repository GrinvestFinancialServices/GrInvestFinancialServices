"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CircleCheck } from "lucide-react";
import { Field } from "./ContactForm";
import { callDesk } from "./ServiceAccess";
import { checkFeedback, feedbackQuestions } from "@/lib/service-desk";

const messages = { link: "This link is not valid, or the request is not completed yet.", again: "You have already sent feedback for this request. Thank you!", too_many: "Too many attempts. Please try again later." };

/** Four questions. The link from the email or WhatsApp holds the request and its key after "#". */
export default function ServiceFeedback() {
  const [link, setLink] = useState(undefined), [answers, setAnswers] = useState({}), [errors, setErrors] = useState({}), [state, setState] = useState("idle"), [problem, setProblem] = useState(""), form = useRef(null);
  useEffect(() => { const [ref, key] = location.hash.slice(1).split("."); setLink(/^SRV-/.test(ref) && key ? { ref, key } : null); }, []);
  const submit = async (e) => {
    e.preventDefault();
    if (state === "sending") return;
    const { errors: found } = checkFeedback(answers);
    setErrors(found); setProblem("");
    if (Object.keys(found).length) return form.current.querySelector(`[data-q="${Object.keys(found)[0]}"]`)?.scrollIntoView({ block: "center" });
    setState("sending");
    try { const r = await callDesk("/feedback", "POST", { ...answers, ...link }); if (r.ok) return setState("sent"); setProblem(messages[r.error] || "Your feedback could not be sent. Please try again."); } catch { setProblem("Your feedback could not be sent. Please try again."); }
    setState("idle");
  };
  if (link === undefined) return <p className="font-medium">Loading…</p>;
  if (!link) return <div className="text-center"><h2 className="font-serif text-[1.5rem] font-extrabold text-navy">Please open the link from our message</h2><p className="mt-2 font-medium">The link belongs to your service request. For general feedback, you can write a review.</p><Link href="/reviews" className="btn btn-gold mt-5">Write a Review</Link></div>;
  if (state === "sent") return <div role="status" className="grid justify-items-center py-8 text-center"><CircleCheck className="size-14 text-[#1fa34a]" strokeWidth={1.6} /><h2 className="mt-4 font-serif text-[1.8rem] font-extrabold text-navy">Thank you!</h2><p className="mt-2 font-medium">Your feedback helps us to improve our service.</p><Link href="/" className="btn btn-gold mt-6">Go to the Home Page</Link></div>;
  return (
    <form ref={form} onSubmit={submit} noValidate className="grid gap-7">
      <p className="font-semibold text-navy">Service request {link.ref}</p>
      {feedbackQuestions.map(([k, q, options]) => <fieldset key={k} data-q={k}><legend className="text-[1.12rem] font-extrabold text-navy">{q}</legend><div className="mt-3 flex flex-wrap gap-2">{options.map((o) => <button key={o} type="button" aria-pressed={answers[k] === o} onClick={() => setAnswers((a) => ({ ...a, [k]: o }))} className={`min-h-11 cursor-pointer rounded-xl border px-5 font-bold transition ${answers[k] === o ? "border-navy bg-navy text-white" : "border-[#dcd9ef] bg-white text-navy hover:border-gold"}`}>{o}</button>)}</div>{errors[k] && <p role="alert" className="mt-2 text-[0.88rem] font-semibold text-[#b02a20]">{errors[k]}</p>}</fieldset>)}
      <div data-q="comment"><Field name="comment" label="Anything else?" optional error={errors.comment}>{(p) => <textarea {...p} rows={3} maxLength={600} value={answers.comment || ""} onChange={(e) => { const comment = e.target.value; setAnswers((a) => ({ ...a, comment })); }} />}</Field></div>
      <div><button type="submit" disabled={state === "sending"} className="btn btn-gold !min-h-12 disabled:opacity-70 max-sm:w-full">{state === "sending" ? "Sending…" : "Send Feedback"}</button><p role="alert" className={problem ? "mt-4 font-semibold text-[#b02a20]" : "sr-only"}>{problem}</p></div>
    </form>
  );
}
