import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CircleX, Clock, Mails, Send, SkipForward } from "lucide-react";
import LetterEditor from "@/components/admin/LetterEditor";
import LetterRun from "@/components/admin/LetterRun";
import { ActionButton } from "@/components/admin/Form";
import { Badge, Box, Head, Stats, Title, when } from "@/components/admin/Parts";
import { letterMarks, rhythmText } from "@/lib/newsletter";
import { articleHtml } from "@/lib/server/article";
import { requireUser } from "@/lib/server/auth";
import { first } from "@/lib/server/db";
import { letterReport, readLetter } from "@/lib/server/newsletter";
import { mailReady } from "@/lib/server/outbox";
import { deleteLetterAction, stopLetterAction } from "../../../newsletter-actions";

export const metadata = { title: "Newsletter" };
const looks = { draft: "draft", scheduled: "pending", sending: "pending", sent: "approved", stopped: "rejected" };

export default async function LetterPage({ params }) {
  await requireUser("owner");
  const { id } = await params, l = id === "new" ? null : /^\d{1,12}$/.test(id) ? readLetter(await first("SELECT * FROM letters WHERE id = ?", [Number(id)])) : undefined;
  if (l === undefined || (id !== "new" && !l)) notFound();
  const sent = l && ["sending", "sent", "stopped"].includes(l.status), r = sent && await letterReport(l.id), html = l ? articleHtml(l.body) : "";
  return (<>
    <Link href="/admin/newsletter" className="mb-3 inline-flex min-h-10 items-center gap-2 font-bold text-navy hover:text-gold"><ArrowLeft className="size-4 text-gold" />All newsletters</Link>
    <Title icon={Mails} action={l && <span className="flex flex-wrap items-center gap-2"><Badge look={looks[l.status]}>{letterMarks[l.status]}</Badge>{l.status === "scheduled" && <Badge look="draft">{l.every ? `${rhythmText(l.every)}, next: ` : ""}{when(l.send_at)}</Badge>}</span>}>{!l ? "New newsletter" : sent ? l.subject : "Edit newsletter"}</Title>
    {l?.status === "sending" && <LetterRun id={l.id} />}
    {sent ? (<>
      <Stats className="mb-7 xl:grid-cols-4" items={[["Sent", r.counts.sent || 0, "Accepted by the mail server", null, Send], ["Failed", r.counts.failed || 0, "See the list below", null, CircleX], ["Waiting", (r.counts.waiting || 0) + (r.counts.sending || 0), "Sent next", null, Clock], ["Skipped", r.counts.skipped || 0, "Unsubscribed or stopped", null, SkipForward]]} />
      {r.failed.length > 0 && <Box className="mb-6"><Head icon={CircleX}>Failed emails</Head><ul className="divide-y divide-[#ececf6]">{r.failed.map((x, i) => <li key={i} className="py-3"><b className="break-all text-navy">{x.email}</b><span className="block font-medium break-words">{x.error} ({when(x.at)})</span></li>)}</ul></Box>}
      <Box><Head>Text</Head><div className="article" dangerouslySetInnerHTML={{ __html: html || "<p>Only new articles were sent.</p>" }} /></Box>
    </>) : <LetterEditor letter={l && { ...l, body: html }} ready={mailReady()} />}
    {l && <div className="mt-6 flex flex-wrap gap-3">{["scheduled", "sending"].includes(l.status) && <ActionButton key="s" action={stopLetterAction} fields={{ id: l.id }} confirm={l.status === "sending" ? "Stop? The emails that wait are not sent." : "Take it off the schedule?"}>{l.status === "sending" ? "Stop Sending" : "Cancel Schedule"}</ActionButton>}{l.status !== "sending" && <ActionButton key="d" action={deleteLetterAction} fields={{ id: l.id }} confirm="Delete this newsletter and its report?">Delete Newsletter</ActionButton>}</div>}
  </>);
}
