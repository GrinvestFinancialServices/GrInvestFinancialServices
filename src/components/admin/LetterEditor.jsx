"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import { CalendarDays, Eye, LoaderCircle, MailCheck, Save, Send } from "lucide-react";
import { previewLetterAction, saveLetterAction, testLetterAction } from "@/app/admin/newsletter-actions";
import { uploadPictureAction } from "@/app/admin/actions";
import { letterLimits, newsTopics, rhythms, toIndia, topicKeys } from "@/lib/newsletter";
import { Box, Head } from "./Parts";
import { Modal } from "./Lists";
import RichText from "./RichText";
import { box } from "./box";

const upload = (file) => { const f = new FormData(); f.set("image", file); return uploadPictureAction(f); };

/** Writes or changes a newsletter. `letter.body` is HTML that the server has cleaned. */
export default function LetterEditor({ letter, ready }) {
  const [kind, days] = (letter?.every || "").split(":");
  const [body, setBody] = useState(letter?.body || ""), [every, setEvery] = useState(kind), [state, send, pending] = useActionState(saveLetterAction, null), [note, setNote] = useState(null), [busy, setBusy] = useState(""), [html, setHtml] = useState(null), form = useRef(null);
  const values = (plan) => { const f = new FormData(form.current); f.set("body", body); f.set("plan", plan); return f; };
  const save = (plan) => { setNote(null); startTransition(() => send(values(plan))); };
  const ask = async (name, action) => { setBusy(name); setNote(null); try { const r = await action(values("draft")); if (name === "preview" && r.ok) setHtml({ html: r.html, message: r.message }); else setNote(r); } catch { setNote({ ok: false, message: "This did not work. Please try again." }); } setBusy(""); };
  const says = note || (!pending && state);
  return (
    <form ref={form} onSubmit={(e) => { e.preventDefault(); save("draft"); }} className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_23rem]">
      {letter && <input type="hidden" name="id" value={letter.id} />}
      <div className="min-w-0 space-y-6">
        <Box><label><b className="text-navy">Subject</b><input name="subject" defaultValue={letter?.subject} maxLength={letterLimits.subject} required placeholder="How a SIP works in a falling market" className={`${box} !text-[1.2rem] !font-extrabold`} /></label>
          <label className="mt-5 block"><b className="text-navy">Preview line (optional)</b><input name="intro" defaultValue={letter?.intro} maxLength={letterLimits.intro} className={box} /><span className="mt-1 block text-[0.92rem]">Mail programs show it next to the subject.</span></label></Box>
        <Box><b className="mb-3 block text-navy">Newsletter</b><RichText value={letter?.body || ""} upload={upload} onChange={(h) => setBody(h)} /></Box>
      </div>
      <div className="space-y-6 xl:sticky xl:top-6">
        <Box><Head>Who gets it</Head><div className="grid gap-2.5">{topicKeys.map((k) => <label key={k} className="flex items-center gap-3 font-semibold"><input type="checkbox" name="topics" value={k} defaultChecked={letter ? letter.topics.includes(k) : k === "news"} className="size-5 accent-gold" />{newsTopics[k]}</label>)}</div><p className="mt-3 text-[0.92rem]">Everyone who chose at least one of these topics gets it once.</p></Box>
        <Box><Head icon={CalendarDays}>When</Head>
          <label><b className="text-navy">Date and time (Indian time)</b><input type="datetime-local" name="send_at" defaultValue={toIndia(letter?.send_at)} className={box} /></label>
          <label className="mt-4 block"><b className="text-navy">Repeat</b><select name="every" value={every} onChange={(e) => setEvery(e.target.value)} className={box}>{Object.entries(rhythms).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
          {every === "days" && <label className="mt-4 block"><b className="text-navy">Days between two issues</b><input type="number" name="days" min={2} max={365} defaultValue={days || 14} className={box} /></label>}
          {every ? <p className="mt-4 rounded-xl bg-[#fffaf0] p-3.5 text-[0.95rem] font-medium">Each issue has your text and the articles that are new since the last issue. Without a new article, that issue is skipped.</p>
            : <label className="mt-4 flex items-start gap-3"><input type="checkbox" name="news" defaultChecked={letter?.news === 1} className="mt-1 size-5 accent-gold" /><span><b className="text-navy">Add new articles</b><span className="block text-[0.92rem]">Up to six articles of the last 30 days, below your text.</span></span></label>}</Box>
        <Box>
          <div className="grid gap-2.5"><button type="button" disabled={Boolean(busy)} onClick={() => ask("preview", previewLetterAction)} className="btn btn-line">{busy === "preview" ? <LoaderCircle className="size-4 animate-spin" /> : <Eye className="size-4 text-gold" />} Preview</button><button type="button" disabled={Boolean(busy) || !ready} onClick={() => ask("test", testLetterAction)} className="btn btn-line disabled:opacity-60">{busy === "test" ? <LoaderCircle className="size-4 animate-spin" /> : <MailCheck className="size-4 text-gold" />} Send Me a Test</button><button type="submit" disabled={pending} className="btn btn-line"><Save className="size-4 text-gold" /> Save Draft</button></div>
          <label className="mt-5 flex items-start gap-3 border-t border-[#ececf6] pt-5"><input type="checkbox" name="reviewed" className="mt-1 size-5 shrink-0 accent-gold" /><span className="font-medium">I have checked the newsletter. The facts are correct, and it promises no returns.</span></label>
          <div className="mt-4 grid gap-2.5"><button type="button" disabled={pending || !ready} onClick={() => save("later")} className="btn btn-navy disabled:opacity-60"><CalendarDays className="size-4" /> Schedule</button>{!every && <button type="button" disabled={pending || !ready} onClick={() => save("now")} className="btn btn-gold disabled:opacity-60"><Send className="size-4" /> Send Now</button>}</div>
          <p role="status" className={`mt-3 font-semibold ${says?.ok ? "text-[#0a6b30]" : "text-[#b02a20]"}`}>{pending ? "Please wait…" : says?.message}</p>
        </Box>
      </div>
      {html && <Modal title="Preview" onClose={() => setHtml(null)}><p className="mb-4 font-semibold">{html.message}</p><iframe title="Newsletter preview" sandbox="" srcDoc={html.html} className="h-[65dvh] w-full rounded-xl border border-[#e4e3f0] bg-white" /></Modal>}
    </form>
  );
}
