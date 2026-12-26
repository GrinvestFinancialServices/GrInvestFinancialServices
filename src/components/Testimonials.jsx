"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";

export function Stars({ rating }) {
  return <p className="flex gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>{[1, 2, 3, 4, 5].map((n) => <Star key={n} className={`size-[1.1rem] ${n <= rating ? "fill-[#e59a12] text-[#e59a12]" : "text-[#c5c6d6]"}`} />)}</p>;
}

/** The photo, or the first letter of the name when there is no photo or it does not load. */
export function Face({ name, img }) {
  const [broken, setBroken] = useState(null);
  const box = "size-[4.2rem] shrink-0 rounded-full ring-2 ring-[#fbe3a8]";
  return img && broken !== img
    ? <Image src={img} alt="" onError={() => setBroken(img)} width={256} height={256} sizes="5rem" unoptimized={img.startsWith("/api/")} className={`${box} object-cover`} />
    : <span aria-hidden="true" className={`${box} tile grid place-items-center text-[1.7rem] font-extrabold`}>{[...name.trim()][0]?.toUpperCase()}</span>;
}

/** @param reviews [{ key, name, topic, rating, text, img, sample }] */
export default function Testimonials({ reviews }) {
  const track = useRef(null);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);

  // One "page" is as many whole cards as fit: 3 on desktop, 2 on tablet, 1 on phone.
  const measure = () => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const count = Math.max(1, Math.ceil(max / el.clientWidth - 0.05) + 1);
    setPages(count);
    setPage(max - el.scrollLeft < 4 ? count - 1 : Math.min(count - 1, Math.round(el.scrollLeft / el.clientWidth)));
  };

  useEffect(() => {
    const el = track.current;
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    el.addEventListener("scroll", measure, { passive: true });
    return () => { watch.disconnect(); el.removeEventListener("scroll", measure); };
  }, []);

  const show = (p) => {
    const el = track.current;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: ((p + pages) % pages) * el.clientWidth, behavior: calm ? "auto" : "smooth" });
  };
  const arrow = "grid size-11 cursor-pointer place-items-center rounded-full bg-white text-navy shadow-card transition hover:bg-gold hover:text-white";

  return (
    <>
      <div className="mt-6 xl:mt-8">
        <ul ref={track} tabIndex={0} aria-label="Client testimonials" className="no-bar -mx-2 flex snap-x snap-mandatory overflow-x-auto py-3">
          {reviews.map((r) => (
            <li key={r.key} className="w-full shrink-0 snap-start px-2 md:w-1/2 xl:w-1/3">
              <figure className="card flex h-full flex-col p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lift xl:p-7">
                <div className="flex items-center justify-between gap-3">
                  <Stars rating={r.rating} />
                  {r.sample && <span className="rounded-full bg-[#f0eefb] px-2.5 py-0.5 text-[0.78rem] font-semibold">Sample review</span>}
                </div>
                <blockquote className="mt-4 mb-6 text-[1.05rem] leading-relaxed font-medium">“{r.text}”</blockquote>
                <figcaption className="mt-auto flex items-center gap-4 border-t border-[#ececf6] pt-5">
                  <Face name={r.name} img={r.img} />
                  <span><span className="block text-[1.1rem] font-bold text-navy">{r.name}</span><span className="block text-[0.93rem] font-medium">{r.topic}</span></span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-4 flex items-center justify-center gap-3">
        <button type="button" onClick={() => show(page - 1)} aria-label="Previous testimonials" className={arrow}><ChevronLeft className="size-5" /></button>
        {pages > 7 && <p className="min-w-[4.5rem] text-center font-semibold text-navy tabular-nums">{page + 1} / {pages}</p>}
        <div className={pages > 7 ? "hidden" : "flex"}>
        {Array.from({ length: pages }, (_, k) => (
          <button key={k} type="button" onClick={() => show(k)} aria-label={`Show testimonials page ${k + 1}`} aria-current={k === page} className="cursor-pointer p-2">
            <span className={`block h-2 rounded-full transition-all ${k === page ? "w-5 bg-gold" : "w-2 bg-[#c5c6d6]"}`} />
          </button>
        ))}
        </div>
        <button type="button" onClick={() => show(page + 1)} aria-label="Next testimonials" className={arrow}><ChevronRight className="size-5" /></button>
      </div>
    </>
  );
}
