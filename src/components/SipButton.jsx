"use client";

import { TrendingUp } from "lucide-react";
import { useSite } from "./SiteProvider";

// Opens the client's AssetPlus page, where visitors start a SIP.
export default function SipButton({ className = "", children }) {
  const { sipUrl, labels } = useSite();
  return (
    <a href={sipUrl} target="_blank" rel="noopener noreferrer" className={`btn btn-gold ${className}`}>
      <TrendingUp className="size-4" /> {children || labels.sip}<span className="sr-only"> (opens AssetPlus in a new tab)</span>
    </a>
  );
}
