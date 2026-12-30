"use client";

import Image from "next/image";
import { useState } from "react";
import { ExternalLink, Eye, EyeOff, Pencil, Star, StarOff, Trash2 } from "lucide-react";
import { poster, videoLimits, videoTopics } from "@/lib/videos";
import { ActionForm } from "./Form";
import { iconLook, IconAction, IconButton, Modal } from "./Lists";
import { Badge } from "./Parts";
import { box } from "./box";

export function VideoFields({ v }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {v && <input type="hidden" name="id" value={v.id} />}
      <label className="sm:col-span-2"><b className="text-navy">YouTube link or video ID</b><input name="link" defaultValue={v?.yt} required maxLength={200} placeholder="https://www.youtube.com/watch?v=…" className={box} /></label>
      <label className="sm:col-span-2"><b className="text-navy">Title</b><input name="title" defaultValue={v?.title} maxLength={videoLimits.title} placeholder="Same as on YouTube when empty" className={box} /></label>
      <label><b className="text-navy">Category</b><select name="category" defaultValue={v?.category || "funds"} className={box}>{Object.entries(videoTopics).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
      <label><b className="text-navy">Position</b><input name="pos" type="number" min={0} max={9999} defaultValue={v?.pos ?? 0} className={box} /><span className="mt-1 block text-[0.92rem]">Small numbers come first.</span></label>
      <label className="sm:col-span-2"><b className="text-navy">Description (optional)</b><textarea name="about" rows={3} defaultValue={v?.about} maxLength={videoLimits.about} className={box} /></label>
      <label className="sm:col-span-2"><b className="text-navy">{v?.image ? "Replace own picture" : "Own picture (optional)"}</b><input type="file" name="image" accept="image/jpeg,image/png,image/webp" className={box} /><span className="mt-1 block text-[0.92rem]">Without it, the picture from YouTube is used.</span></label>
      {v?.image && <label className="flex items-center gap-3 sm:col-span-2"><input type="checkbox" name="removeImage" className="size-5 accent-gold" /> Use the picture from YouTube again</label>}
      <label className="flex items-center gap-3"><input type="checkbox" name="live" defaultChecked={v ? v.live === 1 : true} className="size-5 accent-gold" /><b className="text-navy">Show on the website</b></label>
      <label className="flex items-center gap-3"><input type="checkbox" name="featured" defaultChecked={v?.featured === 1} className="size-5 accent-gold" /><b className="text-navy">Featured on the home page</b></label>
    </div>
  );
}

export default function VideoList({ items, save, mark, remove }) {
  const [edit, setEdit] = useState(null), now = items.find((v) => v.id === edit);
  return (<>
    <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{items.map((v) => (
      <li key={v.id} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#e4e3f0] bg-white shadow-card">
        <span className="relative block aspect-video bg-navy"><Image src={poster(v)} alt="" fill unoptimized={v.image.startsWith("/api/")} sizes="(min-width:1536px) 26vw, (min-width:768px) 40vw, 95vw" className="object-cover" /></span>
        <div className="flex flex-1 flex-col p-5"><div className="mb-2 flex flex-wrap gap-1.5"><Badge look={v.live ? "published" : "draft"}>{v.live ? "On the website" : "Hidden"}</Badge>{v.featured === 1 && <Badge look="pending">Featured</Badge>}</div>
          <h2 className="text-[1.1rem] leading-snug font-extrabold break-words text-navy">{v.title}</h2><p className="mt-1 mb-4 text-[0.95rem] font-medium">{videoTopics[v.category]}</p>
          <div className="mt-auto flex flex-wrap gap-2 border-t border-[#ececf6] pt-4">
            <a href={`https://www.youtube.com/watch?v=${v.yt}`} target="_blank" rel="noopener noreferrer" title="Open on YouTube" aria-label={`Open on YouTube: ${v.title}`} className={iconLook()}><ExternalLink className="size-[1.15rem]" /></a>
            <IconButton icon={Pencil} label={`Edit: ${v.title}`} onClick={() => setEdit(v.id)} />
            <IconAction key={`l${v.live}`} icon={v.live ? EyeOff : Eye} label={`${v.live ? "Hide" : "Show"}: ${v.title}`} action={mark} fields={{ id: v.id, mark: v.live ? "hide" : "show" }} />
            <IconAction key={`f${v.featured}`} icon={v.featured ? StarOff : Star} label={`${v.featured ? "Not Featured" : "Feature"}: ${v.title}`} action={mark} fields={{ id: v.id, mark: v.featured ? "unfeature" : "feature" }} />
            <IconAction icon={Trash2} tone="bad" label={`Delete: ${v.title}`} action={remove} fields={{ id: v.id }} confirm="Remove this video from the website?" />
          </div></div>
      </li>))}</ul>
    {now && <Modal title="Edit video" onClose={() => setEdit(null)}><ActionForm action={save} onDone={() => setEdit(null)}><VideoFields v={now} /></ActionForm></Modal>}
  </>);
}
