import { requireUser } from "@/lib/server/auth";
import { openFile } from "@/lib/server/service-desk";

/** A document of a client. Only the owner can download it, and the browser never opens it inside the website. */
export async function GET(request, { params }) {
  const user = await requireUser("owner"), { id } = await params, none = () => new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  if (!/^[0-9a-f]{32}$/.test(id)) return none();
  let f;
  try { f = await openFile(id, user.email); } catch (e) { console.error("Service document not opened.", e.message); return new Response("This document cannot be opened.", { status: 503, headers: { "Cache-Control": "no-store" } }); }
  if (!f) return none();
  return new Response(f.bytes, { headers: { "Content-Type": f.type, "Content-Disposition": `attachment; filename="${f.name}"`, "Cache-Control": "private, no-store", "Content-Security-Policy": "default-src 'none'; sandbox", "X-Content-Type-Options": "nosniff" } });
}
