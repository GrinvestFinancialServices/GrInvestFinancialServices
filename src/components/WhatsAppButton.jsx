"use client";

import { usePathname } from "next/navigation";
import BrandIcon from "./BrandIcons";
import { useSite } from "./SiteProvider";
import { waFor, waLink } from "@/lib/whatsapp";

/** Floating button on every page. On a service page the message names that service. */
export default function WhatsAppButton() {
  const site = useSite(), about = waFor[usePathname().slice(1)];
  return (
    <a href={about ? waLink(site, about) : site.whatsappHref} target="_blank" rel="noopener noreferrer" aria-label="Chat with GRINVEST on WhatsApp (opens in a new tab)"
      className={`fixed right-4 z-54 grid size-14 place-items-center rounded-full bg-[#168a3a] text-white shadow-lift ring-2 ring-white transition hover:-translate-y-1 hover:bg-[#0f6e2d] xl:right-7 ${site.aiOn ? "bottom-24 xl:bottom-27" : "bottom-4 xl:bottom-7"}`}><BrandIcon name="whatsapp" className="size-7" /></a>
  );
}
