"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { Play, X } from "lucide-react";
import { poster, videoTopics } from "@/lib/videos";

/** The player is loaded from YouTube only after a click, and disappears when the window is closed. */
function Player({ video, onClose }) {
  const box = useRef(null), id = useId();
  useEffect(() => { const d = box.current; if (!d.open) d.showModal(); return () => d.close(); }, []);
  return (
    <dialog ref={box} aria-labelledby={id} onClose={() => box.current && !box.current.open && onClose()} onClick={(e) => e.target === box.current && onClose()} className="modal !w-[min(62rem,calc(100vw-1.5rem))] text-left">
      <div className="flex items-start justify-between gap-4 p-4 sm:px-6"><h2 id={id} className="pt-1.5 text-[1.15rem] leading-snug font-extrabold break-words text-navy sm:text-[1.3rem]">{video.title}</h2><button type="button" onClick={onClose} aria-label="Close" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-[#f3f1fb] text-navy hover:bg-[#fdf0cf]"><X className="size-5" /></button></div>
      <iframe src={`https://www.youtube-nocookie.com/embed/${video.yt}?autoplay=1&rel=0&playsinline=1`} title={video.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" className="aspect-video max-h-[70dvh] w-full border-0 bg-black" />
      {video.about && <p className="p-4 font-medium whitespace-pre-line sm:px-6">{video.about}</p>}
    </dialog>
  );
}

/** Video cards. With `filter`, buttons above them choose a category. */
export default function VideoGallery({ videos, filter, wide }) {
  const [now, setNow] = useState(null), [topic, setTopic] = useState(""), topics = Object.entries(videoTopics).filter(([k]) => videos.some((v) => v.category === k)), list = videos.filter((v) => !topic || v.category === topic);
  return (<>
    {filter && topics.length > 1 && <div role="group" aria-label="Category" className="mb-7 flex flex-wrap gap-2">{[["", "All videos"], ...topics].map(([k, t]) => <button key={k} type="button" aria-pressed={topic === k} onClick={() => setTopic(k)} className={`min-h-11 cursor-pointer rounded-full border px-4 text-[0.95rem] font-bold transition ${topic === k ? "border-navy bg-navy text-white" : "border-[#dcd9ef] bg-white text-navy hover:border-gold"}`}>{t}</button>)}</div>}
    <ul className={`grid gap-5 sm:grid-cols-2 ${wide ? "lg:grid-cols-3" : "lg:grid-cols-3 xl:gap-6"}`}>{list.map((v) => (
      <li key={v.id}>
        <button type="button" aria-haspopup="dialog" onClick={() => setNow(v)} className="card group flex h-full w-full cursor-pointer flex-col overflow-hidden text-left transition duration-300 hover:-translate-y-1.5 hover:shadow-lift">
          <span className="relative block aspect-video w-full overflow-hidden bg-navy">
            <Image src={poster(v)} alt="" fill unoptimized={v.image.startsWith("/api/")} sizes="(min-width:1024px) 30vw, (min-width:640px) 45vw, 95vw" className="object-cover transition duration-700 group-hover:scale-105" />
            <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-navy/55 to-transparent" />
            <span aria-hidden="true" className="absolute top-1/2 left-1/2 grid size-14 -translate-1/2 place-items-center rounded-full bg-linear-to-b from-[#f3cf7d] to-[#c98d22] text-navy shadow-lift transition group-hover:scale-110"><Play className="ml-1 size-6 fill-navy" /></span>
          </span>
          <span className="flex flex-1 flex-col p-5">
            {v.category && <span className="mb-2 self-start rounded-full bg-[#f0eefb] px-3 py-1 text-[0.84rem] font-bold text-navy">{videoTopics[v.category]}</span>}
            <span className="line-clamp-3 text-[1.1rem] leading-snug font-extrabold break-words text-navy"><span className="sr-only">Play video: </span>{v.title}</span>
            {v.about && <span className="mt-2 line-clamp-2 text-[0.98rem] font-medium">{v.about}</span>}
          </span>
        </button>
      </li>))}</ul>
    {now && <Player video={now} onClose={() => setNow(null)} />}
  </>);
}
