import "server-only";
import { label } from "./crypto";

export const reply = (status, body) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

// The last address is the one added by the hosting proxy; earlier ones can be made up by the visitor.
// Set TRUSTED_PROXIES when more than one proxy (for example a CDN and a load balancer) is in front.
export function visitor(headers) {
  const list = (headers.get("x-forwarded-for") || "").split(",").map((s) => s.trim()).filter(Boolean);
  const hops = Math.max(1, Number(process.env.TRUSTED_PROXIES) || 1);
  return label(list.at(-Math.min(hops, list.length || 1)) || "unknown");
}

/** Only our own pages may call the form endpoints. */
export function sameSite(request) {
  try {
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
    return new URL(request.headers.get("origin")).host === host;
  } catch {
    return false;
  }
}

/** Reads the body but stops as soon as it is larger than max bytes. */
export async function readBody(request, max) {
  if (Number(request.headers.get("content-length")) > max) return null;
  const parts = [];
  let size = 0;
  for await (const chunk of request.body || []) {
    size += chunk.length;
    if (size > max) return null;
    parts.push(chunk);
  }
  return Buffer.concat(parts);
}

/** Common checks for JSON endpoints. Returns { body } or { error: Response }. */
export async function jsonRequest(request, max = 10_000) {
  if (!sameSite(request)) return { error: reply(403, { error: "forbidden" }) };
  if (!request.headers.get("content-type")?.startsWith("application/json")) return { error: reply(415, { error: "bad_request" }) };
  const raw = await readBody(request, max).catch(() => undefined);
  if (raw === null) return { error: reply(413, { error: "bad_request" }) };
  try {
    const body = JSON.parse(raw.toString("utf8"));
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error();
    return { body };
  } catch {
    return { error: reply(400, { error: "bad_request" }) };
  }
}
