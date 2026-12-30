import "server-only";
import { randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import sharp from "sharp";
import { checkEnquiry, oneLine } from "@/lib/enquiry";
import { ACTION_NOTE, PROOF_NOTE, describe, fileLimits, findDesk, requestMarks } from "@/lib/service-desk";
import { site } from "@/lib/site";
import { configured, label, open, openBytes, seal, sha, token } from "./crypto";
import { audit, cleanUp, first, query, tooMany } from "./db";
import { mailReady, newRef, sendMail, toCrm } from "./outbox";
import { getSettings } from "./settings";

// A client proves the email address with a code. Only then the website shows saved details, keeps an unfinished form or takes files.
const MIN = 60_000, HOUR = 60 * MIN, IDLE = 30 * MIN, LIFE = 2 * HOUR, CODE = 10 * MIN, TRIES = 5;
const secure = process.env.NODE_ENV === "production", COOKIE = secure ? "__Host-grinvest-service" : "grinvest-service";
const cookie = { httpOnly: true, secure, sameSite: "strict", path: "/" };
const ownerOf = (email) => label(`service-email:${email}`), phoneOf = (mobile) => label(`service-mobile:${mobile.replace(/\D/g, "").slice(-10)}`);
const sealed = (v, purpose) => seal(JSON.stringify(v), purpose), unsealed = (v, purpose) => { try { return JSON.parse(open(v, purpose)); } catch { return null; } };
const report = (jobs) => jobs.forEach((j) => j.status === "rejected" && console.error("Service Centre: a message failed.", j.reason?.code || j.reason?.message || "unknown error"));
const signature = (s) => ["", "GRINVEST Financial Services LLP", `${s.phone} | ${s.email}`, site.website];

/** Starts a check. Returns { problem } or { send }, which emails the code. The answer never tells whether a mobile number is known. */
export async function startAccess(raw) {
  const id = oneLine(raw).toLowerCase(), byMail = id.includes("@"), wrong = checkEnquiry(byMail ? { email: id } : { mobile: id }).errors;
  if (byMail ? wrong.email : wrong.mobile) return { problem: "invalid" };
  if (!mailReady() || !configured()) return { problem: "off" };
  if (await tooMany(`service-code:${byMail ? ownerOf(id) : phoneOf(id)}`, 4, HOUR)) return { problem: "busy" };
  let email = byMail ? id : "";
  if (!byMail) { const r = await first("SELECT data FROM service_requests WHERE mob = ? ORDER BY id DESC LIMIT 1", [phoneOf(id)]); email = (r && unsealed(r.data, "service")?.contact.email) || ""; }
  const code = String(randomInt(1_000_000)).padStart(6, "0"), value = token(), now = Date.now();
  await query("INSERT INTO service_access (id,stage,data,created,seen) VALUES (?,'code',?,?,?)", [sha(value), sealed({ email, code }, "service-access"), now, now]);
  (await cookies()).set(COOKIE, value, { ...cookie, maxAge: CODE / 1000 });
  const s = await getSettings();
  return { byMail, send: async () => email && sendMail({ to: email, replyTo: { name: site.name, address: s.email }, subject: `${code} is your GRINVEST code`, text: ["Hello,", "", `Your code for the GRINVEST Service Centre is ${code}. It works for 10 minutes.`, "", "GRINVEST will never ask you for this code by phone or WhatsApp. If you did not ask for it, you can ignore this email.", ...signature(s)].join("\n") }) };
}
/** Checks the code and opens the access. A new cookie value replaces the old one. */
export async function confirmAccess(raw) {
  const jar = await cookies(), value = jar.get(COOKIE)?.value, code = oneLine(raw).replace(/\s/g, "");
  if (!value || value.length > 100) return "expired";
  // Counting and reading in one statement, so that many attempts at the same time do not get extra tries.
  const [r] = await query("UPDATE service_access SET tries = tries + 1 WHERE id = ? AND stage = 'code' AND tries < ? AND created > ? RETURNING data", [sha(value), TRIES, Date.now() - CODE]);
  const d = r && unsealed(r.data, "service-access");
  if (!d) return "expired";
  if (!/^\d{6}$/.test(code) || !timingSafeEqual(Buffer.from(code), Buffer.from(d.code)) || !d.email) return "wrong";
  if ((await query("DELETE FROM service_access WHERE id = ?", [sha(value)])).changes !== 1) return "expired"; // a code works once
  const next = token(), now = Date.now();
  await query("INSERT INTO service_access (id,stage,data,created,seen) VALUES (?,'open',?,?,?)", [sha(next), sealed({ email: d.email }, "service-access"), now, now]);
  jar.set(COOKIE, next, { ...cookie, maxAge: LIFE / 1000 });
  return null;
}
/** The verified client of this browser, { email, who }, or null. */
export async function client() {
  const value = (await cookies()).get(COOKIE)?.value, now = Date.now();
  if (!value || value.length > 100 || !configured()) return null;
  const [r] = await query("UPDATE service_access SET seen = ? WHERE id = ? AND stage = 'open' AND created > ? AND seen > ? RETURNING data", [now, sha(value), now - LIFE, now - IDLE]), d = r && unsealed(r.data, "service-access");
  return d ? { email: d.email, who: ownerOf(d.email) } : null;
}
export async function endAccess() {
  const jar = await cookies(), value = jar.get(COOKIE)?.value;
  if (value) await query("DELETE FROM service_access WHERE id = ?", [sha(value)]);
  jar.set(COOKIE, "", { ...cookie, maxAge: 0 });
}

const filesOf = async (who) => (await query("SELECT id,service,info FROM service_files WHERE who = ? AND ref = '' ORDER BY at", [who])).map((f) => ({ id: f.id, service: f.service, ...unsealed(f.info, "service-info") }));
/** What the page may show. Without a verified email it holds nothing personal. */
export async function clientState() {
  const me = await client(), mail = mailReady() && configured();
  if (!me) return { mail, email: null };
  const [past, draft, files] = await Promise.all([query("SELECT ref,at,service,status,data FROM service_requests WHERE who = ? ORDER BY id DESC LIMIT 10", [me.who]), first("SELECT at,data FROM service_drafts WHERE who = ?", [me.who]), filesOf(me.who)]);
  const rows = past.map((r) => ({ ...r, data: unsealed(r.data, "service") })).filter((r) => r.data), list = (k) => [...new Set(rows.map((r) => r.data.fields[k]).filter(Boolean))].slice(0, 8), saved = draft && unsealed(draft.data, "service-draft");
  return {
    mail, email: me.email, files, draft: saved && { at: draft.at, ...saved }, profile: rows[0] ? { name: rows[0].data.contact.name, mobile: rows[0].data.contact.mobile, folio: list("folio"), scheme: list("scheme") } : null,
    past: rows.map(({ ref, at, service, status }) => ({ ref, at, service, status })),
  };
}
export async function saveDraft(me, value) {
  await cleanUp();
  await query("INSERT INTO service_drafts (who,at,data) VALUES (?,?,?) ON CONFLICT (who) DO UPDATE SET at = excluded.at, data = excluded.data", [me.who, new Date().toISOString(), sealed(value, "service-draft")]);
}
export async function dropDraft(me) {
  await query("DELETE FROM service_drafts WHERE who = ?", [me.who]);
  await query("DELETE FROM service_files WHERE who = ? AND ref = ''", [me.who]);
}

/** Checks the real type. Pictures are drawn again, which drops the location and other hidden data. */
async function cleanFile(bytes) {
  if (bytes.subarray(0, 5).toString("latin1") === "%PDF-") return /\/(JavaScript|Launch)\b/.test(bytes.toString("latin1")) ? null : { type: "application/pdf", bytes };
  try {
    const img = sharp(bytes, { limitInputPixels: 40_000_000, failOn: "error" });
    if (!["jpeg", "png"].includes((await img.metadata()).format)) return null;
    return { type: "image/jpeg", bytes: await img.rotate().resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 85 }).toBuffer() };
  } catch { return null; }
}
export async function addFile(me, service, name, raw) {
  const held = await filesOf(me.who);
  if (held.filter((f) => f.service === service).length >= fileLimits.each || held.length >= 12) return { problem: "many" };
  const file = await cleanFile(raw);
  if (!file) return { problem: "type" };
  await cleanUp();
  const id = randomBytes(16).toString("hex"), info = { name: oneLine(name).replace(/[\\/:*?"<>|]/g, " ").slice(-80) || "Document", type: file.type, size: file.bytes.length };
  await query("INSERT INTO service_files (id,at,who,service,info,body) VALUES (?,?,?,?,?,?)", [id, new Date().toISOString(), me.who, service, sealed(info, "service-info"), seal(file.bytes, "service-file")]);
  return { file: { id, service, ...info } };
}
export const removeFile = (me, id) => query("DELETE FROM service_files WHERE id = ? AND who = ? AND ref = ''", [id, me.who]);

/** Saves each service as its own request and tells GRINVEST and the client. Returns [{ ref, service, data }] and the time. */
export async function submitRequests(contact, items, me) {
  if (!configured()) throw new Error("APP_SECRET is missing");
  await cleanUp();
  const at = new Date().toISOString(), own = me && me.email === contact.email ? me.who : "", held = own ? await filesOf(own) : [];
  const list = items.map((x) => ({ ...x, ref: newRef("SRV"), files: held.filter((f) => f.service === x.service).length }));
  await query(`INSERT INTO service_requests (ref,at,service,data,who,mob) VALUES ${list.map(() => "(?,?,?,?,?,?)")}`, list.flatMap((x) => [x.ref, at, x.service, sealed({ contact, fields: x.data }, "service"), own, own && phoneOf(contact.mobile)]));
  if (own) {
    for (const x of list) if (x.files) await query("UPDATE service_files SET ref = ? WHERE who = ? AND service = ? AND ref = ''", [x.ref, own, x.service]);
    await query("DELETE FROM service_drafts WHERE who = ?", [own]);
  }
  const s = await getSettings(), names = list.map((x) => findDesk(x.service).name), day = new Date(at).toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Kolkata" });
  report(await Promise.allSettled([
    sendMail({
      to: process.env.CONTACT_TO || s.email, ...(contact.email && { replyTo: { name: contact.name, address: contact.email } }), subject: `New service request: ${names.join(", ")} - ${contact.name}`,
      text: ["New request from the Mutual Fund Service Centre", `Submitted: ${day}`, "", `Name: ${contact.name}`, `Mobile: ${contact.mobile}`, `Email: ${contact.email ? `${contact.email} (${own ? "verified" : "not verified"})` : "Not given"}`, ...list.flatMap((x, i) => ["", `${names[i]} (${x.ref})`, ...describe(x.service, x.data).map(([l, v]) => `${l}: ${v}`), ...(x.files ? [`Documents: ${x.files}, open them in the admin panel`] : [])]), "", "The client agreed to be contacted about this request."].join("\n"),
    }),
    // The address may be mistyped, so this email holds no personal details.
    contact.email ? sendMail({ to: contact.email, replyTo: { name: site.name, address: s.email }, subject: `We received your service request ${list[0].ref}${list.length > 1 ? ` and ${list.length - 1} more` : ""}`, text: ["Hello,", "", "We received your request in the GRINVEST Mutual Fund Service Centre. Our team will contact you about the next step.", "", ...list.map((x, i) => `${x.ref}: ${names[i]}`), `Submitted: ${day}`, "", ACTION_NOTE, "", PROOF_NOTE, "", "GRINVEST never asks for passwords, PINs or OTPs.", ...signature(s)].join("\n") }) : false,
    ...list.map((x, i) => toCrm("service_request.created", { reference: x.ref, received_at: at, service: names[i], ...contact, email_verified: Boolean(own), documents: x.files, details: Object.fromEntries(describe(x.service, x.data)) })),
  ]));
  return { at, items: list.map(({ ref, service, data }) => ({ ref, service, data })) };
}

// Feedback: the link holds a key that only the server can make. It is behind "#", so it does not reach server logs.
const feedbackKey = (ref) => label(`service-feedback:${ref}`);
export const feedbackLink = (ref) => `${site.url}/service-feedback#${ref}.${feedbackKey(ref)}`;
export async function saveFeedback(ref, key, data) {
  if (!/^SRV-\d{6}-[2-9A-Z]{5}$/.test(ref) || !/^[0-9a-f]{32}$/.test(key) || !timingSafeEqual(Buffer.from(key), Buffer.from(feedbackKey(ref)))) return "link";
  const r = await query("UPDATE service_requests SET feedback = ? WHERE ref = ? AND status = 'done' AND feedback = ''", [sealed({ ...data, at: new Date().toISOString() }, "service-feedback"), ref]);
  if (r.changes === 1) return null;
  return (await first("SELECT feedback FROM service_requests WHERE ref = ?", [ref]))?.feedback ? "again" : "link";
}

// Admin panel
export async function listRequests({ status = "open", page = 1, size = 20 } = {}) {
  const where = status === "open" ? "status IN ('new','progress','waiting')" : "status IN ('done','cancelled')", { n } = await first(`SELECT COUNT(*) n FROM service_requests WHERE ${where}`);
  const rows = await query(`SELECT * FROM service_requests WHERE ${where} ORDER BY id DESC LIMIT ? OFFSET ?`, [size, (page - 1) * size]), refs = rows.map((r) => r.ref);
  const files = refs.length ? await query(`SELECT id,ref,info FROM service_files WHERE ref IN (${refs.map(() => "?")}) ORDER BY at`, refs) : [];
  return {
    pages: Math.max(1, Math.ceil(n / size)),
    items: rows.map((r) => { const d = unsealed(r.data, "service"); return { id: r.id, ref: r.ref, at: r.at, service: r.service, status: r.status, verified: Boolean(r.who), contact: d?.contact || null, details: d ? describe(r.service, d.fields) : [], feedback: r.feedback ? unsealed(r.feedback, "service-feedback") : null, link: r.status === "done" ? feedbackLink(r.ref) : "", files: files.filter((f) => f.ref === r.ref).map((f) => ({ id: f.id, ...unsealed(f.info, "service-info") })) }; }),
  };
}
export const requestCounts = () => first("SELECT COUNT(CASE WHEN status='new' THEN 1 END) AS fresh, COUNT(CASE WHEN status IN ('progress','waiting') THEN 1 END) AS working, COUNT(CASE WHEN status IN ('done','cancelled') THEN 1 END) AS closed, COUNT(CASE WHEN feedback <> '' THEN 1 END) AS feedback FROM service_requests");
/** Changes the status. The client gets an email when the request is done or cancelled. */
export async function changeRequest(id, status, who) {
  const r = Object.hasOwn(requestMarks, status) && await first("SELECT * FROM service_requests WHERE id = ?", [id]);
  if (!r) return { problem: "This request was not found." };
  const closing = ["done", "cancelled"].includes(status);
  if ((await query("UPDATE service_requests SET status = ?, closed = ? WHERE id = ? AND status <> ?", [status, closing ? new Date().toISOString() : "", id, status])).changes !== 1) return { mailed: false };
  await audit(who, `service request: ${requestMarks[status].toLowerCase()}`, r.ref);
  const to = unsealed(r.data, "service")?.contact.email;
  if (!closing || !to) return { mailed: false };
  const s = await getSettings(), name = findDesk(r.service)?.name || "Service request";
  const text = ["Hello,", "", status === "done" ? "We have completed our assistance for your request." : "Your request is closed without further steps. Please contact us if you still need help.", "", `${r.ref}: ${name}`, ...(status === "done" && !r.feedback ? ["", "How was our service? Four short questions, if you like:", feedbackLink(r.ref)] : []), ...signature(s)].join("\n");
  try { return { mailed: await sendMail({ to, replyTo: { name: site.name, address: s.email }, subject: `Your service request ${r.ref} is ${status === "done" ? "completed" : "closed"}`, text }) }; } catch (e) { report([{ status: "rejected", reason: e }]); return { mailed: false }; }
}
export async function deleteRequest(id, who) {
  const r = await first("SELECT ref FROM service_requests WHERE id = ?", [id]);
  if (!r) return;
  await query("DELETE FROM service_files WHERE ref = ?", [r.ref]);
  await query("DELETE FROM service_requests WHERE id = ?", [id]);
  await audit(who, "service request deleted", r.ref);
}
/** One document for an owner. Every opening is written to the activity log. */
export async function openFile(id, who) {
  const f = await first("SELECT ref,info,body FROM service_files WHERE id = ? AND ref <> ''", [id]), info = f && unsealed(f.info, "service-info");
  if (!info) return null;
  const bytes = openBytes(f.body, "service-file");
  await audit(who, "service document opened", f.ref);
  return { bytes, type: info.type, name: `${f.ref}.${info.type === "application/pdf" ? "pdf" : "jpg"}` };
}
