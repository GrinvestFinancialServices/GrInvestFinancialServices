"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";

/** The map is loaded from Google only after a click, like the videos. */
export default function OfficeMap({ address, label }) {
  const [open, setOpen] = useState(false);
  return open
    ? <iframe src={`https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`} title={`Map: ${address}`} allowFullScreen referrerPolicy="strict-origin-when-cross-origin" className="h-full min-h-[20rem] w-full border-0" />
    : (
      <button type="button" onClick={() => setOpen(true)} className="group relative grid h-full min-h-[20rem] w-full cursor-pointer place-items-center bg-[linear-gradient(#e4e3f0_1px,transparent_1px),linear-gradient(90deg,#e4e3f0_1px,transparent_1px),linear-gradient(135deg,#fffaf0,#eeebfd)] bg-[length:2.6rem_2.6rem,2.6rem_2.6rem,100%_100%] p-6 text-center">
        <span className="flex flex-col items-center"><span className="grid size-16 place-items-center rounded-full bg-linear-to-b from-[#f3cf7d] to-[#c98d22] text-navy shadow-lift transition group-hover:scale-110"><MapPin className="size-8" /></span><span className="btn btn-navy mt-4">{label}</span><span className="mt-3 max-w-[20rem] text-[0.9rem] font-medium">The map comes from Google Maps and loads when you click.</span></span>
      </button>
    );
}
