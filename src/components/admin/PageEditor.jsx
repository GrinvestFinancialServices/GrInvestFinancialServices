"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { CircleCheck, ExternalLink, EyeOff, Images, Info, Layers, ListOrdered, LoaderCircle, RotateCcw, Save, Search, TriangleAlert, Type, Undo2 } from "lucide-react";
import { resetPageAction, savePageAction } from "@/app/admin/actions";
import Field, { Switch } from "./PageFields";
import { Modal } from "./Lists";

const card = "rounded-2xl border border-[#e4e3f0] bg-white p-4 shadow-card sm:p-6";
/** Texts and pictures of a section are on one card each, a list has its own card. */
function cardsOf(part) {
  const list = part.fields.filter((f) => ["many", "order"].includes(f.type)), pics = part.fields.filter((f) => f.type === "pic"), texts = part.fields.filter((f) => !list.includes(f) && !pics.includes(f));
  return [
    texts.length > 0 && { id: "texts", title: part.id === "seo" ? "Google" : "Texts", icon: part.id === "seo" ? Search : Type, fields: texts },
    pics.length > 0 && { id: "pictures", title: pics.length > 1 ? "Pictures" : "Picture", icon: Images, hint: "JPG, PNG or WebP, up to 4 MB", fields: pics },
    ...list.map((f) => ({ id: f.key, title: f.label, icon: f.type === "order" ? Layers : ListOrdered, hint: f.type === "order" ? "Drag to change the order" : f.fixed ? "" : `Up to ${f.most}`, fields: [f] })),
  ].filter(Boolean);
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * @param sections [{ id, title, help, hide, fields }] from lib/content/pages.js
 * @param values { sectionId: { field: value } } as they are now
 * @param edited ids of the sections that differ from the original
 * @param pictures addresses of the website's own pictures
 * @param view address of the page on the website, or "" when it is switched off
 */
export default function PageEditor({ slug, sections, values, edited, pictures, view }) {
  const [base, setBase] = useState(values), [now, setNow] = useState(values), [id, setId] = useState(sections[0].id), [note, setNote] = useState(null), [ask, setAsk] = useState(false), [pending, start] = useTransition();
  const part = sections.find((s) => s.id === id), dirty = sections.filter((s) => !same(base[s.id], now[s.id])).map((s) => s.id), top = useRef(null), live = useRef({});
  const change = (key, v) => { setNote(null); setNow((o) => ({ ...o, [id]: { ...o[id], [key]: v } })); };
  const open = (next) => { setId(next); const y = top.current?.getBoundingClientRect().top; if (y < 0) window.scrollBy({ top: y - 90 }); };
  const run = (work) => start(async () => {
    let r;
    try { r = await work(); } catch { r = { ok: false, message: "Not saved. Please check your internet and try again." }; }
    if (r?.values) { setBase((o) => ({ ...o, ...r.values })); setNow((o) => ({ ...o, ...r.values })); }
    if (r?.section) setId(r.section);
    setNote(r || { ok: false, message: "Please reload the page." });
  });
  const save = () => { if (dirty.length && !pending) run(() => savePageAction(slug, Object.fromEntries(dirty.map((k) => [k, now[k]])))); };
  useEffect(() => { live.current = { save, dirty: dirty.length > 0 }; });

  useEffect(() => {
    const keys = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); live.current.save(); } };
    const leave = (e) => { if (live.current.dirty) e.preventDefault(); };
    const link = (e) => { // links inside the panel do not reload the page, so the browser does not ask by itself
      const a = e.target.closest?.("a[href]");
      if (a && a.target !== "_blank" && !e.ctrlKey && !e.metaKey && live.current.dirty && !window.confirm("Leave without saving your changes?")) { e.preventDefault(); e.stopPropagation(); }
    };
    window.addEventListener("keydown", keys); window.addEventListener("beforeunload", leave); document.addEventListener("click", link, true);
    return () => { window.removeEventListener("keydown", keys); window.removeEventListener("beforeunload", leave); document.removeEventListener("click", link, true); };
  }, []);

  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[16rem_minmax(0,1fr)]">
      <nav aria-label="Sections of this page" className="rounded-2xl border border-[#e4e3f0] bg-white p-2.5 shadow-card xl:sticky xl:top-4 xl:max-h-[calc(100dvh-2rem)] xl:overflow-y-auto">
        <div className="mb-2 hidden items-center justify-between gap-2 border-b border-[#ececf6] px-2 pt-1.5 pb-3 xl:flex"><p className="flex items-center gap-2.5 font-extrabold text-navy uppercase"><Layers className="size-5 text-gold" />Sections</p><span className="rounded-lg bg-[#f3f1fb] px-2.5 py-1 text-[0.9rem] font-bold text-navy">{sections.length}</span></div>
        <ul className="no-bar relative flex gap-1.5 overflow-x-auto xl:block xl:space-y-1">{sections.map((s, i) => {
          const on = s.id === id, off = s.hide && !now[s.id].on;
          return <li key={s.id} className="shrink-0"><button type="button" aria-current={on ? "true" : undefined} onClick={() => open(s.id)} className={`flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-1.5 text-left font-bold transition border ${on ? "border-navy bg-navy text-white shadow-card" : "border-transparent text-navy hover:border-gold-2 hover:bg-[#fffaf0]"}`}>
            <span className={`grid size-7 shrink-0 place-items-center rounded-lg text-[0.88rem] ${on ? "bg-linear-to-br from-[#fbe3a8] to-gold-2 text-navy" : "bg-[#f3f1fb] text-navy"}`}>{i + 1}</span><span className="flex-1 leading-tight">{s.title}</span>
            {off && <EyeOff aria-label="hidden" className="size-4 shrink-0" />}
            {dirty.includes(s.id) ? <span title="Not saved yet" className="size-2.5 shrink-0 rounded-full bg-[#d97706]"><span className="sr-only">not saved yet</span></span> : edited.includes(s.id) && <span title="Changed from the original" className="size-2.5 shrink-0 rounded-full bg-[#17b352]"><span className="sr-only">changed from the original</span></span>}
          </button></li>;
        })}</ul>
        <p className="hidden px-3 pt-3 pb-1 text-[0.88rem] font-medium xl:block"><span className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-[#d97706]" /> Not saved yet</span><span className="mt-1 flex items-center gap-2"><i className="size-2.5 rounded-full bg-[#17b352]" /> Changed from the original</span></p>
      </nav>

      <form ref={top} onSubmit={(e) => { e.preventDefault(); save(); }} noValidate className="min-w-0">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-l-4 border-gold-2 pl-4">
          <div className="min-w-0 flex-1 basis-56"><h2 className="text-[1.5rem] leading-tight font-extrabold text-navy">{part.title}</h2><p className="mt-0.5 font-medium">{part.help || "Change the texts and pictures here, then save."}</p></div>
          {edited.includes(id) && <button type="button" onClick={() => setAsk(true)} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#dcd9ef] bg-white px-3.5 font-bold text-navy hover:border-gold"><RotateCcw className="size-4 text-gold" />Use Original</button>}
        </div>
        <div className="space-y-4">
          {part.hide && <section className={`${card} flex flex-wrap items-center justify-between gap-3 !py-3.5`}><b className="text-navy">Show this section on the website</b><Switch on={now[id].on} name="this section" set={(v) => change("on", v)} /></section>}
          {cardsOf(part).map(({ id: c, title, icon: Icon, hint, fields }) => (
            <section key={`${id}-${c}`} aria-label={title} className={card}>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h3 className="flex items-center gap-3 text-[1.2rem] font-extrabold text-navy"><Icon className="size-[1.35rem] shrink-0 text-gold" />{title}</h3>{hint && <p className="flex items-center gap-2 rounded-xl bg-[#f3f1fb] px-3 py-1.5 text-[0.92rem] font-semibold text-navy"><Info className="size-4 shrink-0 text-gold" />{hint}</p>}</div>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">{fields.map((f) => <div key={f.key} className={["line", "head", "pick"].includes(f.type) && part.id !== "seo" ? "" : "md:col-span-2"}><Field f={f} bare value={now[id][f.key]} set={(v) => change(f.key, v)} pictures={pictures} /></div>)}</div>
            </section>))}
        </div>
        <div className="sticky bottom-3 z-10 mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-[#dcd9ef] bg-white/95 p-3 shadow-lift backdrop-blur">
          <button type="submit" disabled={pending || !dirty.length} className="btn btn-gold !min-h-11 disabled:opacity-50">{pending ? <><LoaderCircle className="size-4 animate-spin" /> Saving…</> : <><Save className="size-4" /> Save Changes</>}</button>
          {dirty.length > 0 && !pending && <button type="button" onClick={() => { setNow(base); setNote(null); }} className="btn btn-line !min-h-11"><Undo2 className="size-4 text-gold" /> Undo</button>}
          {view && <Link href={view} prefetch={false} target="_blank" className="btn btn-line !min-h-11"><ExternalLink className="size-4 text-gold" /> View on Website</Link>}
          <p role="status" className={`min-w-0 flex-1 basis-40 font-semibold ${note && !note.ok ? "text-[#b02a20]" : note ? "text-[#0a6b30]" : ""}`}>{note && !pending ? <span className="flex items-start gap-2">{note.ok ? <CircleCheck className="mt-0.5 size-5 shrink-0" /> : <TriangleAlert className="mt-0.5 size-5 shrink-0" />}{note.message}</span> : dirty.length ? `${dirty.length} ${dirty.length === 1 ? "section is" : "sections are"} not saved yet.` : "Everything is saved."}</p>
        </div>
      </form>
      {ask && <Modal title={`Bring back the original “${part.title}”?`} onClose={() => setAsk(false)}><p className="font-medium">Your texts and pictures in this section are replaced with the original ones. This cannot be undone.</p><div className="mt-6 flex flex-wrap gap-3"><button type="button" onClick={() => { setAsk(false); run(() => resetPageAction(slug, id)); }} className="btn !min-h-11 bg-[#b02a20] !px-6 text-white">Yes, Use Original</button><button type="button" autoFocus onClick={() => setAsk(false)} className="btn btn-line !min-h-11 !px-6">Cancel</button></div></Modal>}
    </div>
  );
}
