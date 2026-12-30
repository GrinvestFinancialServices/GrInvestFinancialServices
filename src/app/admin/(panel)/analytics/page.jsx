import Link from "next/link";
import { Activity, Calculator, CalendarDays, ChartColumn, ClipboardList, Eye, FileDown, Inbox, MessageCircle, Phone, UsersRound } from "lucide-react";
import DayBars from "@/components/admin/DayBars";
import { Box, Head, Stats, Title } from "@/components/admin/Parts";
import { indiaDay, isDay, topics } from "@/lib/booking";
import { findCalculator } from "@/lib/calculators";
import { findDesk } from "@/lib/service-desk";
import { longDate, number } from "@/lib/format";
import { requireUser } from "@/lib/server/auth";
import { readStats } from "@/lib/server/stats";
import { pdfKinds } from "@/lib/stats";

export const metadata = { title: "Analytics" };

const DAY = 86_400_000, short = (d) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }), monthName = (m) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-IN", { month: "short", year: "2-digit", timeZone: "UTC" });
/** A list with one bar per row. The number is always written next to it. */
function Bars({ rows, empty }) {
  const top = Math.max(1, ...rows.map(([, n]) => n));
  return rows.length ? <ul className="grid gap-3.5">{rows.map(([name, n, href]) => <li key={name}><span className="flex justify-between gap-4 font-semibold"><span className="min-w-0 break-words text-navy">{href ? <Link href={href} target="_blank" prefetch={false} className="hover:text-gold">{name}</Link> : name}</span><b className="text-navy tabular-nums">{number(n)}</b></span><span aria-hidden="true" className="mt-1.5 block h-2 rounded-full bg-[#f0eefb]"><span className="block h-full rounded-full bg-[#3b4fc4]" style={{ width: `${Math.max(2, (n / top) * 100)}%` }} /></span></li>)}</ul> : <p className="font-medium">{empty}</p>;
}

