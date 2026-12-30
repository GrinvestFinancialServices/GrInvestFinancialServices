"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Face, Stars } from "./Testimonials";

/** All testimonials with a button for each service and one for the success stories. */
export default function ReviewGallery({ reviews }) {
  const [topic, setTopic] = useState(""), topics = [...new Set(reviews.map((r) => r.topic).filter(Boolean))].sort(), stories = reviews.some((r) => r.story);
  const choices = [["", "All"], ...(stories ? [["story", "Success Stories"]] : []), ...topics.map((t) => [t, t])], pick = (k) => reviews.filter((r) => !k || (k === "story" ? r.story : r.topic === k)), list = pick(topic);
  const useful = choices.some(([k]) => pick(k).length < reviews.length); // a button that hides nothing helps nobody
  return (<>
    {useful && <div role="group" aria-label="Category" className="mb-7 flex flex-wrap gap-2">{choices.map(([k, t]) => <button key={k} type="button" aria-pressed={topic === k} onClick={() => setTopic(k)} className={`min-h-11 cursor-pointer rounded-full border px-4 text-[0.95rem] font-bold transition ${topic === k ? "border-navy bg-navy text-white" : "border-[#dcd9ef] bg-white text-navy hover:border-gold"}`}>{t}</button>)}</div>}
    <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {list.map((r) => <li key={r.id}><figure className={`card flex h-full flex-col p-6 xl:p-7 ${r.featured === 1 ? "!border-gold-2" : ""}`}>
        <div className="flex items-center justify-between gap-3"><Stars rating={r.rating} />{r.story && <span className="rounded-full bg-[#fdf0cf] px-3 py-1 text-[0.85rem] font-bold text-navy">Success story</span>}</div>
        <blockquote className="mt-4 mb-6 text-[1.05rem] leading-relaxed font-medium break-words whitespace-pre-line">{r.text}{r.story && <details className="group mt-3"><summary className="flex min-h-11 cursor-pointer items-center gap-1.5 font-bold text-navy hover:text-gold">Read the story <ChevronDown aria-hidden="true" className="size-4 text-gold transition group-open:rotate-180" /></summary><p className="mt-1">{r.story}</p></details>}</blockquote>
        <figcaption className="mt-auto flex items-center gap-4 border-t border-[#ececf6] pt-5"><Face name={r.name} img={r.photo && `/api/media/${r.photo}`} /><span className="min-w-0"><span className="block text-[1.1rem] font-bold break-words text-navy">{r.name}</span>{r.role && <span className="block text-[0.95rem] font-semibold break-words">{r.role}</span>}<span className="block text-[0.93rem] font-medium">{r.topic}</span></span></figcaption>
      </figure></li>)}
    </ul>
  </>);
}
