import { Bot, EyeOff, Gauge, LibraryBig, Plus } from "lucide-react";
import Popup from "@/components/Popup";
import EntryList from "@/components/admin/EntryList";
import { ActionForm } from "@/components/admin/Form";
import { box } from "@/components/admin/box";
import { Empty, Stats, Tabs, Title } from "@/components/admin/Parts";
import { requireUser } from "@/lib/server/auth";
import { query } from "@/lib/server/db";
import { deleteKnowledgeAction, saveKnowledgeAction, toggleKnowledgeAction } from "../../actions";
import { withoutPlace } from "@/lib/content/place";

export const metadata = { title: "Knowledge" };
const Fields = ({ k }) => (
  <div className="grid gap-4">
    {k && <input type="hidden" name="id" value={k.id} />}
    <label><b className="text-navy">Title</b><input name="title" defaultValue={k?.title} maxLength={120} required className={box} placeholder="e.g. Office hours" /></label>
    <label><b className="text-navy">Text</b><textarea name="body" rows={7} defaultValue={k?.body} maxLength={6000} required className={box} /></label>
    <label className="flex items-center gap-3"><input type="checkbox" name="live" defaultChecked={k ? k.live === 1 : true} className="size-5 accent-gold" /> Approved: the assistant may use this</label>
  </div>
);

const words = { kind: "entry", head: "Title and text", on: "Used by the assistant", off: "Not used", show: "Use", hide: "Stop Using" };

export default async function KnowledgePage({ searchParams }) {
  await requireUser("owner");
  const all = (await query("SELECT * FROM knowledge ORDER BY id")).map((k, i) => ({ ...k, body: withoutPlace(k.body), at: i + 1 })), live = all.filter((k) => k.live), used = live.reduce((n, k) => n + k.body.length, 0);
  const lists = { all, live, off: all.filter((k) => !k.live) }, want = (await searchParams).show, tab = Object.hasOwn(lists, want) ? want : "all", list = lists[tab];
  return (<>
    <Title icon={LibraryBig} text="Facts that the AI assistant may tell visitors, for example office hours or which insurers you work with. Do not add client data, passwords or internal notes: any visitor can ask for this text." action={<Popup label={<><Plus className="size-4" /> Add Knowledge</>} title="Add knowledge"><ActionForm action={saveKnowledgeAction} submit="Add" clear><Fields /></ActionForm></Popup>}>Knowledge for the AI assistant</Title>
    <Stats className="mb-7 xl:grid-cols-4" items={[
      ["All entries", all.length, "In this list", "?show=all", LibraryBig], ["Used", live.length, "By the AI assistant", "?show=live", Bot],
      ["Not used", lists.off.length, "Switched off", "?show=off", EyeOff], ["Space used", `${Math.ceil(used / 400)}%`, "Of 40,000 characters", null, Gauge],
    ]} />
    <EntryList key={tab} name="knowledge" words={words} save={saveKnowledgeAction} toggle={toggleKnowledgeAction} remove={deleteKnowledgeAction} items={list.map((k) => ({ id: k.id, mark: k.at, title: k.title, text: k.body, live: k.live === 1, form: <Fields k={k} /> }))}>
      <Tabs label="Knowledge lists" now={tab} tabs={[["all", "All", LibraryBig, all.length], ["live", "Used", Bot, live.length], ["off", "Not used", EyeOff, lists.off.length]]} />
    </EntryList>
    {!list.length && <Empty icon={LibraryBig} title={{ all: "Nothing here yet", live: "The assistant uses no entries", off: "Nothing is switched off" }[tab]}>{tab === "all" && "Add facts such as office hours, and the assistant can use them."}</Empty>}
  </>);
}
