"use client";

import { RotateCcw } from "lucide-react";
import Notice from "@/components/Notice";

export default function ErrorPage({ reset }) {
  return (
    <Notice kicker="Sorry" title="Something" accent="went wrong" text="This page could not be loaded just now. Please try again in a moment.">
      <button type="button" onClick={reset} className="btn btn-gold"><RotateCcw className="size-4" /> Try Again</button>
    </Notice>
  );
}
