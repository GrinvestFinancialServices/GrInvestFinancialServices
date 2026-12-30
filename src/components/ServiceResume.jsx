"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import ServiceAccess, { callDesk } from "./ServiceAccess";
import { dayText } from "@/lib/booking";
import { findDesk, requestMarks } from "@/lib/service-desk";

/** For the start page of the Service Centre: a saved form and the status of earlier requests, after the email check. */
export default function ServiceResume() {
  const [state, setState] = useState(null);
  const load = async () => { try { const r = await callDesk(""); setState(r.ok ? r : { mail: false }); } catch { setState({ mail: false }); } };
  useEffect(() => { load(); }, []);
  return (
    <ServiceAccess state={state} onChange={load}>
      {state?.draft && <p className="mt-4 flex flex-wrap items-center gap-3"><span className="font-semibold text-navy">Saved form: {state.draft.services.map((x) => findDesk(x)?.name).join(", ")}</span><Link href={`/service-centre/${state.draft.services[0]}?resume=1`} className="btn btn-gold !min-h-11">Continue It <ArrowRight className="go size-4" /></Link></p>}
      {state?.past?.length > 0 && <ul className="mt-4 grid gap-2">{state.past.map((r) => <li key={r.ref} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-xl bg-white px-4 py-3 font-medium"><span><b className="text-navy">{findDesk(r.service)?.name}</b>, {dayText(r.at.slice(0, 10))}<span className="block text-[0.92rem] tabular-nums">{r.ref}</span></span><span className="rounded-full bg-[#fdeec4] px-3 py-0.5 text-[0.9rem] font-bold text-[#6b4300]">{requestMarks[r.status]}</span></li>)}</ul>}
      {state?.email && !state.draft && !state.past?.length && <p className="mt-3 font-medium">There is no saved form or earlier request for this email yet.</p>}
    </ServiceAccess>
  );
}
