import Link from "next/link";
import { Ban, CircleCheck, Clock, Plus, Star } from "lucide-react";
import Popup from "@/components/Popup";
import { ActionForm } from "@/components/admin/Form";
import { Empty, Stats, Title } from "@/components/admin/Parts";
import ReviewFields from "@/components/admin/ReviewFields";
import ReviewList from "@/components/admin/ReviewList";
import { requireUser } from "@/lib/server/auth";
import { first, query } from "@/lib/server/db";
import { getOffer } from "@/lib/server/settings";
import { topicsFor } from "@/lib/review";
import { deleteReviewAction, reviewStatusAction, saveReviewAction } from "../../actions";

export const metadata = { title: "Testimonials" };
const tabs = [["pending", "Waiting", Clock], ["approved", "On the website", CircleCheck], ["rejected", "Taken down", Ban]];

export default async function ReviewsAdmin({ searchParams }) {
  await requireUser();
  const want = (await searchParams).show, topics = topicsFor(await getOffer());
  const n = await first("SELECT COUNT(CASE WHEN status='pending' THEN 1 END) AS pending, COUNT(CASE WHEN status='approved' THEN 1 END) AS approved, COUNT(CASE WHEN status='rejected' THEN 1 END) AS rejected, COUNT(CASE WHEN status='approved' AND source='sample' THEN 1 END) AS samples, AVG(CASE WHEN status='approved' AND source<>'sample' THEN rating * 1.0 END) AS average FROM reviews");
  const tab = tabs.some(([k]) => k === want) ? want : n.pending ? "pending" : "approved"; // new reviews first
  const list = await query("SELECT id,at,name,role,topic,rating,text,story,featured,photo,status,source FROM reviews WHERE status = ? ORDER BY id DESC LIMIT 200", [tab]);
  return (<>
    <Title icon={Star} text="Only approved testimonials appear on the website. Featured ones appear on the home page." action={<Popup label={<><Plus className="size-4" /> Add Testimonial</>} title="Add a testimonial" text="Use this for a real testimonial that a client gave you in another way, for example on WhatsApp.">
      <ActionForm action={saveReviewAction} submit="Add to Website" clear><ReviewFields topics={topics} /><label className="mt-4 flex items-start gap-3 font-medium"><input type="checkbox" name="genuine" className="mt-1 size-5 accent-gold" /> This is a real review, and the client agreed that we may publish it.</label></ActionForm></Popup>}>Testimonials</Title>
    <Stats className="mb-7 xl:grid-cols-4" items={[
      ["Waiting", n.pending, "Need your decision", "?show=pending", Clock], ["On the website", n.approved - n.samples, n.samples ? `${n.samples} samples are never shown` : "Seen by visitors", "?show=approved", CircleCheck],
      ["Average rating", n.average ? Number(n.average).toFixed(1) : "–", n.average ? "Genuine reviews" : "No genuine reviews", null, Star], ["Taken down", n.rejected, "Hidden from visitors", "?show=rejected", Ban],
    ]} />
    <ReviewList topics={topics} items={list.map((r) => ({ ...r }))} save={saveReviewAction} status={reviewStatusAction} remove={deleteReviewAction}>
      <nav aria-label="Review lists" className="flex flex-wrap gap-2">{tabs.map(([k, l, Icon]) => <Link key={k} href={`?show=${k}`} aria-current={tab === k ? "page" : undefined} className={`flex min-h-11 items-center gap-2 rounded-full px-4 font-bold ${tab === k ? "bg-navy text-white" : "border border-[#dcd9ef] bg-white text-navy hover:border-gold"}`}><Icon className={`size-4 ${tab === k ? "text-gold-2" : "text-gold"}`} />{l} ({n[k]})</Link>)}</nav>
    </ReviewList>
    {!list.length && <Empty icon={Star} title={{ pending: "No reviews are waiting", approved: "No reviews on the website yet", rejected: "Nothing is taken down" }[tab]}>{tab === "pending" && "Reviews from the website form wait here until you approve them."}</Empty>}
  </>);
}
