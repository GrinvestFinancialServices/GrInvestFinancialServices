import { CircleCheck, EyeOff, House, MessageCircleQuestionMark, Plus } from "lucide-react";
import Popup from "@/components/Popup";
import EntryList from "@/components/admin/EntryList";
import { ActionForm } from "@/components/admin/Form";
import { box } from "@/components/admin/box";
import { Empty, Stats, Tabs, Title } from "@/components/admin/Parts";
import { requireUser } from "@/lib/server/auth";
import { query } from "@/lib/server/db";
import { deleteFaqAction, moveFaqAction, saveFaqAction, toggleFaqAction } from "../../actions";
import { withoutPlace } from "@/lib/content/place";

export const metadata = { title: "FAQs" };
const Fields = ({ f, next }) => (
  <div className="grid gap-4 sm:grid-cols-[1fr_7rem]">
    {f && <input type="hidden" name="id" value={f.id} />}
    <label><b className="text-navy">Question</b><input name="q" defaultValue={f?.q} maxLength={200} required className={box} /></label>
    <label><b className="text-navy">Position</b><input name="pos" type="number" min={1} max={999} defaultValue={f?.at ?? next} className={box} /></label>
    <label className="sm:col-span-2"><b className="text-navy">Answer</b><textarea name="a" rows={4} defaultValue={f?.a} maxLength={2000} required className={box} /></label>
    <label className="flex items-center gap-3"><input type="checkbox" name="live" defaultChecked={f ? f.live === 1 : true} className="size-5 accent-gold" /> Show on the website and use in the AI assistant</label>
  </div>
);

const words = { kind: "question", head: "Question and answer", on: "On the website", off: "Hidden", show: "Show", hide: "Hide" };

export default async function FaqsAdmin({ searchParams }) {
  await requireUser();
  const all = (await query("SELECT * FROM faqs ORDER BY pos, id")).map((f, i) => ({ ...f, q: withoutPlace(f.q), a: withoutPlace(f.a), at: i + 1 })), live = all.filter((f) => f.live), home = new Set(live.slice(0, 5).map((f) => f.id));
  const lists = { all, live, hidden: all.filter((f) => !f.live) }, want = (await searchParams).show, tab = Object.hasOwn(lists, want) ? want : "all", list = lists[tab];
  return (<>
    <Title icon={MessageCircleQuestionMark} text="The first five questions on the website also appear on the home page. The AI assistant uses these answers too." action={<Popup label={<><Plus className="size-4" /> Add Question</>} title="Add a question"><ActionForm action={saveFaqAction} submit="Add" clear><Fields next={all.length + 1} /></ActionForm></Popup>}>FAQs</Title>
    <Stats className="mb-7 xl:grid-cols-4" items={[
      ["All questions", all.length, "In this list", "?show=all", MessageCircleQuestionMark], ["On the website", live.length, "Seen by visitors", "?show=live", CircleCheck],
      ["On the home page", home.size, "The first five", null, House], ["Hidden", lists.hidden.length, "Not on the website", "?show=hidden", EyeOff],
    ]} />
    <EntryList key={tab} name="faq" words={words} save={saveFaqAction} toggle={toggleFaqAction} move={tab === "all" ? moveFaqAction : undefined} remove={deleteFaqAction} items={list.map((f) => ({ id: f.id, mark: f.at, title: f.q, text: f.a, live: f.live === 1, tag: home.has(f.id) && "Home page", form: <Fields f={f} /> }))}>
      <Tabs label="Question lists" now={tab} tabs={[["all", "All", MessageCircleQuestionMark, all.length], ["live", "On the website", CircleCheck, live.length], ["hidden", "Hidden", EyeOff, lists.hidden.length]]} />
    </EntryList>
    {!list.length && <Empty icon={MessageCircleQuestionMark} title={{ all: "No questions yet", live: "No questions on the website", hidden: "Nothing is hidden" }[tab]} />}
  </>);
}
