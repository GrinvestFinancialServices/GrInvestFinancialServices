"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, ChevronUp, GripVertical, ImageUp, Images, LoaderCircle, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { uploadPictureAction } from "@/app/admin/actions";
import { icons } from "@/components/icons";
import { IconButton, Modal } from "./Lists";
import { box } from "./box";

const small = "flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#dcd9ef] bg-white px-3.5 font-bold text-navy transition hover:border-gold hover:bg-[#fffaf0] disabled:opacity-60";
const Help = ({ children }) => children ? <span className="mt-1 block text-[0.92rem] font-medium">{children}</span> : null;
const Count = ({ n, max }) => n > max * 0.8 ? <span className={`ml-2 text-[0.88rem] font-medium ${n > max ? "text-[#b02a20]" : ""}`}>{n}/{max}</span> : null;
// Light and dark squares, so white and transparent pictures can be seen
const checks = "bg-[#e9e7f4] bg-[conic-gradient(#fff_25%,transparent_0_50%,#fff_0_75%,transparent_0)] bg-[length:1.25rem_1.25rem]";

function Picture({ f, value, set, pictures }) {
  const [busy, setBusy] = useState(false), [problem, setProblem] = useState(""), [open, setOpen] = useState(false), file = useRef(null);
  const send = async (e) => {
    const picked = e.target.files[0]; e.target.value = "";
    if (!picked) return;
    if (picked.size > 4 * 1024 * 1024) return setProblem("Please choose a picture up to 4 MB.");
    setBusy(true); setProblem("");
    try {
      const d = new FormData(); d.set("image", picked); d.set(f.folder ? "logo" : "wide", "1");
      const r = await uploadPictureAction(d);
      if (r?.ok) set(r.url); else setProblem(r?.message || "The picture was not uploaded. Please try again.");
    } catch { setProblem("The picture was not uploaded. Please check your internet and try again."); }
    setBusy(false);
  };
  return (
    <div role="group" aria-label={f.label} className="flex flex-wrap items-center gap-4 rounded-xl border border-[#e4e3f0] bg-[#faf9fd] p-3">
      <span className={`grid h-32 w-44 shrink-0 place-items-center overflow-hidden rounded-lg ${checks}`}>{value ? <img src={value} alt={`${f.label}, now on the page`} className="max-h-32 w-auto max-w-full object-contain" /> : <ImageUp aria-hidden="true" className="size-8 text-navy" />}</span>
      <div className="min-w-0 flex-1 basis-56">
        <b className="block text-navy">{f.label}</b><Help>{f.help || "JPG, PNG or WebP, up to 4 MB."}</Help>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" disabled={busy} onClick={() => file.current.click()} className={small}>{busy ? <LoaderCircle className="size-4 animate-spin" /> : <ImageUp className="size-4 text-gold" />}{busy ? "Uploading…" : "Upload"}</button>
          <button type="button" onClick={() => setOpen(true)} className={small}><Images className="size-4 text-gold" />Choose</button>
          {f.def && value !== f.def && <button type="button" onClick={() => set(f.def)} className={small}><RotateCcw className="size-4 text-gold" />Original</button>}
        </div>
        {problem && <p role="alert" className="mt-2 font-semibold text-[#b02a20]">{problem}</p>}
        <input ref={file} type="file" hidden aria-label={`Upload: ${f.label}`} accept="image/jpeg,image/png,image/webp" onChange={send} />
      </div>
      {open && <Modal title="Choose a picture" onClose={() => setOpen(false)}>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">{pictures.filter((p) => p.startsWith("/images/logos/") === Boolean(f.folder)).map((p) => (
          <li key={p}><button type="button" aria-label={p.split("/").pop().split(".")[0]} aria-pressed={p === value} onClick={() => { set(p); setOpen(false); }} title={p.split("/").pop().split(".")[0]} className={`grid h-28 w-full cursor-pointer place-items-center overflow-hidden rounded-xl border-2 hover:border-gold ${checks} ${p === value ? "border-gold" : "border-transparent"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p} alt="" loading="lazy" className="max-h-28 w-auto max-w-full object-contain" />
          </button></li>))}</ul>
      </Modal>}
    </div>
  );
}

export function IconPick({ f, value, set }) {
  const [open, setOpen] = useState(false), Now = icons[value] || icons.star;
  return (
    <div><b className="block text-navy">{f.label}</b>
      <button type="button" onClick={() => setOpen(true)} aria-label={`Change icon, now ${value}`} className={`${small} mt-1.5`}><Now className="size-5 text-gold" />Change</button>
      {open && <Modal title="Choose an icon" onClose={() => setOpen(false)}>
        <ul className="grid grid-cols-4 gap-2.5 sm:grid-cols-8">{Object.entries(icons).map(([k, I]) => <li key={k}><button type="button" title={k} aria-label={k} aria-pressed={k === value} onClick={() => { set(k); setOpen(false); }} className={`grid h-14 w-full cursor-pointer place-items-center rounded-xl border hover:border-gold hover:bg-[#fffaf0] ${k === value ? "border-gold bg-[#fdf0cf]" : "border-[#dcd9ef]"}`}><I className="size-6 text-navy" /></button></li>)}</ul>
      </Modal>}
    </div>
  );
}

const swap = (list, i, j) => { const x = [...list]; [x[i], x[j]] = [x[j], x[i]]; return x; };
const Move = ({ list, i, set, name }) => (<>
  <button type="button" disabled={!i} title="Move Up" aria-label={`Move Up: ${name}`} onClick={() => set(swap(list, i, i - 1), i - 1)} className="grid size-11 cursor-pointer place-items-center rounded-xl border border-[#dcd9ef] bg-white text-navy hover:border-gold disabled:cursor-default disabled:opacity-40"><ArrowUp className="size-[1.15rem]" /></button>
  <button type="button" disabled={i === list.length - 1} title="Move Down" aria-label={`Move Down: ${name}`} onClick={() => set(swap(list, i, i + 1), i + 1)} className="grid size-11 cursor-pointer place-items-center rounded-xl border border-[#dcd9ef] bg-white text-navy hover:border-gold disabled:cursor-default disabled:opacity-40"><ArrowDown className="size-[1.15rem]" /></button>
</>);

/** An on and off switch with its state in words. */
export const Switch = ({ on, set, name }) => (
  <button type="button" role="switch" aria-checked={on} aria-label={`Show ${name}`} onClick={() => set(!on)} className="flex min-h-11 w-28 shrink-0 cursor-pointer items-center gap-2.5 text-[0.95rem] font-bold text-navy"><span className={`relative h-6 w-12 shrink-0 rounded-full transition ${on ? "bg-gold" : "bg-[#bdbbd2]"}`}><span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${on ? "left-[1.625rem]" : "left-0.5"}`} /></span>{on ? "Shown" : "Hidden"}</button>
);

/** The number of a card. In a long list it is a box: another number moves the card there. */
const Place = ({ i, count, name, move }) => {
  const go = (e) => { const to = Math.min(count, Math.max(1, Math.round(Number(e.target.value)) || i + 1)) - 1; e.target.value = i + 1; if (to !== i) move(to); };
  return <input type="number" inputMode="numeric" min="1" max={count} defaultValue={i + 1} title="Type a new place and press Enter" aria-label={`Place of ${name}, 1 to ${count}`} onFocus={(e) => e.target.select()} onBlur={go} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); go(e); } }} className="no-spin h-11 w-12 shrink-0 rounded-lg border border-[#cfcee4] bg-white text-center font-bold text-navy focus:border-gold focus:outline-2 focus:outline-gold/40" />;
};

/** Name, note and picture of a closed card. */
function Summary({ f, row }) {
  const pic = f.of.find((x) => x.type === "pic"), mark = f.of.find((x) => x.type === "icon"), [first, second] = f.of.filter((x) => ["line", "head", "area"].includes(x.type)).map((x) => String(row[x.key] || "").replace(/\s+/g, " ")), Icon = mark && (icons[row[mark.key]] || icons.star);
  return (<>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    {pic ? (row[pic.key] ? <img src={row[pic.key]} alt="" loading="lazy" className={`h-11 shrink-0 rounded-lg object-contain ${pic.folder ? "w-20 border border-[#e4e3f0] p-1" : "w-11"} ${row.back === "Navy" ? "bg-navy" : "bg-white"} ${row.on === false ? "opacity-40" : ""}`} /> : <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-white"><ImageUp className="size-5 text-gold" /></span>) : Icon && <span className="tile grid size-11 shrink-0 place-items-center rounded-lg"><Icon className="size-5" /></span>}
    <span className="min-w-0 flex-1"><b className={`${pic?.folder ? "line-clamp-2 leading-tight" : "block truncate"} text-navy`}>{first || `New ${f.one}`}</b>{second && <span className="block truncate text-[0.95rem] font-medium">{second}</span>}</span>
  </>);
}
/** A list of cards. They stay closed until Edit is pressed; cards with a single field are always open. */
function Many({ f, value, set, pictures, bare }) {
  const [open, setOpen] = useState(null), simple = f.of.length === 1, long = value.length > 12, shown = f.of.find((x) => x.type === "switch" && x.key === "on");
  const blank = () => Object.fromEntries(f.of.map((x) => [x.key, x.type === "icon" ? x.def || "star" : x.type === "switch" ? x.key === "on" : x.type === "pic" ? (x.folder ? "" : value.at(-1)?.[x.key] || pictures[0]) : x.type === "pick" ? x.options[0] : x.type === "lines" ? [""] : ""]));
  const change = (next, at) => { setOpen(at); set(next); };
  const moveTo = (from, to) => { const next = [...value], [x] = next.splice(from, 1); next.splice(to, 0, x); change(next, open === null ? null : next.indexOf(value[open])); };
  return (
    <div role="group" aria-label={f.label}>{!bare && <b className="text-[1.08rem] text-navy">{f.label}</b>}<Help>{f.help}</Help>
      <ol className={`space-y-3 ${bare && !f.help ? "" : "mt-3"}`}>{value.map((row, i) => {
        const name = `${f.one} ${i + 1}`, opened = simple || open === i;
        return (
          <li key={i} className={`rounded-xl border bg-[#faf9fd] p-3 ${opened && !simple ? "border-gold-2" : "border-[#e4e3f0]"}`}>
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex min-w-0 flex-1 basis-56 items-center gap-3">{long && !f.fixed ? <Place i={i} count={value.length} name={name} move={(to) => moveTo(i, to)} /> : <span className="grid size-7 shrink-0 place-items-center rounded-full bg-navy text-[0.88rem] font-bold text-white">{i + 1}</span>}{simple ? <b className="text-navy first-letter:uppercase">{name}</b> : <Summary f={f} row={row} />}</span>
              <span className="flex flex-wrap gap-2">
                {shown && <Switch on={row.on} name={row.name || name} set={(v) => set(value.map((r, j) => (j === i ? { ...r, on: v } : r)))} />}
                {!simple && <button type="button" aria-expanded={opened} aria-label={`${opened ? "Close" : "Edit"}: ${name}`} onClick={() => setOpen(opened ? null : i)} className={small}>{opened ? <ChevronUp className="size-4 text-gold" /> : <Pencil className="size-4 text-gold" />}{opened ? "Close" : "Edit"}</button>}
                <span className={long && !f.fixed ? "hidden gap-2 sm:flex" : "contents"}><Move list={value} i={i} name={name} set={(next, to) => change(next, open === i ? to : open === to ? i : open)} /></span>
                {!f.fixed && value.length > f.least && <IconButton icon={Trash2} tone="bad" label={`Remove: ${name}`} onClick={() => change(value.filter((_, j) => j !== i), null)} />}
              </span>
            </div>
            {opened && <div className="mt-3 grid gap-4 border-t border-[#e4e3f0] pt-3">{f.of.filter((x) => x !== shown).map((x) => <Field key={x.key} f={x} value={row[x.key]} set={(v) => set(value.map((r, j) => (j === i ? { ...r, [x.key]: v } : r)))} pictures={pictures} />)}</div>}
          </li>);
      })}</ol>
      {!f.fixed && value.length < f.most && <button type="button" onClick={() => change([...value, blank()], value.length)} className="mt-4 flex min-h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gold-2 bg-[#fffaf0] font-bold text-navy transition hover:bg-[#fdf0cf]"><Plus className="size-5 text-gold" />Add {f.one}</button>}
    </div>
  );
}