export default async function AnalyticsPage({ searchParams }) {
  await requireUser("owner");
  const q = await searchParams, now = Date.now(), today = indiaDay(now), back = (n) => indiaDay(now - n * DAY);
  const ranges = { today: ["Today", today, today], week: ["Last 7 days", back(6), today], days: ["Last 30 days", back(29), today], month: ["This month", `${today.slice(0, 8)}01`, today] };
  const own = isDay(q.from) && isDay(q.to) && q.from <= q.to && Date.parse(q.to) - Date.parse(q.from) <= 400 * DAY, key = own ? "" : Object.hasOwn(ranges, String(q.range)) ? q.range : "days", [from, to] = own ? [q.from, q.to] : ranges[key].slice(1);
  const s = await readStats(from, to), at = (d, kind) => Number(s.days.find((x) => x.day === d && x.kind === kind)?.n || 0);
  const days = []; for (let t = Date.parse(from); t <= Math.min(Date.parse(to), Date.parse(today)) && days.length < 401; t += DAY) days.push(new Date(t).toISOString().slice(0, 10));
  const months = Array.from({ length: 12 }, (_, i) => { const d = new Date(`${today.slice(0, 7)}-01T00:00:00Z`); d.setUTCMonth(d.getUTCMonth() - 11 + i); return d.toISOString().slice(0, 7); }), sum = (list) => list.reduce((n, r) => n + Number(r.n), 0);
  const chip = (on) => `flex min-h-11 items-center rounded-full px-4 font-bold ${on ? "bg-navy text-white" : "border border-[#dcd9ef] bg-white text-navy hover:border-gold"}`, field = "min-h-11 rounded-xl border border-[#d9d8ea] bg-white px-3 font-semibold text-navy";
  return (<>
    <Title icon={Activity} text={s.since ? `Real counts of this website since ${longDate(s.since)}. Only daily totals are kept, nothing about a single visitor.` : "Counting starts with the first visit after this version is online. Until then there is nothing to show."}>Analytics</Title>
    <div className="mb-6 flex flex-wrap items-end gap-3"><nav aria-label="Period" className="flex flex-wrap gap-2">{Object.entries(ranges).map(([k, [t]]) => <Link key={k} href={`?range=${k}`} aria-current={key === k ? "page" : undefined} className={chip(key === k)}>{t}</Link>)}</nav>
      <form action="/admin/analytics" className="flex flex-wrap items-end gap-2"><label className="font-semibold">From <input type="date" name="from" defaultValue={from} max={today} required className={field} /></label><label className="font-semibold">to <input type="date" name="to" defaultValue={to} max={today} required className={field} /></label><button type="submit" className="btn btn-line !min-h-11">Show</button></form></div>
    <Stats className="lg:grid-cols-4" items={[
      ["Visitors", s.sum("visitor"), "Counted once a day", null, UsersRound], ["Page views", s.sum("view"), "All pages", null, Eye], ["Enquiries", sum(s.enquiries), "All forms", "/admin/enquiries", Inbox], ["Appointments", sum(s.booked), "Requests", "/admin/appointments", CalendarDays],
      ["Calculators used", s.sum("calculator"), "Visits with own figures", null, Calculator], ["PDF downloads", s.sum("pdf"), "All reports", null, FileDown], ["WhatsApp clicks", s.sum("whatsapp"), "All buttons", null, MessageCircle], ["Call clicks", s.sum("call"), "All buttons", null, Phone],
    ]} />
    <div className="mt-6 grid gap-6 xl:grid-cols-2">
      {days.length > 1 && days.length <= 62 && <Box className="flex min-w-0 flex-col xl:col-span-2"><Head icon={ChartColumn}>Visitors per day</Head><DayBars key={`${from}${to}`} end={short(days.at(-1))} unit={["visitor", "visitors"]} days={days.map((d) => ({ label: short(d), n: at(d, "visitor") }))} /></Box>}
      <Box className="min-w-0"><Head icon={Eye}>Most visited pages</Head><Bars rows={s.of("view").slice(0, 10).map(([p, n]) => [p === "/" ? "Home" : p, n, p.includes("[") ? null : p])} empty="No page views in this period." /></Box>
      <Box className="min-w-0"><Head icon={Calculator}>Popular calculators</Head><Bars rows={s.of("calculator").slice(0, 10).map(([k, n]) => [findCalculator(k)?.name || k, n, `/calculators/${k}`])} empty="No calculator was used in this period." /></Box>
      <Box className="min-w-0"><Head icon={Inbox}>Enquiries by service</Head><Bars rows={s.enquiries.map((r) => [r.service, Number(r.n)])} empty="No enquiries in this period." /></Box>
      <Box className="min-w-0"><Head icon={CalendarDays}>Appointment requests</Head><Bars rows={s.booked.map((r) => [topics[r.topic] || r.topic, Number(r.n)])} empty="No appointment requests in this period." /></Box>
      <Box className="min-w-0"><Head icon={ClipboardList}>Service requests</Head><Bars rows={s.requests.map((r) => [findDesk(r.service)?.name || r.service, Number(r.n)])} empty="No service requests in this period." /></Box>
      <Box className="min-w-0"><Head icon={FileDown}>PDF downloads</Head><Bars rows={s.of("pdf").map(([k, n]) => [pdfKinds[k] || k, n])} empty="No PDF was downloaded in this period." /></Box>
      <Box className="min-w-0"><Head icon={MessageCircle}>WhatsApp clicks by page</Head><Bars rows={s.of("whatsapp").slice(0, 10).map(([p, n]) => [p === "/" ? "Home" : p, n])} empty="No clicks in this period." /></Box>
      <Box className="flex min-w-0 flex-col xl:col-span-2"><Head icon={ChartColumn}>Enquiries per month, last 12 months</Head><DayBars key="months" end={monthName(months.at(-1))} joiner="in" unit={["enquiry", "enquiries"]} days={months.map((m) => ({ label: monthName(m), n: s.months[m] || 0 }))} /></Box>
    </div>
  </>);
}
