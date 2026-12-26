import { BriefcaseBusiness, CircleCheck, EyeOff } from "lucide-react";
import { icons } from "@/components/icons";
import AddService from "@/components/admin/AddService";
import EntryList from "@/components/admin/EntryList";
import { Empty, Stats, Tabs, Title } from "@/components/admin/Parts";
import { requireUser } from "@/lib/server/auth";
import { getAllServices, getPortfolio } from "@/lib/server/settings";
import { deleteServiceAction, moveServiceAction, toggleServiceAction } from "../../actions";

export const metadata = { title: "Services" };
const words = { kind: "service", head: "Service", on: "On the website", off: "Hidden", show: "Show", hide: "Hide", no: "Icon" };

export default async function ServicesAdmin({ searchParams }) {
  await requireUser();
  const [services, portfolio] = await Promise.all([getAllServices(), getPortfolio()]), all = [...services, { ...portfolio, still: true }];
  const lists = { all, live: all.filter((s) => s.live), hidden: all.filter((s) => !s.live) }, want = (await searchParams).show, tab = Object.hasOwn(lists, want) ? want : "all", list = lists[tab];
  const item = (s) => { const I = icons[s.icon] || icons.star; return { id: s.slug, mark: <I className="size-5" />, title: s.title, text: s.short, live: s.live, keep: !s.own, still: s.still, tag: s.still && "Switch it in Website Settings", edit: `/admin/pages/${s.slug}`, view: s.live && `/${s.slug}` }; };
  return (<>
    <Title icon={BriefcaseBusiness} text="Add a service, change its page, or hide it. The menu, the home page and the enquiry form follow this list and its order." action={<AddService />}>Services</Title>
    <Stats className="mb-7 xl:grid-cols-3" items={[["All services", all.length, "In this list", "?show=all", BriefcaseBusiness], ["On the website", lists.live.length, "Seen by visitors", "?show=live", CircleCheck], ["Hidden", lists.hidden.length, "Not on the website", "?show=hidden", EyeOff]]} />
    <EntryList key={tab} name="services" words={words} toggle={toggleServiceAction} move={tab === "all" ? moveServiceAction : undefined} remove={deleteServiceAction} items={list.map(item)}>
      <Tabs label="Service lists" now={tab} tabs={[["all", "All", BriefcaseBusiness, all.length], ["live", "On the website", CircleCheck, lists.live.length], ["hidden", "Hidden", EyeOff, lists.hidden.length]]} />
    </EntryList>
    {!list.length && <Empty icon={BriefcaseBusiness} title="Nothing is hidden" />}
  </>);
}
