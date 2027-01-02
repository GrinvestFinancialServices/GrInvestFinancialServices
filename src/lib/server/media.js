import "server-only";
import crypto from "node:crypto";
import sharp from "sharp";
import { first, query } from "./db";
import { imagekit } from "./imagekit";

const kinds = ["jpeg", "png", "webp"];

/** Redraws an uploaded picture as WebP. This checks the real type and drops location and other hidden data. */
async function redraw(bytes, width, height, trim) {
  const img = sharp(bytes, { limitInputPixels: 40_000_000, failOn: "error" });
  const meta = await img.metadata();
  if (!kinds.includes(meta.format)) throw new Error("not a supported picture");
  if (trim) { const cut = await sharp(await img.rotate().png().toBuffer()).trim().toBuffer().catch(() => null); if (cut) return redraw(cut, width, height); }
  return img.rotate().resize({ width, height, fit: height ? "cover" : "inside", withoutEnlargement: !height }).webp({ quality: 82 }).toBuffer();
}

/** Stores a picture and returns its id, or null when the file is not a valid picture. `trim` cuts off the empty border, as logos often have one. */
export async function savePicture(bytes, { width, height, trim, isPublic = false }) {
  const out = await redraw(bytes, width, height, trim).catch(() => null);
  if (!out) return null;
  const id = crypto.randomBytes(16).toString("hex");
  // When ImageKit is not set up or not reachable, the picture is kept in the database, so it is never lost.
  let remote = null;
  try { remote = await imagekit()?.upload(out, `${id}.webp`); } catch (e) { console.error("Picture kept in the database.", e.message); }
  await query("INSERT INTO media (id,at,bytes,public,remote_id,remote_path) VALUES (?,?,?,?,?,?)", [id, new Date().toISOString(), remote ? Buffer.alloc(0) : out, isPublic ? 1 : 0, remote?.id ?? null, remote?.path ?? null]);
  return id;
}

/** `canSee` is asked only for pictures that are not public. Returns { bytes, type, isPublic } or null. */
export async function getPicture(id, canSee) {
  const p = await first("SELECT bytes,public,remote_path FROM media WHERE id = ?", [id]);
  if (!p || (!p.public && !(await canSee()))) return null;
  if (!p.remote_path) return { bytes: p.bytes, type: "image/webp", isPublic: Boolean(p.public) };
  const store = imagekit();
  if (!store) throw new Error("this picture is at ImageKit, but the ImageKit settings are missing");
  return { ...(await store.download(p.remote_path)), isPublic: Boolean(p.public) };
}
export const publishPicture = (id, on) => query("UPDATE media SET public = ? WHERE id = ?", [on ? 1 : 0, id]);
export async function deletePicture(id) {
  const p = await first("SELECT remote_id FROM media WHERE id = ?", [id]);
  await query("DELETE FROM media WHERE id = ?", [id]);
  if (p?.remote_id) try { await imagekit()?.remove(p.remote_id); } catch (e) { console.error("Picture stays at ImageKit. Please delete it there.", id, e.message); }
}
