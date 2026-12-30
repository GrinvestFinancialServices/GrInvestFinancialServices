"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CircleCheck, LoaderCircle } from "lucide-react";
import Subscribe, { Topics } from "./Subscribe";

const messages = { link: "This link is not valid any more. Please subscribe again to get a new one.", left: "This address is not subscribed.", topics: "Please choose at least one topic, or unsubscribe.", too_many: "Too many attempts. Please try again later." };
const Done = ({ title, children }) => <div role="status" className="grid justify-items-center py-6 text-center"><CircleCheck className="size-14 text-[#1fa34a]" strokeWidth={1.6} /><h2 className="mt-4 font-serif text-[1.7rem] font-extrabold text-navy">{title}</h2>{children}</div>;

/** What the links in our emails open: confirm, choose topics or unsubscribe. Nothing happens before a click, because mail scanners open links too. */
export default function NewsletterDesk({ ready }) {
  const [link, setLink] = useState(undefined), [step, setStep] = useState(""), [topics, setTopics] = useState(null), [busy, setBusy] = useState(false), [problem, setProblem] = useState(""), [note, setNote] = useState("");
  const call = async (action, to = link, more) => {
    setBusy(true); setProblem(""); setNote("");
    try {
      const res = await fetch("/api/newsletter/manage", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, id: to.id, key: to.key, ...more }), signal: AbortSignal.timeout(30_000) }), out = await res.json().catch(() => ({}));
      if (res.ok) return out;
      setProblem(messages[out.error] || "This did not work. Please try again."); if (["link", "left"].includes(out.error)) setStep("bad");
    } catch { setProblem("This did not work. Please try again."); } finally { setBusy(false); }
    return null;
  };
  useEffect(() => {
    const read = () => {
      const [kind, id, key] = location.hash.slice(1).split("."), to = ["confirm", "manage", "leave"].includes(kind) && Number(id) && key ? { id: Number(id), key } : null;
      setLink(to); setStep(to ? kind : "form"); setTopics(null); setProblem("");
      if (to && kind === "manage") call("show", to).then((r) => r && setTopics(r.topics));
    };
    read(); window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const button = "btn btn-gold !min-h-12 disabled:opacity-70", alert = <p role="alert" className={problem ? "mt-4 font-semibold text-[#b02a20]" : "sr-only"}>{problem}</p>;
  const leave = async () => { if (await call("leave")) setStep("gone"); };
  if (link === undefined) return <p className="min-h-[18rem] font-medium">Loading…</p>;
  if (step === "form" || step === "bad") return <>{step === "bad" && <p role="alert" className="mb-6 rounded-xl bg-[#fdf1f0] p-4 font-semibold text-[#b02a20]">{problem}</p>}{ready ? <Subscribe /> : <p className="font-medium">Subscriptions are not open at the moment. Please <Link href="/contact" className="font-bold text-navy underline">write to us</Link>.</p>}</>;
  if (step === "gone") return <Done title="You are unsubscribed"><p className="mt-2 max-w-[28rem] font-medium">We have deleted your email address from our list. You will get no more newsletters from us.</p><Link href="/" className="btn btn-line mt-6">Go to the Home Page</Link></Done>;
  if (step === "confirm") return <div className="text-center"><h2 className="font-serif text-[1.7rem] font-extrabold text-navy">One last click</h2><p className="mx-auto mt-2 mb-6 max-w-[28rem] font-medium">Please confirm that you want to get GRINVEST Updates at this email address.</p><button type="button" disabled={busy} onClick={async () => { const r = await call("confirm"); if (r) { setLink({ ...link, key: r.key }); setTopics(r.topics); setStep("done"); } }} className={button}>{busy ? "Please wait…" : "Confirm My Subscription"}</button>{alert}</div>;
  if (step === "leave") return <div className="text-center"><h2 className="font-serif text-[1.7rem] font-extrabold text-navy">Unsubscribe?</h2><p className="mx-auto mt-2 mb-6 max-w-[28rem] font-medium">You will get no more newsletters. We delete your email address from our list.</p><div className="flex flex-wrap justify-center gap-3"><button type="button" disabled={busy} onClick={leave} className={button}>{busy ? "Please wait…" : "Yes, Unsubscribe"}</button><button type="button" disabled={busy} onClick={async () => { setStep("manage"); const r = await call("show"); if (r) setTopics(r.topics); }} className="btn btn-line !min-h-12">Choose Topics Instead</button></div>{alert}</div>;
  return (<>
    {step === "done" && <div className="mb-7 border-b border-[#ececf6] pb-6"><Done title="Your subscription is confirmed"><p className="mt-2 max-w-[28rem] font-medium">Welcome to GRINVEST Updates. You can change your topics here now, or later with the link in every newsletter.</p></Done></div>}
    <h2 className="mb-4 text-[1.25rem] font-extrabold text-navy">Your topics</h2>
    {topics ? <><Topics value={topics} onChange={(t) => { setTopics(t); setNote(""); }} /><div className="mt-6 flex flex-wrap gap-3"><button type="button" disabled={busy} onClick={async () => { if (await call("save", link, { topics })) setNote("Your topics are saved."); }} className={button}>{busy ? "Please wait…" : "Save My Topics"}</button><button type="button" disabled={busy} onClick={() => setStep("leave")} className="btn btn-line !min-h-12">Unsubscribe</button></div></> : !problem && <LoaderCircle aria-label="Loading" className="size-8 animate-spin text-gold" />}
    <p role="status" className="mt-4 font-semibold text-[#0a6b30]">{note}</p>{alert}
  </>);
}
