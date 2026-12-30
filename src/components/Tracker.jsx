"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { track } from "@/lib/stats";

/** Counts page views and clicks on WhatsApp and Call links for the admin panel. Only totals, nothing about the visitor. */
export default function Tracker() {
  const path = usePathname();
  useEffect(() => { track("view", path); }, [path]);
  useEffect(() => {
    const on = (e) => { const href = e.target.closest?.("a")?.href || ""; if (/^https:\/\/wa\.me\//.test(href)) track("whatsapp", location.pathname); else if (href.startsWith("tel:")) track("call", location.pathname); };
    document.addEventListener("click", on);
    return () => document.removeEventListener("click", on);
  }, []);
  return null;
}
