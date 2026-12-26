import { Bot } from "lucide-react";
import Link from "next/link";
import { ActionForm, Setting } from "@/components/admin/Form";
import { Badge, Box, Title } from "@/components/admin/Parts";
import { aiSettings } from "@/lib/settings";
import { aiModel, aiReady, spentToday } from "@/lib/server/ai";
import { requireUser } from "@/lib/server/auth";
import { first } from "@/lib/server/db";
import { getSettings } from "@/lib/server/settings";
import { aiSettingsAction } from "../../actions";

export const metadata = { title: "AI Assistant" };

export default async function AiPage() {
  await requireUser("owner");
  const [s, spent, c] = await Promise.all([getSettings(), spentToday(), first("SELECT COUNT(*) chats, COALESCE(SUM(turns),0) turns, COALESCE(SUM(enquired),0) enquired FROM chats")]);
  return (<>
    <Title icon={Bot} text="Switch the assistant on or off, change its welcome message and set limits.">AI Assistant</Title>
    <Box><dl className="grid gap-5 sm:grid-cols-4">{[["Connection", aiReady() ? <Badge look="approved">Key is set</Badge> : <Badge look="warn">No key: simple answers only</Badge>], ["Model", aiModel], ["Cost today (estimate)", `$${spent.toFixed(3)} of $${s.aiBudget}`], ["Last 24 hours", `${c.chats} chats, ${c.turns} messages, ${c.enquired} enquiries`]].map(([k, v]) => <div key={k}><dt className="font-medium">{k}</dt><dd className="mt-1 font-bold text-navy">{v}</dd></div>)}</dl></Box>
    <Box className="mt-6"><ActionForm action={aiSettingsAction}><div className="grid gap-5 sm:grid-cols-2">{aiSettings.map((f) => <Setting key={f[0]} field={f} value={s[f[0]]} />)}</div></ActionForm></Box>
    <Box className="mt-6"><h2 className="text-[1.25rem] font-extrabold text-navy">How it works</h2><ul className="mt-3 list-disc space-y-2 pl-6 font-medium marker:text-gold"><li>It uses your <Link href="/admin/faqs" className="font-bold underline">FAQs</Link> and <Link href="/admin/knowledge" className="font-bold underline">approved knowledge</Link>, live NAV data and the 20 calculators.</li><li>It does not give personal advice. It offers your contact form, and with the visitor’s clear yes, it can send you an enquiry.</li><li>Chats are encrypted and deleted after 24 hours. They cannot be read here.</li><li>When a limit is reached, visitors get simple answers from your FAQs until the next day.</li></ul></Box>
  </>);
}
