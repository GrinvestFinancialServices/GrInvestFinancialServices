import { ExternalLink, Eye, Plus, SquarePlay, Star } from "lucide-react";
import Popup from "@/components/Popup";
import { ActionForm } from "@/components/admin/Form";
import { Empty, Stats, Title } from "@/components/admin/Parts";
import VideoList, { VideoFields } from "@/components/admin/VideoList";
import { requireUser } from "@/lib/server/auth";
import { query } from "@/lib/server/db";
import { getSettings } from "@/lib/server/settings";
import { getLatest } from "@/lib/server/videos";
import { deleteVideoAction, markVideoAction, saveVideoAction } from "../../video-actions";

export const metadata = { title: "Videos" };

export default async function VideosAdmin() {
  await requireUser();
  const [items, latest, s] = await Promise.all([query("SELECT * FROM videos ORDER BY pos, id DESC LIMIT 300"), getLatest(9), getSettings()]);
  return (<>
    <Title icon={SquarePlay} text="Upload a video to YouTube first, then add its link here. The website plays it from YouTube." action={<span className="flex flex-wrap gap-3">{s.youtube && <a href={s.youtube} target="_blank" rel="noopener noreferrer" className="btn btn-line"><ExternalLink className="size-4 text-gold" /> YouTube Channel</a>}<Popup label={<><Plus className="size-4" /> Add Video</>} title="Add a video"><ActionForm action={saveVideoAction} submit="Add Video" busy="Checking…" clear><VideoFields /></ActionForm></Popup></span>}>Videos</Title>
    <Stats className="mb-7 xl:grid-cols-3" items={[["On the website", items.filter((v) => v.live).length, "Added by you", null, Eye], ["Featured", items.filter((v) => v.live && v.featured).length, "Up to 6 on the home page", null, Star], ["From the channel", latest.length, s.latest ? "Newest videos, added by themselves" : "Turned off in Website Settings", null, SquarePlay]]} />
    {items.length ? <VideoList items={items.map((v) => ({ ...v }))} save={saveVideoAction} mark={markVideoAction} remove={deleteVideoAction} /> : <Empty icon={SquarePlay} title="No videos added yet">{latest.length > 0 && "Until then, the website shows the newest videos of the YouTube channel."}</Empty>}
    {latest.length > 0 && <p className="mt-6 font-medium">To hide one of the newest channel videos, add it here and remove the tick at “Show on the website”.</p>}
  </>);
}
