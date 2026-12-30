import Link from "next/link";
import { CircleCheck, ClipboardList, Clock, Inbox, MessageSquareHeart } from "lucide-react";
import { Empty, Stats, Tabs, Title } from "@/components/admin/Parts";
import ServiceRequests from "@/components/admin/ServiceRequests";
import { requireUser } from "@/lib/server/auth";
import { listRequests, requestCounts } from "@/lib/server/service-desk";
import { deleteServiceRequestAction, serviceRequestAction } from "../../actions";

export const metadata = { title: "Service Requests" };

export default async function ServiceRequestsPage({ searchParams }) {
  await requireUser("owner");
  const q = await searchParams, show = q.show === "closed" ? "closed" : "open", page = Math.max(1, Math.min(10_000, Number.parseInt(q.page, 10) || 1)), [{ items, pages }, n] = await Promise.all([listRequests({ status: show, page }), requestCounts()]);
  return (<>
    <Title icon={ClipboardList} text="Requests from the Mutual Fund Service Centre. When you mark one as done, the client gets an email with a link for feedback.">Service Requests</Title>
    <Stats className="mb-7 xl:grid-cols-4" items={[["New", n.fresh, "Need your call", null, Inbox], ["In work", n.working, "In progress or waiting", null, Clock], ["Closed", n.closed, "Done or cancelled", null, CircleCheck], ["Feedback", n.feedback, "Answers from clients", null, MessageSquareHeart]]} />
    <div className="mb-5"><Tabs label="Service requests" now={show} tabs={[["open", "Open", Inbox, n.fresh + n.working], ["closed", "Closed", CircleCheck, n.closed]]} /></div>
    {items.length ? <ServiceRequests items={items} change={serviceRequestAction} remove={deleteServiceRequestAction} /> : <Empty icon={ClipboardList} title="Nothing here">{show === "closed" ? "Requests that are done or cancelled appear here." : "New requests appear here as soon as a client sends a form."}</Empty>}
    {pages > 1 && <nav aria-label="Pages" className="mt-6 flex items-center justify-center gap-4 font-bold text-navy">{page > 1 && <Link href={`?show=${show}&page=${page - 1}`} className="btn btn-line">Newer</Link>}<span>Page {page} of {pages}</span>{page < pages && <Link href={`?show=${show}&page=${page + 1}`} className="btn btn-line">Older</Link>}</nav>}
  </>);
}
