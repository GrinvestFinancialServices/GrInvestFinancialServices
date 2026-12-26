"use client";

import "quill/dist/quill.snow.css";
import { useEffect, useRef, useState } from "react";
import { ImagePlus, LoaderCircle } from "lucide-react";
import { box } from "./box";
import { Modal } from "./Lists";

const toolbar = [[{ header: [2, 3, 4, false] }], ["bold", "italic", "underline", "strike"], [{ list: "ordered" }, { list: "bullet" }], ["blockquote", "link", "image"], [{ align: [] }], ["clean"]];
const formats = ["header", "bold", "italic", "underline", "strike", "list", "blockquote", "link", "image", "align"];
const kinds = ["image/jpeg", "image/png", "image/webp"];

/** Quill editor. `upload(file)` stores a picture and answers { ok, url, message }. `onChange` gets the HTML and the plain text. */
export default function RichText({ value, onChange, upload }) {
  const holder = useRef(null), quill = useRef(null), place = useRef(0), calls = useRef({}), [ready, setReady] = useState(false), [asking, setAsking] = useState(false), [note, setNote] = useState("");
  useEffect(() => { calls.current = { onChange, upload }; });

  const insert = (url, alt = "") => {
    const q = quill.current, at = Math.min(place.current, q.getLength() - 1);
    q.insertEmbed(at, "image", url, "user");
    if (alt) q.formatText(at, 1, "alt", alt, "user");
    q.insertText(at + 1, "\n", "user"); q.setSelection(at + 2, 0, "silent"); place.current = at + 2;
  };
  const store = async (file) => {
    if (!kinds.includes(file.type) || file.size > 4 * 1024 * 1024) return { ok: false, message: "Please choose a JPG, PNG or WebP picture up to 4 MB." };
    try { return (await calls.current.upload(file)) || { ok: false, message: "The picture was not uploaded." }; } catch { return { ok: false, message: "The picture was not uploaded. Please try again." }; }
  };

  useEffect(() => {
    let live = true;
    const root = holder.current;
    import("quill").then(({ default: Quill }) => {
      if (!live) return;
      const area = root.appendChild(document.createElement("div"));
      const q = quill.current = new Quill(area, {
        theme: "snow", formats, placeholder: "Write your article here…",
        modules: {
          toolbar: { container: toolbar, handlers: { image: () => { place.current = q.getSelection(true)?.index ?? q.getLength(); setAsking(true); } } },
          keyboard: { bindings: { tab: null } }, // Tab moves to the next field, as everywhere else
          // Pictures that are dropped or pasted are uploaded too, never stored inside the text.
          uploader: { mimetypes: kinds, handler: async (range, files) => { place.current = range.index; setNote("Uploading…"); for (const f of files) { const a = await store(f); if (!a.ok) return setNote(a.message); insert(a.url); } setNote(""); } },
        },
      });
      q.clipboard.dangerouslyPasteHTML(value, "silent"); // cleaned by the server
      q.history.clear();
      q.root.setAttribute("aria-label", "Article"); q.root.setAttribute("role", "textbox"); q.root.setAttribute("aria-multiline", "true"); q.root.classList.add("article");
      const tell = () => calls.current.onChange(q.getText().trim() || q.root.querySelector("img") ? q.getSemanticHTML() : "", q.getText().trim());
      q.on("text-change", tell); setReady(true);
    });
    return () => { live = false; quill.current = null; root.replaceChildren(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="rich">
      {!ready && <p className="flex min-h-60 items-center justify-center gap-2 rounded-2xl border border-[#cfcee4] font-semibold"><LoaderCircle className="size-5 animate-spin text-gold" /> Opening the editor…</p>}
      <div ref={holder} className={ready ? "" : "hidden"} />
      <p role="status" className="mt-2 font-semibold text-[#b02a20]">{note}</p>
      {asking && <PictureBox store={store} onClose={() => setAsking(false)} onDone={(url, alt) => { setAsking(false); insert(url, alt); }} />}
    </div>
  );
}

function PictureBox({ store, onClose, onDone }) {
  const [file, setFile] = useState(null), [alt, setAlt] = useState(""), [busy, setBusy] = useState(false), [problem, setProblem] = useState("");
  const add = async () => {
    if (!file) return setProblem("Please choose a picture.");
    setBusy(true); setProblem("");
    const a = await store(file);
    if (a.ok) return onDone(a.url, alt.trim());
    setBusy(false); setProblem(a.message);
  };
  return (
    <Modal title="Add a picture" onClose={onClose}>
      <label className="block"><b className="text-navy">Picture</b><input type="file" accept={kinds.join(",")} onChange={(e) => setFile(e.target.files[0] || null)} className={box} /><span className="mt-1 block text-[0.92rem]">JPG, PNG or WebP, up to 4 MB.</span></label>
      <label className="mt-4 block"><b className="text-navy">What does it show?</b><input value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={200} placeholder="e.g. A couple planning their savings" className={box} /><span className="mt-1 block text-[0.92rem]">Helps Google and people who cannot see the picture.</span></label>
      <button type="button" onClick={add} disabled={busy} className="btn btn-navy mt-6 disabled:opacity-60">{busy ? <><LoaderCircle className="size-4 animate-spin" /> Uploading…</> : <><ImagePlus className="size-4 text-gold-2" /> Add to Article</>}</button>
      <p role="alert" className="mt-3 font-semibold text-[#b02a20]">{problem}</p>
    </Modal>
  );
}
