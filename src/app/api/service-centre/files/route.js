import { fileLimits, findDesk } from "@/lib/service-desk";
import { tooMany } from "@/lib/server/db";
import { readBody, reply, sameSite, visitor } from "@/lib/server/request";
import { addFile, client, removeFile } from "@/lib/server/service-desk";

const failed = (e) => { console.error("Service Centre: a file failed.", e.message); return reply(503, { error: "unavailable" }); };

/** One document of a verified client. It is stored encrypted and has no public address. */
export async function POST(request) {
  const type = request.headers.get("content-type") || "";
  if (!sameSite(request)) return reply(403, { error: "forbidden" });
  if (!type.startsWith("multipart/form-data")) return reply(415, { error: "bad_request" });
  try {
    const me = await client();
    if (!me) return reply(401, { error: "verify" });
    if (await tooMany(`service-file:${me.who}`, 20, 3_600_000) || await tooMany(`service-file:${visitor(request.headers)}`, 30, 3_600_000) || await tooMany("service-file:all", 200, 3_600_000)) return reply(429, { error: "too_many" });
    const raw = await readBody(request, fileLimits.size + 20_000).catch(() => undefined);
    if (raw === null) return reply(413, { error: "size" });
    const form = await new Response(raw, { headers: { "Content-Type": type } }).formData().catch(() => null), file = form?.get("file"), service = String(form?.get("service") || "");
    if (!file || typeof file !== "object" || !file.size || !findDesk(service)?.upload) return reply(400, { error: "bad_request" });
    if (file.size > fileLimits.size) return reply(413, { error: "size" });
    const r = await addFile(me, service, file.name, Buffer.from(await file.arrayBuffer()));
    return r.problem ? reply(422, { error: r.problem }) : reply(200, { ok: true, file: r.file });
  } catch (e) { return failed(e); }
}
export async function DELETE(request) {
  const id = new URL(request.url).searchParams.get("id") || "";
  if (!sameSite(request)) return reply(403, { error: "forbidden" });
  if (!/^[0-9a-f]{32}$/.test(id)) return reply(400, { error: "bad_request" });
  try {
    const me = await client();
    if (!me) return reply(401, { error: "verify" });
    await removeFile(me, id);
    return reply(200, { ok: true });
  } catch (e) { return failed(e); }
}
