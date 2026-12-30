"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { runLetterAction } from "@/app/admin/newsletter-actions";

/** While this page is open, it sends the waiting emails in small steps. The scheduler of the server does the same without an open page. */
export default function LetterRun({ id }) {
  const router = useRouter(), [note, setNote] = useState(""), [on, setOn] = useState(true), [round, setRound] = useState(0), started = useRef(-1);
  useEffect(() => {
    if (started.current === round) return;
    started.current = round;
    (async () => {
      setOn(true); setNote("");
      for (;;) {
        const r = await runLetterAction(id).catch(() => ({ ok: false, message: "The connection was lost." }));
        router.refresh();
        if (!r.ok || r.note || !r.left) { setNote(r.message || r.note || ""); setOn(false); return; }
      }
    })();
  }, [id, round, router]);
  return <div role="status" className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-[#f0dcae] bg-[#fffaf0] p-5 font-semibold">{on ? <><LoaderCircle className="size-5 animate-spin text-gold" /> The emails are being sent. You can close this page if the scheduler of the server is set up.</> : <>{note || "Done."} <button type="button" onClick={() => setRound(round + 1)} className="btn btn-line !min-h-10">Try Again</button></>}</div>;
}
