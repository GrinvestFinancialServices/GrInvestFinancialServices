import { tooMany } from "@/lib/server/db";
import { jsonRequest, visitor } from "@/lib/server/request";
import { count } from "@/lib/server/stats";

/** Counts page views and clicks for the admin panel. The answer is always empty. */
export async function POST(request) {
  const { body, error } = await jsonRequest(request, 1000);
  if (error) return error;
  try {
    const who = visitor(request.headers);
    if (!(await tooMany(`stats:${who}`, 200, 600_000))) await count(body.kind, body.name, request.headers, who);
  } catch (e) { console.error("Statistics: not counted.", e.message); }
  return new Response(null, { status: 204 });
}
