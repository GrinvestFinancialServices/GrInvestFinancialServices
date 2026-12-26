import crypto from "node:crypto";

// Picture storage at ImageKit. Files are uploaded as private: they open only with a link signed by this
// server, so a photo of a review that waits for approval cannot be seen by guessing its address.
export function imagekit() {
  const { IMAGEKIT_URL_ENDPOINT: endpoint, IMAGEKIT_PRIVATE_KEY: key } = process.env;
  if (!endpoint || !key) return null;
  const base = `${endpoint.replace(/\/+$/, "")}/`;
  if (!base.startsWith("https://")) throw new Error("IMAGEKIT_URL_ENDPOINT must start with https://");
  const headers = { Authorization: `Basic ${Buffer.from(`${key}:`).toString("base64")}` };
  // orig-true asks for the stored file itself. Otherwise ImageKit converts it to a larger JPEG.
  const signed = (path, seconds = 120) => {
    const clean = `tr:orig-true/${path.replace(/^\/+/, "")}`, until = Math.floor(Date.now() / 1000) + seconds;
    return `${base}${clean}?ik-t=${until}&ik-s=${crypto.createHmac("sha1", key).update(`${clean}${until}`).digest("hex")}`;
  };
  return {
    signed,
    async upload(bytes, name) {
      const f = new FormData();
      f.set("file", new Blob([bytes], { type: "image/webp" }), name);
      for (const [k, v] of Object.entries({ fileName: name, folder: "/grinvest", useUniqueFileName: "false", isPrivateFile: "true" })) f.set(k, v);
      const r = await fetch("https://upload.imagekit.io/api/v1/files/upload", { method: "POST", headers, body: f, signal: AbortSignal.timeout(30_000) });
      if (!r.ok) throw new Error(`ImageKit did not accept the picture (${r.status})`);
      const { fileId, filePath } = await r.json();
      if (!fileId || !filePath) throw new Error("ImageKit sent an unexpected answer");
      return { id: fileId, path: filePath };
    },
    async download(path) {
      const r = await fetch(signed(path), { signal: AbortSignal.timeout(15_000) }), type = r.headers.get("content-type") || "";
      if (!r.ok || !/^image\/(webp|jpeg|png|avif)\b/.test(type)) throw new Error(`ImageKit did not send the picture (${r.status})`);
      return { bytes: Buffer.from(await r.arrayBuffer()), type: type.split(";")[0] };
    },
    async remove(id) {
      const r = await fetch(`https://api.imagekit.io/v1/files/${encodeURIComponent(id)}`, { method: "DELETE", headers, signal: AbortSignal.timeout(15_000) });
      if (!r.ok && r.status !== 404) throw new Error(`ImageKit did not delete the picture (${r.status})`);
    },
  };
}
