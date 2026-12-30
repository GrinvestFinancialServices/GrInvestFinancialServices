"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CalendarDays, Search } from "lucide-react";
import { longDate } from "@/lib/format";

/** Articles with a search field and one button per category. */
export default function BlogList({ posts, empty }) {
  const [q, setQ] = useState(""), [topic, setTopic] = useState(""), topics = [...new Set(posts.map((p) => p.category).filter(Boolean))].sort();
  const words = q.toLowerCase().split(/\s+/).filter(Boolean), list = posts.filter((p) => (!topic || p.category === topic) && words.every((w) => `${p.title} ${p.excerpt} ${p.category}`.toLowerCase().includes(w)));
  if (!posts.length) return <p className="card p-8 text-center text-[1.05rem] font-semibold">{empty}</p>;
  return (<>
    <div className="mb-8 grid gap-4">
      <label className="relative block max-w-[32rem]"><span className="sr-only">Search articles</span><Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-gold" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} maxLength={80} placeholder="Search articles, e.g. SIP or retirement" className="min-h-12 w-full rounded-xl border border-[#d9d8ea] bg-white pr-4 pl-12 font-semibold text-navy placeholder:font-medium placeholder:text-[#6d7192]" /></label>
      {topics.length > 1 && <div role="group" aria-label="Category" className="flex flex-wrap gap-2">{["", ...topics].map((t) => <button key={t} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)} className={`min-h-10 cursor-pointer rounded-full border px-4 text-[0.93rem] font-bold transition ${topic === t ? "border-navy bg-navy text-white" : "border-[#dcd9ef] bg-white text-navy hover:border-gold"}`}>{t || "All topics"}</button>)}</div>}
      <p role="status" className="sr-only">{list.length} articles</p>
    </div>
    {list.length ? <ul className={`grid gap-6 sm:grid-cols-2 ${list.length % 3 === 0 || list.length > 4 ? "xl:grid-cols-3" : ""}`}>{list.map((p) => (
      <li key={p.id}><Link href={`/blog/${p.slug}`} className="card group flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1.5 hover:shadow-lift">
        <span className="block overflow-hidden"><Image src={p.image || "/images/family.webp"} alt="" width={800} height={409} unoptimized={p.image.startsWith("/api/")} sizes="(min-width:1280px) 30vw, (min-width:640px) 45vw, 95vw" className="aspect-[2/1] w-full object-cover transition duration-700 group-hover:scale-105" /></span>
        <span className="flex flex-1 flex-col p-6">
          <span className="mb-3 flex flex-wrap gap-2">{p.category && <span className="rounded-full bg-[#f0eefb] px-3 py-1 text-[0.85rem] font-bold text-navy">{p.category}</span>}{p.featured === 1 && <span className="rounded-full bg-[#fdf0cf] px-3 py-1 text-[0.85rem] font-bold text-navy">Featured</span>}</span>
          <h3 className="text-[1.3rem] leading-[1.3] font-extrabold text-balance text-navy">{p.title}</h3>
          <span className="mt-2 text-[1.02rem] leading-relaxed font-medium">{p.excerpt}</span>
          <span className="mt-auto flex items-center justify-between pt-5 text-[0.95rem] font-semibold"><span className="flex items-center gap-1.5"><CalendarDays className="size-4 text-gold" />{longDate(p.published)}</span><ArrowRight className="size-4 text-gold transition group-hover:translate-x-1" /></span>
        </span>
      </Link></li>))}</ul> : <p className="card p-8 text-center text-[1.05rem] font-semibold">No article matches. Please try another word or topic.</p>}
  </>);
}
