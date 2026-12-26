"use client";

import { useId, useRef, useState } from "react";
import { X } from "lucide-react";

/** A button that opens its content in a popup. Text that was typed stays when the popup is closed and opened again. */
export default function Popup({ label, title, text, className = "btn btn-gold", children }) {
  const box = useRef(null), id = useId(), [round, setRound] = useState(0);
  // After a form was sent, the next opening starts with an empty form.
  const closed = () => box.current?.querySelector("[data-sent]") && setRound((n) => n + 1);
  return (<>
    <button type="button" aria-haspopup="dialog" onClick={() => box.current.showModal()} className={className}>{label}</button>
    <dialog ref={box} aria-labelledby={id} onClose={closed} onClick={(e) => e.target === box.current && box.current.close()} className="modal text-left">
      <div className="p-5 sm:p-8">
        <div className="mb-6 flex items-start justify-between gap-4"><div><h2 id={id} className="h2">{title}</h2>{text && <p className="mt-2 font-medium">{text}</p>}</div>
          <button type="button" onClick={() => box.current.close()} aria-label="Close" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-[#f3f1fb] text-navy hover:bg-[#fdf0cf]"><X className="size-5" /></button></div>
        <div key={round}>{children}</div>
      </div>
    </dialog>
  </>);
}
