import Link from "next/link";
import { Activity, ArrowRight, BookOpen, Bot, ChartColumn, CircleCheck, Inbox, ListChecks, PenLine, Star } from "lucide-react";
import DayBars from "@/components/admin/DayBars";
import { Badge, Box, Head, Stats, when } from "@/components/admin/Parts";
import { aiReady } from "@/lib/server/ai";
import { requireUser } from "@/lib/server/auth";
import { first, query } from "@/lib/server/db";
import { india, listEnquiries } from "@/lib/server/enquiries";
import { getSettings } from "@/lib/server/settings";

const label = (day) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

export default async function Dashboard() {
  const user = await requireUser(), owner = user.role === "owner", now = Date.now(), day = 86_400_000, since = new Date(now - 15 * day).toISOString();
  const [c, ai, log, s, latest, times] = await Promise.all([
    first("SELECT (SELECT COUNT(*) FROM enquiries) enquiries, (SELECT COUNT(*) FROM enquiries WHERE at > ?) recent, (SELECT COUNT(*) FROM enquiries WHERE status='new') fresh, (SELECT COUNT(*) FROM service_requests WHERE status='new') requests, (SELECT COUNT(*) FROM reviews WHERE status='pending') pending, (SELECT COUNT(*) FROM reviews WHERE status='approved') approved, (SELECT COUNT(*) FROM posts WHERE status='published') posts, (SELECT COUNT(*) FROM posts WHERE status='draft') drafts, (SELECT COUNT(*) FROM posts WHERE status='published' AND reviewed_by='') unread", [new Date(now - 7 * day).toISOString()]),
    first("SELECT COALESCE(SUM(CASE WHEN kind='messages' THEN requests ELSE 0 END),0) messages, COALESCE(SUM(cost),0) spent FROM ai_usage WHERE day > ?", [india(now - 30 * day)]),
    owner ? query("SELECT * FROM audit ORDER BY id DESC LIMIT 5") : [], getSettings(), owner ? listEnquiries({ size: 4 }) : null, owner ? query("SELECT at FROM enquiries WHERE at > ?", [since]) : [],
  ]);
  const days = Array.from({ length: 14 }, (_, i) => india(now - (13 - i) * day)), perDay = times.reduce((m, { at }) => { const k = india(Date.parse(at)); m[k] = (m[k] || 0) + 1; return m; }, {});
  const tiles = [
    owner && ["Enquiries", c.enquiries, `${c.recent} in last 7 days`, "/admin/enquiries", Inbox], ["Reviews waiting", c.pending, `${c.approved} on the website`, "/admin/reviews", Star],
    ["Published articles", c.posts, `${c.drafts} ${c.drafts === 1 ? "draft" : "drafts"}`, "/admin/posts", BookOpen], owner && ["AI messages", ai.messages, `$${ai.spent.toFixed(2)} in 30 days`, "/admin/ai", Bot],
  ].filter(Boolean);
  const todo = [
    owner && c.fresh > 0 && [`${c.fresh} new ${c.fresh === 1 ? "enquiry is" : "enquiries are"} waiting for your call.`, "/admin/enquiries?status=new"],
    owner && c.requests > 0 && [`${c.requests} new service ${c.requests === 1 ? "request is" : "requests are"} waiting.`, "/admin/service-requests"],
    c.pending > 0 && [`${c.pending} ${c.pending === 1 ? "review is" : "reviews are"} waiting for your decision.`, "/admin/reviews"],
    c.unread > 0 && [`${c.unread} published ${c.unread === 1 ? "article has" : "articles have"} not been reviewed by a person yet.`, "/admin/posts"],
    owner && !s.phone && ["No phone number is set. The Call buttons open an email.", "/admin/settings"], owner && !s.whatsapp && ["No WhatsApp number is set. The WhatsApp buttons open an email.", "/admin/settings"],
    owner && !s.arn && ["The ARN number is not filled in.", "/admin/settings"], owner && s.aiOn && !aiReady() && ["The AI key is not set on the server. The assistant gives simple answers only.", "/admin/ai"],
  ].filter(Boolean);
  return (<>
    <section className="relative overflow-hidden rounded-[1.6rem] bg-linear-to-br from-navy via-navy-2 to-[#2c3a8c] p-6 text-white shadow-lift md:p-9">
      <span aria-hidden="true" className="absolute -top-24 -right-16 size-72 rounded-full border-[2.2rem] border-gold-2/15" />
      <div className="relative flex flex-wrap items-end justify-between gap-6">
        <div><p className="font-semibold text-sand">{new Date(now).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kolkata" })}</p>
          <h1 className="mt-1 font-serif text-[2rem] leading-tight font-extrabold md:text-[2.4rem]">Hello, {user.name.split(" ")[0]}</h1>
          <p className="mt-2 text-[1.08rem] font-medium text-white/85">{todo.length ? `${todo.length} ${todo.length === 1 ? "thing needs" : "things need"} your attention.` : "Everything is up to date."}</p></div>
        <div className="flex flex-wrap gap-3"><Link href="/admin/posts/new" className="btn btn-gold !min-h-12"><PenLine className="size-4" /> Write Article</Link><Link href="/admin/reviews" className="btn btn-line !min-h-12"><Star className="size-4 text-gold" /> Check Reviews</Link></div>
      </div>
    </section>

    <Stats items={tiles} className={`mt-6 ${owner ? "xl:grid-cols-4" : ""}`} />

    <div className={`mt-6 grid gap-6 ${owner ? "xl:grid-cols-[1.25fr_1fr]" : ""}`}>
      {owner && <Box className="flex min-w-0 flex-col"><Head icon={ChartColumn}>Enquiries, last 14 days</Head><DayBars unit={["enquiry", "enquiries"]} days={days.map((d) => ({ label: label(d), n: perDay[d] || 0 }))} /></Box>}
      <Box className="min-w-0"><Head icon={ListChecks}>To do</Head>{todo.length ? <ul className="divide-y divide-[#ececf6]">{todo.map(([t, h]) => <li key={t}><Link href={h} className="group flex min-h-13 items-center justify-between gap-4 py-2.5 font-semibold text-navy hover:text-gold">{t}<ArrowRight className="size-5 shrink-0 text-gold transition group-hover:translate-x-1" /></Link></li>)}</ul> : <p className="flex items-center gap-2 font-semibold text-[#0a6b30]"><CircleCheck className="size-5" /> Nothing is open.</p>}</Box>
      {owner && <Box className="flex min-w-0 flex-col"><Head icon={Inbox} action={<Link href="/admin/enquiries" className="font-bold text-navy underline underline-offset-4 hover:text-gold">See all</Link>}>Latest enquiries</Head>
        {latest.items.length ? <ul className="divide-y divide-[#ececf6]">{latest.items.map((r) => <li key={r.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3"><span className="min-w-0"><b className="block break-words text-navy">{r.data?.name || "Cannot be opened"}</b><span className="font-medium">{r.data?.mobile}</span></span><span className="text-right"><Badge look="draft">{r.service}</Badge><span className="mt-1 block text-[0.92rem] font-medium">{when(r.at)}</span></span></li>)}</ul> : <div className="grid flex-1 place-content-center justify-items-center py-6 text-center"><span className="tile grid size-14 place-items-center rounded-2xl"><Inbox className="size-7" /></span><p className="mt-4 text-[1.15rem] font-extrabold text-navy">No enquiries yet</p><p className="mt-1 max-w-[24rem] font-medium">They appear here as soon as someone sends a form.</p></div>}</Box>}
      {owner && <Box className="min-w-0"><Head icon={Activity} action={<Link href="/admin/audit" className="font-bold text-navy underline underline-offset-4 hover:text-gold">Full log</Link>}>Latest activity</Head><ul className="divide-y divide-[#ececf6]">{log.map((l) => <li key={l.id} className="py-2.5 font-medium break-words"><b className="text-navy">{l.action}</b> {l.detail}<span className="block text-[0.92rem]">{l.who}, {when(l.at)}</span></li>)}</ul></Box>}
    </div>
  </>);
}
