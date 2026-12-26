import { getPicture } from "@/lib/server/media";
import { currentUser } from "@/lib/server/auth";

// Public pictures are open to everyone. Others, such as photos of waiting reviews, need an admin session.
export async function GET(request, { params }) {
  const { id } = await params, none = () => new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  if (!/^[0-9a-f]{32}$/.test(id)) return none();
  try {
    const p = await getPicture(id, currentUser);
    if (!p) return none();
    return new Response(p.bytes, { headers: { "Content-Type": p.type, "Cache-Control": p.isPublic ? "public, max-age=3600, s-maxage=3600" : "private, no-store", "Content-Security-Policy": "default-src 'none'" } });
  } catch (e) {
    console.error("Picture not loaded.", e.message);
    return new Response("Not available right now", { status: 503, headers: { "Cache-Control": "no-store", "Retry-After": "5" } });
  }
}
