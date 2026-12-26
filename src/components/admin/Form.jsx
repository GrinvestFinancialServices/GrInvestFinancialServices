"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { CircleCheck, LoaderCircle, TriangleAlert } from "lucide-react";
import { box } from "./box";


/** Sends a server action without clearing the fields, and shows its answer. */
export function ActionForm({ action, children, submit = "Save", busy = "Saving…", className = "", clear, extra, onDone }) {
  const form = useRef(null), [state, send, pending] = useActionState(action, null);
  useEffect(() => { if (state?.ok) { if (clear) form.current?.reset(); onDone?.(state); } }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <form ref={form} className={className} onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget, e.nativeEvent.submitter); startTransition(() => send(f)); }}>
      {children}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="btn btn-navy disabled:opacity-60">{pending ? <><LoaderCircle className="size-4 animate-spin" /> {busy}</> : submit}</button>
        {extra}
      </div>
      <p role="status" className={`font-semibold ${state?.ok ? "text-[#0a6b30]" : "text-[#b02a20]"}`}>{state?.message && !pending && <span className="mt-3 flex items-start gap-2">{state.ok ? <CircleCheck className="mt-0.5 size-5 shrink-0" /> : <TriangleAlert className="mt-0.5 size-5 shrink-0" />}{state.message}</span>}</p>
    </form>
  );
}

/** One-button action. With `confirm`, the first click asks and the second click acts. */
export function ActionButton({ action, fields, children, confirm, className = "btn btn-line !min-h-10 !px-4" }) {
  const [state, send, pending] = useActionState(action, null), [asked, setAsked] = useState(false);
  const run = () => { const f = new FormData(); Object.entries(fields).forEach(([k, v]) => f.set(k, v)); setAsked(false); startTransition(() => send(f)); };
  if (asked) return <span className="inline-flex flex-wrap items-center gap-2"><span className="font-semibold">{confirm}</span><button type="button" autoFocus onClick={run} className="btn !min-h-10 bg-[#b02a20] !px-4 text-white">Yes</button><button type="button" onClick={() => setAsked(false)} className="btn btn-line !min-h-10 !px-4">Cancel</button></span>;
  return <><button type="button" disabled={pending} onClick={() => (confirm ? setAsked(true) : run())} className={`${className} disabled:opacity-60`}>{pending ? "Please wait…" : children}</button>{state && !state.ok && <span role="alert" className="font-semibold text-[#b02a20]">{state.message}</span>}</>;
}

export function Setting({ field: [key, label, type, help], value }) {
  if (type === "switch") return <label className="flex cursor-pointer items-start gap-3 sm:col-span-2"><input type="checkbox" name={key} defaultChecked={value} className="mt-1 size-5 accent-gold" /><span><b className="text-navy">{label}</b>{help && <span className="block text-[0.92rem]">{help}</span>}</span></label>;
  const p = { name: key, defaultValue: value, className: box };
  return <label className={type === "area" ? "sm:col-span-2" : ""}><b className="text-navy">{label}</b>{type === "area" ? <textarea {...p} rows={4} maxLength={1000} /> : <input {...p} type={{ number: "number", decimal: "number", email: "email", url: "url", phone: "tel" }[type] || "text"} step={type === "decimal" ? "0.1" : undefined} maxLength={200} />}{help && <span className="mt-1 block text-[0.92rem]">{help}</span>}</label>;
}
