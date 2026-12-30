"use server";

import { revalidatePath } from "next/cache";
import { checkVideo, videoLimits } from "@/lib/videos";
import { requireUser } from "@/lib/server/auth";
import { audit, first, query } from "@/lib/server/db";
import { deletePicture, savePicture } from "@/lib/server/media";
import { lookUp } from "@/lib/server/videos";

const ok = (message) => ({ ok: true, message }), no = (message) => ({ ok: false, message });
const idOf = (v) => (/^\d{1,12}$/.test(String(v)) ? Number(v) : 0), refresh = () => revalidatePath("/", "layout");
const dropImage = async (image) => { if (image?.startsWith("/api/media/")) await deletePicture(image.split("/").pop()); };

export async function saveVideoAction(_, f) {
  const user = await requireUser(), id = idOf(f.get("id")), { data, error } = checkVideo(Object.fromEntries(f));
  if (error) return no(error);
  const old = id ? await first("SELECT * FROM videos WHERE id = ?", [id]) : null;
  if (id && !old) return no("This video was not found.");
  if (await first("SELECT id FROM videos WHERE yt = ? AND id <> ?", [data.yt, id])) return no("This video is already in the list.");
  if (old?.yt !== data.yt || !data.title) {
    const found = await lookUp(data.yt);
    if (found.problem) return no(found.problem);
    data.title ||= found.title;
  }
  if (!data.title) return no("YouTube did not answer. Please write the title yourself.");
  const picked = f.get("image"), file = typeof picked === "object" && picked?.size > 0 ? picked : null;
  if (file?.size > videoLimits.image) return no("Please choose a picture smaller than 4 MB.");
  let image = old?.image || "";
  if (file || f.get("removeImage") === "on") {
    const next = file ? await savePicture(Buffer.from(await file.arrayBuffer()), { width: 960, height: 540, isPublic: true }) : null;
    if (file && !next) return no("Please choose a JPG, PNG or WebP picture.");
    image = next ? `/api/media/${next}` : "";
  }
  const values = [data.yt, data.title, data.about, data.category, image, data.live, data.featured, data.pos];
  if (id) await query("UPDATE videos SET yt=?, title=?, about=?, category=?, image=?, live=?, featured=?, pos=? WHERE id=?", [...values, id]);
  else await query("INSERT INTO videos (yt,title,about,category,image,live,featured,pos,at) VALUES (?,?,?,?,?,?,?,?,?)", [...values, new Date().toISOString()]);
  if (old && old.image !== image) await dropImage(old.image);
  await audit(user.email, id ? "video changed" : "video added", data.title);
  refresh();
  return ok(id ? "Saved." : "Added.");
}
const marks = { show: ["live", 1], hide: ["live", 0], feature: ["featured", 1], unfeature: ["featured", 0] };
export async function markVideoAction(_, f) {
  const user = await requireUser(), id = idOf(f.get("id")), mark = String(f.get("mark"));
  if (!Object.hasOwn(marks, mark)) return no("Please reload the page.");
  if (!(await query(`UPDATE videos SET ${marks[mark][0]} = ? WHERE id = ?`, [marks[mark][1], id])).changes) return no("This video was not found.");
  await audit(user.email, `video: ${mark}`, `#${id}`);
  refresh();
  return ok("Saved.");
}
export async function deleteVideoAction(_, f) {
  const user = await requireUser(), id = idOf(f.get("id")), v = await first("SELECT title,image FROM videos WHERE id = ?", [id]);
  if (!v) return no("This video was not found.");
  await query("DELETE FROM videos WHERE id = ?", [id]);
  await dropImage(v.image);
  await audit(user.email, "video deleted", v.title);
  refresh();
  return ok("Deleted.");
}
