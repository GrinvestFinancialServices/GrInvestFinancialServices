"use client";

import { startTransition, useActionState, useEffect, useId, useRef, useState } from "react";
import { LayoutGrid, LoaderCircle, Table2, Trash2, X } from "lucide-react";

/** Table or grid. Until the person chooses, `view` follows the screen: grid on phones, table on laptops. The choice stays in this browser. */
export function useView(key) {
  const [view, setView] = useState(null);
  useEffect(() => {
    let saved = null;
    try { saved = localStorage.getItem(key); } catch {}
    setView(["table", "grid"].includes(saved) ? saved : window.matchMedia("(min-width: 64rem)").matches ? "table" : "grid");
  }, [key]);
  return [view, (v) => { setView(v); try { localStorage.setItem(key, v); } catch {} }];
}
export const ViewSwitch = ({ view, choose }) => (
  <div role="group" aria-label="View" className="flex rounded-full border border-[#dcd9ef] bg-white p-1">{[["table", "Table", Table2], ["grid", "Grid", LayoutGrid]].map(([k, text, Icon]) => <button key={k} type="button" aria-pressed={view === k} onClick={() => choose(k)} className={`flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-4 font-bold transition ${view === k ? "bg-navy text-white" : "text-navy hover:text-gold"}`}><Icon className="size-4" />{text}</button>)}</div>
);

/** A popup that is open for as long as it is on the page. */
export function Modal({ title, onClose, children }) {
  const box = useRef(null), id = useId();
  useEffect(() => { const d = box.current; if (!d.open) d.showModal(); return () => d.close(); }, []);
  return (
    <dialog ref={box} aria-labelledby={id} onClose={() => box.current && !box.current.open && onClose()} onClick={(e) => e.target === box.current && onClose()} className="modal text-left whitespace-normal">
      <div className="p-5 sm:p-8">
        <div className="mb-6 flex items-start justify-between gap-4"><h2 id={id} className="font-serif text-[1.6rem] leading-tight font-extrabold break-words text-navy">{title}</h2><button type="button" onClick={onClose} aria-label="Close" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-[#f3f1fb] text-navy hover:bg-[#fdf0cf]"><X className="size-5" /></button></div>
        {children}
      </div>
    </dialog>
  );
}

const tones = {
  plain: "border-[#dcd9ef] text-navy hover:border-gold hover:bg-[#fffaf0]", good: "border-[#a9dcb8] text-[#0a6b30] hover:bg-[#e9f8ee]", bad: "border-[#e6b9b5] text-[#b02a20] hover:bg-[#fdf1f0]",
};
export const iconLook = (tone = "plain") => `grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl border bg-white transition disabled:cursor-default disabled:opacity-40 ${tones[tone]}`;
export const IconButton = ({ icon: Icon, label, tone, onClick }) => <button type="button" title={label.split(":")[0]} aria-label={label} onClick={onClick} className={iconLook(tone)}><Icon className="size-[1.15rem]" /></button>;

/** Small icon that runs a server action. With `confirm`, a popup asks first. */
export function IconAction({ icon: Icon, label, tone, action, fields, confirm, disabled }) {
  const [state, send, pending] = useActionState(action, null), [asked, setAsked] = useState(false);
  const run = () => { const f = new FormData(); Object.entries(fields).forEach(([k, v]) => f.set(k, v)); setAsked(false); startTransition(() => send(f)); };
  return (<>
    <button type="button" disabled={pending || disabled} title={label.split(":")[0]} aria-label={label} onClick={() => (confirm ? setAsked(true) : run())} className={iconLook(tone)}>{pending ? <LoaderCircle className="size-[1.15rem] animate-spin" /> : <Icon className="size-[1.15rem]" />}</button>
    {asked && <Modal title={confirm} onClose={() => setAsked(false)}><p className="font-medium">This cannot be undone.</p><div className="mt-6 flex gap-3"><button type="button" onClick={run} className="btn !min-h-11 bg-[#b02a20] !px-6 text-white">Yes, Delete</button><button type="button" autoFocus onClick={() => setAsked(false)} className="btn btn-line !min-h-11 !px-6">Cancel</button></div></Modal>}
    {state && !state.ok && !pending && <span role="alert" className="font-semibold text-[#b02a20]">{state.message}</span>}
  </>);
}
/** The delete button for lists made on the server: an icon cannot be handed from there to the browser. */
export const DeleteIcon = (props) => <IconAction icon={Trash2} tone="bad" {...props} />;
