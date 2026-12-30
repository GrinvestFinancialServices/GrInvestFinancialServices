import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, PenLine } from "lucide-react";
import Markdown from "@/components/Markdown";
import PostEditor from "@/components/admin/PostEditor";
import { ActionButton } from "@/components/admin/Form";
import { Badge, Title } from "@/components/admin/Parts";
import { requireUser } from "@/lib/server/auth";
import { articleHtml } from "@/lib/server/article";
import { first, query } from "@/lib/server/db";
import { postTopics } from "@/lib/post";
import { deletePostAction } from "../../../actions";

export const metadata = { title: "Edit article" };


export default async function EditPost({ params, searchParams }) {
  await requireUser();
  const { id } = await params, { saved } = await searchParams, p = id === "new" ? null : /^\d{1,12}$/.test(id) ? await first("SELECT * FROM posts WHERE id = ?", [Number(id)]) : undefined;
  if (p === undefined || (id !== "new" && !p)) notFound();
  const categories = (await query("SELECT DISTINCT category FROM posts WHERE category <> '' ORDER BY category")).map((c) => c.category);
  return (<>
    <Link href="/admin/posts" className="inline-flex min-h-10 items-center gap-2 font-bold text-navy hover:text-gold"><ArrowLeft className="size-4 text-gold" />All articles</Link>
    <div className="h-3" />
    <Title icon={PenLine} action={p && <span className="flex gap-2">{p.ai === 1 && <Badge look="draft">AI draft</Badge>}<Badge look={p.status}>{p.status === "published" ? "On the website" : "Draft"}</Badge></span>}>{p ? "Edit article" : "New article"}</Title>
    {saved && <p role="status" className="mb-5 rounded-xl bg-[#dcf5e4] p-4 font-semibold text-[#0a5a28]">Saved.</p>}
    {p?.notes && <details open className="fold mb-6 rounded-2xl border border-[#f0dcae] bg-[#fffaf0] p-5 md:p-7"><summary className="cursor-pointer text-[1.15rem] font-extrabold text-navy">Notes from the AI assistant</summary><div className="mt-4 space-y-3 font-medium break-words"><Markdown small>{p.notes}</Markdown></div></details>}
    <PostEditor key={p?.id || "new"} categories={[...new Set([...postTopics, ...categories])]} post={p && { ...p, notes: undefined, body: articleHtml(p.body) }} />
    {p && <div className="mt-6 flex flex-wrap items-center gap-3">{p.status === "published" && <Link href={`/blog/${p.slug}`} target="_blank" className="btn btn-line"><ExternalLink className="size-4 text-gold" /> See It on the Website</Link>}<ActionButton action={deletePostAction} fields={{ id: p.id }} confirm="Delete this article for good?">Delete Article</ActionButton></div>}
  </>);
}
