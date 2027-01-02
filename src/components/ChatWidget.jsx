"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MessageCircle, RotateCcw, SendHorizontal, X } from "lucide-react";
import Markdown from "./Markdown";
import BrandIcon from "./BrandIcons";
import { useSite } from "./SiteProvider";
import { PdfButton } from "./ReportBar";
import { bookHref } from "@/lib/site";
import { chatReport } from "@/lib/reports";
import { linkPages } from "@/lib/chat-links";
import { chatLanguage, chatLanguages, chatText } from "@/lib/chat-text";

/** Any button can open the assistant: dispatch this event, with an optional question. */
export const openChat = (question) => window.dispatchEvent(new CustomEvent("open-chat", { detail: question }));

export default function ChatWidget() {
  const site = useSite(), page = usePathname();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [lang, setLang] = useState("en"), t = chatText[lang];
  const fresh = useRef(true), end = useRef(null), field = useRef(null), button = useRef(null), call = useRef(null), ask = useRef(null);

  useEffect(() => { try { setLang(chatLanguage(localStorage.getItem("chat-language"))); } catch {} }, []);
  useEffect(() => {
    const on = (e) => { setOpen(true); if (typeof e.detail === "string") ask.current(e.detail); };
    window.addEventListener("open-chat", on);
    return () => window.removeEventListener("open-chat", on);
  }, []);
  useEffect(() => { if (open) field.current?.focus({ preventScroll: true }); }, [open]);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [items, open]);
  useEffect(() => () => call.current?.abort(), []);

  const close = () => { setOpen(false); button.current?.focus(); };
  // On phones the chat covers the whole screen, so it closes when a link opens a page behind it. The conversation stays.
  const follow = (e) => { if (e.target.closest('a[href^="/"]') && !(e.ctrlKey || e.metaKey || e.shiftKey) && window.matchMedia("(max-width: 639.98px)").matches) setOpen(false); };
  const speak = (v) => { setLang(v); try { localStorage.setItem("chat-language", v); } catch {} };
  const restart = () => { call.current?.abort(); fresh.current = true; setItems([]); setBusy(false); field.current?.focus(); };
  const update = (fn) => setItems((list) => [...list.slice(0, -1), fn(list.at(-1))]);

  async function send(message) {
    const q = message.trim();
    if (!q || busy) return;
    const ctrl = (call.current = new AbortController());
    setText(""); setBusy(true);
    setItems((l) => [...l, { me: true, text: q }, { text: "", wait: true }]);
    const add = (o) => !ctrl.signal.aborted && update((m) => ({ ...m, wait: o.status ? !m.text : false, text: m.text + (o.text || ""), error: o.error || m.error, pages: o.pages || m.pages }));
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: q, page, lang, fresh: fresh.current }), signal: ctrl.signal });
      if (res.headers.get("content-type")?.includes("ndjson")) {
        fresh.current = false;
        const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
        for (let rest = ""; ;) {
          const { value, done } = await reader.read();
          if (done) break;
          const rows = (rest + value).split("\n");
          rest = rows.pop();
          for (const r of rows) if (r) add(JSON.parse(r));
        }
      } else add(await res.json());
    } catch {
      add({ error: t.lost });
    }
    if (!ctrl.signal.aborted) { update((m) => ({ ...m, wait: false })); setBusy(false); }
  }
  ask.current = send;

  return (
    <>
      <button ref={button} type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="assistant-chat"
        className={`fixed right-4 bottom-4 z-55 flex cursor-pointer items-center gap-2.5 rounded-full bg-linear-to-r from-navy to-navy-2 p-1.5 font-bold text-white shadow-lift ring-2 ring-gold-2 transition hover:-translate-y-1 xl:right-7 xl:bottom-7 ${open ? "max-sm:hidden" : ""}`}>
        <span className="grid size-13 place-items-center overflow-hidden rounded-full bg-[#ebe7fc]">{open ? <X className="size-6 text-navy" /> : <Image src="/images/robot-2.webp" alt="" width={104} height={116} sizes="3.5rem" className="mt-2 h-auto w-11" />}</span>
        <span className="pr-4 max-sm:sr-only">{open ? "Close chat" : "Ask our AI"}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.section id="assistant-chat" lang={lang} role="dialog" aria-label="GRINVEST AI Assistant" onClick={follow} onKeyDown={(e) => e.key === "Escape" && close()}
            initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24, scale: 0.96 }} transition={{ duration: 0.22 }}
            className="fixed z-70 flex flex-col overflow-hidden bg-white shadow-lift max-sm:inset-0 sm:right-4 sm:bottom-24 sm:h-[min(40rem,calc(100dvh-7.5rem))] sm:w-[25rem] sm:rounded-[1.4rem] sm:border sm:border-[#dcd9ef] xl:right-7 xl:bottom-27">
            <header className="flex items-center gap-3 bg-linear-to-r from-navy to-navy-2 px-4 py-3 text-white">
              <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-[#ebe7fc]"><Image src="/images/robot-2.webp" alt="" width={88} height={98} sizes="3rem" className="mt-1.5 h-auto w-9" /></span>
              <div className="min-w-0 flex-1"><h2 className="font-extrabold">GRINVEST AI Assistant</h2><p className="text-[0.83rem] font-medium text-white/85">{t.note}</p></div>
              <button type="button" onClick={restart} aria-label={t.restart} className="grid size-10 cursor-pointer place-items-center rounded-full hover:bg-white/15"><RotateCcw className="size-[1.1rem]" /></button>
              <button type="button" onClick={close} aria-label={t.close} className="grid size-10 cursor-pointer place-items-center rounded-full hover:bg-white/15"><X className="size-5" /></button>
            </header>
            <div className="flex items-center justify-between gap-3 border-b border-[#e4e3f0] px-4 py-2 text-[0.88rem] font-semibold">
              <span aria-hidden="true">{t.choose}</span>
              <div role="group" aria-label={t.choose} className="flex rounded-full bg-[#ebe9f7] p-0.5">
                {chatLanguages.map(([k, name]) => <button key={k} type="button" lang={k} onClick={() => speak(k)} aria-pressed={k === lang} className={`min-h-8 cursor-pointer rounded-full px-4 text-[0.88rem] font-bold transition ${k === lang ? "bg-navy text-white" : "text-navy hover:bg-white"}`}>{name}</button>)}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain bg-[#f7f6fc] px-4 py-4" tabIndex={0} role="log" aria-live="polite" aria-busy={busy} aria-label={t.log}>
              <Bubble>{site.aiWelcome[lang]}</Bubble>
              {!items.length && <ul className="mt-3 grid justify-items-start gap-2">{t.starters.map((s) => <li key={s}><button type="button" onClick={() => send(s)} className="min-h-10 cursor-pointer rounded-full border border-gold bg-white px-4 py-1.5 text-left text-[0.92rem] font-bold text-navy hover:bg-[#fff6e0]">{s}</button></li>)}</ul>}
              {items.map((m, i) => (
                m.me ? <p key={i} className="mt-3 ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-navy px-4 py-2.5 text-[0.97rem] font-medium break-words whitespace-pre-wrap text-white">{m.text}</p>
                  : <div key={i} className="mt-3">
                    {m.wait && !m.text ? <p className="flex w-fit gap-1.5 rounded-2xl rounded-bl-sm bg-white px-4 py-4 shadow-card">{[0, 1, 2].map((d) => <span key={d} className="a-dot size-2 rounded-full bg-navy-2" style={{ animationDelay: `${d * 0.18}s` }} />)}<span className="sr-only">{t.writing}</span></p>
                      : m.text && <Bubble pages={m.pages}>{m.text}</Bubble>}
                    {m.error && <p className="mt-2 rounded-xl bg-[#fdeeec] px-4 py-3 text-[0.93rem] font-semibold text-[#9b241b]">{m.error} <Link href="/contact" className="underline">{t.form}</Link></p>}
                  </div>
              ))}
              {!busy && items.some((m) => !m.me && m.text) && <div className="mt-4 flex flex-wrap items-center gap-2 text-[0.88rem]"><PdfButton kind="chat" make={() => chatReport(items)} className="btn btn-line !min-h-9 !px-3.5 !text-[0.86rem]">{t.pdf}</PdfButton><Link href={bookHref} onClick={() => setOpen(false)} className="btn btn-line !min-h-9 !px-3.5 !text-[0.86rem]">{t.book}</Link></div>}
              <div ref={end} />
            </div>

            <div className="border-t border-[#e4e3f0] px-3 pt-3 pb-2">
              <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex items-end gap-2">
                <label htmlFor="chat-text" className="sr-only">{t.label}</label>
                <textarea ref={field} id="chat-text" rows={1} maxLength={800} value={text} onChange={(e) => setText(e.target.value)} placeholder={t.placeholder}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(text); } }}
                  className="field-sizing-content max-h-32 min-h-11 flex-1 resize-none rounded-2xl border border-[#d9d8ea] px-4 py-2.5 text-[1rem] font-medium text-navy placeholder:text-[#6d7192] focus:border-gold focus:outline-2 focus:outline-offset-0 focus:outline-gold/40" />
                <button type="submit" disabled={busy || !text.trim()} aria-label={t.send} className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-gold text-white transition hover:bg-navy disabled:cursor-default disabled:opacity-45"><SendHorizontal className="size-5" /></button>
              </form>
              <div className="mt-2 flex items-center justify-between gap-3 text-[0.8rem] leading-snug font-medium">
                <p>{t.rules} <Link href="/ai-usage-policy" className="font-bold text-navy underline">{t.policy}</Link></p>
                <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" aria-label={t.whatsapp} className="grid size-10 shrink-0 place-items-center rounded-full bg-[#e6f6eb] text-[#168a3a]"><BrandIcon name="whatsapp" className="size-5" /></a>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}

function Bubble({ children, pages }) {
  return <div className="w-fit max-w-[92%] space-y-2 rounded-2xl rounded-bl-sm bg-white px-4 py-3 text-[0.97rem] leading-relaxed font-medium break-words shadow-card"><Markdown small>{linkPages(children, pages)}</Markdown></div>;
}

export function AskButton({ question, children, className = "btn btn-navy" }) {
  const site = useSite();
  return site.aiOn ? <button type="button" onClick={() => openChat(question)} className={className}><MessageCircle className="size-4" /> {children}</button> : null;
}
