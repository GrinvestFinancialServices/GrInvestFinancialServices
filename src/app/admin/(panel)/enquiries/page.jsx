import Link from "next/link";
import { CalendarCheck, CalendarDays, Download, Inbox, PhoneCall } from "lucide-react";
import EnquiryList from "@/components/admin/EnquiryList";
import { Empty, Stats, Title } from "@/components/admin/Parts";
import { enquiryMarks } from "@/lib/enquiry";
import { requireUser } from "@/lib/server/auth";
import { enquiryCounts, enquiryStats, listEnquiries, refOf } from "@/lib/server/enquiries";
import { deleteEnquiryAction, markEnquiryAction } from "../../actions";

export const metadata = { title: "Enquiries" };

const Chips = ({ label, items }) => <nav aria-label={label} className="flex flex-wrap gap-2">{items.map(([text, n, href, on]) => <Link key={text} href={href} aria-current={on ? "page" : undefined} className={`flex min-h-11 items-center rounded-full px-4 font-bold ${on ? "bg-navy text-white" : "border border-[#dcd9ef] bg-white text-navy hover:border-gold"}`}>{text} ({n})</Link>)}</nav>;

export default async function EnquiriesPage({ searchParams }) {
  await requireUser("owner");
  const q = await searchParams, page = Math.min(100_000, Math.max(1, Number.parseInt(q.page, 10) || 1)), [counts, n] = await Promise.all([enquiryCounts(), enquiryStats()]);
  const service = counts.some((c) => c.service === q.service) ? q.service : "", status = Object.hasOwn(enquiryMarks, String(q.status)) ? String(q.status) : "";
  const e = await listEnquiries({ page, service, status }), top = [...counts].sort((a, b) => b.n - a.n)[0];
  const link = (change) => { const p = Object.entries({ service, status, ...change }).filter(([, v]) => v); return p.length ? `?${new URLSearchParams(p)}` : "/admin/enquiries"; };
  return (<>
    <Title icon={Inbox} action={n.total > 0 && <a href="/admin/enquiries/export" download className="btn btn-gold"><Download className="size-4" /> Excel (CSV)</a>}>Enquiries</Title>
    <Stats className="mb-7 xl:grid-cols-4" items={[
      ["All enquiries", n.total, top ? `Most: ${top.service}` : "None yet", "/admin/enquiries", Inbox], ["To call", n.new, "Not contacted yet", "/admin/enquiries?status=new", PhoneCall],
      ["Today", n.today, "Since midnight", null, CalendarCheck], ["This week", n.week, "Last 7 days", null, CalendarDays],
    ]} />
    {n.total > 0 && (
      <EnquiryList items={e.items.map(({ id, at, source, service: s, status: m, data, ref }) => ({ id, ref: refOf({ id, ref }), at, source, service: s, status: m, data }))} mark={markEnquiryAction} remove={deleteEnquiryAction}>
        <Chips label="Filter by status" items={[["All", n.total, link({ status: "" }), !status], ...Object.entries(enquiryMarks).map(([k, text]) => [text, n[k], link({ status: k }), status === k])]} />
      </EnquiryList>
    )}
    {n.total > 0 && counts.length > 1 && <div className="mt-6"><p className="mb-2 font-bold text-navy">Service</p><Chips label="Filter by service" items={[["All services", n.total, link({ service: "" }), !service], ...counts.map((c) => [c.service, c.n, link({ service: c.service }), service === c.service])]} /></div>}
    {!e.total && <div className="mt-5"><Empty icon={Inbox} title={n.total ? "Nothing here" : "No enquiries yet"}>{n.total ? "No enquiry matches this filter." : "New ones appear here as soon as someone sends a form on the website."}</Empty></div>}
    {e.pages > 1 && <nav aria-label="Pages" className="mt-6 flex items-center gap-4 font-bold">{page > 1 && <Link href={link({ page: page - 1 })} className="btn btn-line">Newer</Link>}<span>Page {page} of {e.pages}</span>{page < e.pages && <Link href={link({ page: page + 1 })} className="btn btn-line">Older</Link>}</nav>}
  </>);
}
