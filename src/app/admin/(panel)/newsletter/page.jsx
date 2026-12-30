import Link from "next/link";
import { CalendarClock, CircleX, Download, Mails, Plus, Send, TriangleAlert, UserRoundCheck, UserRoundMinus, UsersRound } from "lucide-react";
import { DeleteIcon } from "@/components/admin/Lists";
import { Badge, Box, Empty, Stats, Tabs, Title, when } from "@/components/admin/Parts";
import { letterMarks, newsTopics, rhythmText, topicKeys } from "@/lib/newsletter";
import { requireUser } from "@/lib/server/auth";
import { first } from "@/lib/server/db";
import { listLetters, listSubscribers, newsCounts } from "@/lib/server/newsletter";
import { mailReady } from "@/lib/server/outbox";
import { deleteSubscriberAction } from "../../newsletter-actions";

export const metadata = { title: "Newsletter" };
const letterLook = { draft: "draft", scheduled: "pending", sending: "pending", sent: "approved", stopped: "rejected" };

export default async function NewsletterAdmin({ searchParams }) {
  await requireUser("owner");
  const q = await searchParams, show = ["active", "pending"].includes(q.show) ? q.show : "letters", topic = topicKeys.includes(q.topic) ? q.topic : "";
  const [n, letters, people, run] = await Promise.all([newsCounts(), show === "letters" ? listLetters() : [], show === "letters" ? [] : listSubscribers({ status: show, topic }), first("SELECT value FROM settings WHERE key = 'scheduler'")]);
  const late = !run || Date.now() - Date.parse(run.value) > 3_600_000;
  return (<>
    <Title icon={Mails} text="Write to everyone who confirmed their email address on the website." action={<Link href="/admin/newsletter/new" className="btn btn-gold"><Plus className="size-4" /> New Newsletter</Link>}>Newsletter</Title>
    {(!mailReady() || late) && <Box className="mb-6 !border-[#f0dcae] !bg-[#fffaf0]"><ul className="space-y-2 font-semibold">{!mailReady() && <li className="flex gap-3"><TriangleAlert className="mt-0.5 size-5 shrink-0 text-gold" />No email service is set up on the server (BREVO_API_KEY). The website hides the subscription form until then.</li>}{late && <li className="flex gap-3"><TriangleAlert className="mt-0.5 size-5 shrink-0 text-gold" />{run ? `The scheduler ran last on ${when(run.value)}.` : "The scheduler of the server has not run yet."} Scheduled newsletters and appointment reminders need it. “Send Now” works without it.</li>}</ul></Box>}
    <Stats className="mb-7 xl:grid-cols-4" items={[["Subscribers", n.active, "Confirmed", "?show=active", UserRoundCheck], ["Not confirmed", n.pending, "Deleted after 7 days", "?show=pending", UsersRound], ["Sent", n.sent, n.failed ? `${n.failed} failed, in 30 days` : "In 30 days", null, Send], ["Unsubscribed", n.gone, "Addresses are deleted", null, UserRoundMinus]]} />
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><Tabs label="Newsletter lists" now={show} tabs={[["letters", "Newsletters", Mails, letters.length || "all"], ["active", "Subscribers", UserRoundCheck, n.active], ["pending", "Not confirmed", UsersRound, n.pending]]} />{n.active > 0 && <a href="/admin/newsletter/export" download className="btn btn-line"><Download className="size-4 text-gold" /> CSV for Excel</a>}</div>
    {show === "letters" ? (letters.length ? <ul className="grid gap-4 xl:grid-cols-2">{letters.map((l) => (
      <li key={l.id}><Link href={`/admin/newsletter/${l.id}`} className="block h-full rounded-2xl border border-[#e4e3f0] bg-white p-5 shadow-card transition hover:border-gold-2 md:p-6">
        <span className="flex flex-wrap items-center gap-2"><Badge look={letterLook[l.status]}>{letterMarks[l.status]}</Badge>{l.every && <Badge look="draft">{rhythmText(l.every)}</Badge>}</span>
        <b className="mt-2.5 block text-[1.2rem] leading-snug break-words text-navy">{l.subject}</b><span className="mt-1 block text-[0.95rem] font-medium">{l.topics.map((t) => newsTopics[t]).join(", ")}</span>
        <span className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-semibold">{l.status === "scheduled" ? <span className="flex items-center gap-2"><CalendarClock className="size-4 text-gold" />{when(l.send_at)}</span> : l.total > 0 ? <><span className="flex items-center gap-2"><Send className="size-4 text-gold" />{l.sent} of {l.total} sent</span>{l.failed > 0 && <span className="flex items-center gap-2 text-[#b02a20]"><CircleX className="size-4" />{l.failed} failed</span>}</> : <span>{when(l.at)}</span>}</span>
      </Link></li>))}</ul> : <Empty icon={Mails} title="No newsletters yet" />)
      : (<>
        <nav aria-label="Topic" className="mb-5 flex flex-wrap gap-2">{[["", "All topics"], ...Object.entries(newsTopics)].map(([k, t]) => <Link key={k} href={`?show=${show}${k && `&topic=${k}`}`} aria-current={topic === k ? "true" : undefined} className={`flex min-h-10 items-center rounded-full border px-4 text-[0.94rem] font-bold ${topic === k ? "border-gold bg-[#fff6e0] text-navy" : "border-[#dcd9ef] bg-white text-navy hover:border-gold"}`}>{t}</Link>)}</nav>
        {people.length ? <div className="overflow-x-auto rounded-2xl border border-[#e4e3f0] bg-white shadow-card"><table className="w-full min-w-[44rem] text-left"><thead className="bg-navy text-white"><tr>{["Email", "Topics", show === "active" ? "Confirmed" : "Asked", ""].map((h, i) => <th key={i} scope="col" className="px-5 py-3.5 font-bold">{h || <span className="sr-only">Actions</span>}</th>)}</tr></thead><tbody className="divide-y divide-[#ececf6]">{people.map((p) => <tr key={p.id}><td className="px-5 py-3 font-bold break-all text-navy">{p.email || "Cannot be opened"}</td><td className="px-5 py-3 text-[0.95rem] font-medium">{p.topics.length === topicKeys.length ? "All topics" : p.topics.map((t) => newsTopics[t]).join(", ")}</td><td className="px-5 py-3 font-medium whitespace-nowrap">{when(p.confirmed || p.at)}</td><td className="px-5 py-3"><DeleteIcon label={`Delete: ${p.email}`} action={deleteSubscriberAction} fields={{ id: p.id }} confirm="Delete this subscriber?" /></td></tr>)}</tbody></table></div> : <Empty icon={UsersRound} title="Nobody in this list" />}
        {people.length === 500 && <p className="mt-4 font-medium">The newest 500 are shown. The CSV file has all of them.</p>}
      </>)}
  </>);
}
