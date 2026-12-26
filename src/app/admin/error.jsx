"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";

export default function AdminError({ reset }) {
  return (
    <main id="main" className="grid min-h-dvh place-items-center px-4 text-center">
      <div><h1 className="h2">This page could not be loaded</h1><p className="mx-auto mt-3 max-w-[32rem] text-[1.05rem] font-medium">The database may not be reachable. Your data is safe. Please try again in a moment.</p>
        <p className="mt-6 flex flex-wrap justify-center gap-3"><button type="button" onClick={reset} className="btn btn-gold"><RotateCcw className="size-4" /> Try Again</button><Link href="/admin" className="btn btn-line">Dashboard</Link></p></div>
    </main>
  );
}