/** Several choices from a fixed list, in the order in which they are ticked. */
const Checks = ({ f, value, set }) => (
  <fieldset><legend className="font-bold text-navy">{f.label}</legend><Help>{`Tick up to ${f.most}. ${value.length} chosen.`}</Help>
    <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">{f.options.map(([id, name]) => { const on = value.includes(id); return <label key={id} className={`flex min-h-11 items-center gap-3 rounded-xl border px-3 py-1.5 font-semibold text-navy ${on ? "border-gold-2 bg-[#fdf0cf]" : "border-[#dcd9ef] bg-white"} ${!on && value.length >= f.most ? "opacity-50" : "cursor-pointer"}`}><input type="checkbox" checked={on} disabled={!on && value.length >= f.most} onChange={() => set(on ? value.filter((x) => x !== id) : [...value, id])} className="size-5 shrink-0 accent-gold" />{name}</label>; })}</div>
  </fieldset>
);

function Order({ f, value, set }) {
  const [held, setHeld] = useState(null), [over, setOver] = useState(null), end = () => { setHeld(null); setOver(null); };
  const drop = (id) => {
    const from = value.findIndex((x) => x.id === held), to = value.findIndex((x) => x.id === id);
    if (from >= 0 && from !== to) { const next = [...value], [x] = next.splice(from, 1); next.splice(to, 0, x); set(next); }
    end();
  };
  return (
    <div role="group" aria-label={f.label}><Help>{f.help}</Help>
      <ol className="mt-3 space-y-2">{value.map((x, i) => (
        <li key={x.id} draggable onDragStart={(e) => { setHeld(x.id); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", x.id); }} onDragOver={(e) => { if (held) { e.preventDefault(); setOver(x.id); } }} onDrop={(e) => { e.preventDefault(); drop(x.id); }} onDragEnd={end}
          className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border px-2.5 py-1.5 transition ${over === x.id && held !== x.id ? "border-gold bg-[#fdf0cf]" : "border-[#e4e3f0] bg-[#faf9fd]"} ${held === x.id ? "opacity-50" : ""}`}>
          <GripVertical aria-hidden="true" className="size-5 shrink-0 cursor-grab text-navy" /><span className="grid size-7 shrink-0 place-items-center rounded-full bg-navy text-[0.88rem] font-bold text-white">{i + 1}</span>
          <b className={`min-w-0 flex-1 basis-32 ${x.on ? "text-navy" : "text-[#6a6d8a]"}`}>{x.name}</b><Switch on={x.on} name={x.name} set={(v) => set(value.map((o) => (o.id === x.id ? { ...o, on: v } : o)))} /><span className="flex gap-2"><Move list={value} i={i} set={set} name={x.name} /></span>
        </li>))}</ol>
    </div>
  );
}

/** One field of a section. `bare` leaves out the name of a list, because its card shows it. `f` is its description from lib/content/pages.js. */
export default function Field({ f, value, set, pictures, bare }) {
  if (f.type === "pic") return <Picture f={f} value={value} set={set} pictures={pictures} />;
  if (f.type === "icon") return <IconPick f={f} value={value} set={set} />;
  if (f.type === "many") return <Many f={f} value={value} set={set} pictures={pictures} bare={bare} />;
  if (f.type === "checks") return <Checks f={f} value={value} set={set} />;
  if (f.type === "switch") return <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e4e3f0] bg-[#faf9fd] px-3 py-1.5"><b className="text-navy">{f.label}</b><Switch on={value} name={f.label} set={set} /></div>;
  if (f.type === "order") return <Order f={f} value={value} set={set} />;
  if (f.type === "pick") return <label className="block"><b className="text-navy">{f.label}</b><select value={value} onChange={(e) => set(e.target.value)} className={box}>{f.options.map((o) => <option key={o}>{o}</option>)}</select><Help>{f.help}</Help></label>;
  const list = f.type === "lines", text = list ? value.join("\n") : value, change = (e) => set(list ? e.target.value.split("\n") : e.target.value);
  const rows = f.type === "body" ? 24 : f.type === "head" ? 2 : list ? Math.max(3, value.length + 1) : Math.min(9, Math.max(3, Math.ceil(text.length / 85) + 1));
  const help = f.help || (f.type === "head" ? "A new line here is a new line on the page." : list ? `One in each line, up to ${f.most}.` : "");
  return (
    <label className="block"><b className="text-navy">{f.label}</b>{!list && <Count n={text.length} max={f.max} />}{f.optional && <span className="ml-2 text-[0.88rem] font-medium">can be empty</span>}
      {["line", "url"].includes(f.type) ? <input type={f.type === "url" ? "url" : "text"} value={text} onChange={change} className={box} /> : <textarea rows={rows} value={text} onChange={change} className={box} />}
      <Help>{help}</Help>
    </label>
  );
}
