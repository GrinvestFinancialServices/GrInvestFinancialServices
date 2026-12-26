import Link from "next/link";
import { BookOpen, FilePenLine, Globe, Layers, Plus, ScanEye, Sparkles } from "lucide-react";
import Popup from "@/components/Popup";
import AiWriter from "@/components/admin/AiWriter";
import { Empty, Stats, Title } from "@/components/admin/Parts";
import PostList from "@/components/admin/PostList";
import { aiReady } from "@/lib/server/ai";
import { requireUser } from "@/lib/server/auth";
import { query } from "@/lib/server/db";
import { deletePostAction } from "../../actions";

export const metadata = { title: "Blog" };
const tabs = [["", "All", BookOpen, () => true], ["published", "On the website", Globe, (p) => p.status === "published"], ["draft", "Drafts", FilePenLine, (p) => p.status !== "published"], ["review", "To review", ScanEye, (p) => !p.reviewed_by]];

export default async function PostsPage({ searchParams }) {
  await requireUser();
  const want = (await searchParams).show, list = (await query("SELECT id,slug,title,category,image,status,ai,reviewed_by,published,updated FROM posts ORDER BY updated DESC, id DESC")).map((p) => ({ ...p }));
  const tab = tabs.find(([k]) => k === want) || tabs[0], n = Object.fromEntries(tabs.map(([k, , , test]) => [k, list.filter(test).length])), items = list.filter(tab[3]);
  const topics = new Set(list.map((p) => p.category).filter(Boolean)).size;
  return (<>
    <Title icon={BookOpen} text="Write, edit and publish articles." action={<span className="flex flex-wrap gap-3"><Popup className="btn btn-navy" label={<><Sparkles className="size-4 text-gold-2" /> Write with AI</>} title="AI blog assistant" text="It writes a draft with SEO text, FAQs, keywords and social media posts. Nothing is published until a person reviews it."><AiWriter ready={aiReady()} /></Popup><Link href="/admin/posts/new" className="btn btn-gold"><Plus className="size-4" /> New Article</Link></span>}>Blog</Title>
    <Stats className="mb-7 xl:grid-cols-4" items={[
      ["All articles", n[""], `${topics} ${topics === 1 ? "category" : "categories"}`, "/admin/posts", Layers], ["On the website", n.published, "Visitors can read", "?show=published", Globe],
      ["Drafts", n.draft, "Not published yet", "?show=draft", FilePenLine], ["To review", n.review, "Need a person", "?show=review", ScanEye],
    ]} />
    <PostList items={items} remove={deletePostAction}>
      <nav aria-label="Article lists" className="flex flex-wrap gap-2">{tabs.map(([k, l, Icon]) => <Link key={l} href={k ? `?show=${k}` : "/admin/posts"} aria-current={tab[0] === k ? "page" : undefined} className={`flex min-h-11 items-center gap-2 rounded-full px-4 font-bold ${tab[0] === k ? "bg-navy text-white" : "border border-[#dcd9ef] bg-white text-navy hover:border-gold"}`}><Icon className={`size-4 ${tab[0] === k ? "text-gold-2" : "text-gold"}`} />{l} ({n[k]})</Link>)}</nav>
    </PostList>
    {!items.length && <Empty icon={BookOpen} title={list.length ? "Nothing here" : "No articles yet"}>{list.length ? "No article is in this list." : "Write your first article with the button above."}</Empty>}
  </>);
}
