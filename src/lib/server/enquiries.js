import "server-only";
import { audit, cleanUp, query, tooMany } from "./db";
import { configured, label, open, seal } from "./crypto";
import { getSettings } from "./settings";
import { mailReady, newRef, sendMail, toCrm } from "./outbox";

async function email(data, source, to, ref) {
  return sendMail({
    to,
    ...(data.email && { replyTo: { name: data.name, address: data.email } }),
    subject: data.kind === "career" ? `New team registration: ${data.service.replace("Join Our Team: ", "")} - ${data.name}` : `New ${data.kind === "corporate" ? "corporate " : ""}enquiry: ${data.service} - ${data.company || data.name}`,
    text: [
      `New enquiry from the GRINVEST ${source}`, `Lead ID: ${ref}`, "",
      ...(data.company ? [`Company: ${data.company}`, `Employees: ${data.employees}`] : []),
      ...(data.kind === "career" ? [`City: ${data.city}`, `Experience: ${data.experience}`] : []),
      `Name: ${data.name}`, `Mobile: ${data.mobile}`, `Email: ${data.email || "Not given"}`, `Interested in: ${data.service}`, "",
      "Message:", data.message || "No message", "", "The visitor agreed to be contacted about this enquiry.",
    ].join("\n"),
  });
}

/** Confirms the enquiry to the visitor. It holds nothing that the visitor wrote, and an address gets at most three a day, so the form cannot be used to send messages to other people. */
async function confirm(data, ref, { email: from, phone }) {
  if (!data.email || !mailReady() || await tooMany(`confirm:${label(data.email.toLowerCase())}`, 3, 86_400_000)) return;
  await sendMail({
    to: data.email, replyTo: { name: "GRINVEST Financial Services LLP", address: from }, subject: `We have received your enquiry (${ref})`,
    text: ["Hello,", "", `Thank you for contacting GRINVEST. We have received your ${data.kind === "career" ? "registration" : "enquiry"}, and our team will get in touch with you.`, "", `Lead ID: ${ref}`, `Subject: ${data.service}`, "", "Please never send us your PAN, Aadhaar, card number, password or OTP by email.", "If you did not write to us, you can ignore this email.", "", "GRINVEST Financial Services LLP", `${phone} | ${from}`, "www.grinvest.co.in"].join("\n"),
  });
}

// A cell that starts with one of these could run as a formula in the sheet.
const cell = (v) => (/^[=+\-@\t]/.test(v) ? `'${v}` : v);

async function sheet(data, source, at, ref) {
  const { SHEET_WEBHOOK_URL: url, SHEET_WEBHOOK_SECRET: secret } = process.env;
  if (!url || !secret) return false;
  if (new URL(url).origin !== "https://script.google.com") throw new Error("SHEET_WEBHOOK_URL must be a script.google.com link");
  // The sheet has nine columns, so the lead ID, the city and the experience go in front of the message.
  const message = `Lead ${ref}. ${data.kind === "career" ? `City: ${data.city}. Experience: ${data.experience}. ` : ""}${data.message}`;
  const row = [at, source, data.name, data.mobile, data.email, data.service, data.company || "", data.employees || "", message].map(cell);
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ secret, row }), signal: AbortSignal.timeout(12_000) });
  if (!res.ok || !(await res.text()).includes('"ok":true')) throw new Error("The sheet did not accept the row");
  return true;
}

/** Saves, emails and adds the enquiry to the sheet and the CRM. Returns the lead ID when GRINVEST can see it in at least one place, otherwise null. */
export async function deliverEnquiry(data, source = "website") {
  const at = new Date().toISOString(), ref = newRef(), settings = await getSettings();
  const save = async () => {
    if (!configured()) return false;
    await cleanUp();
    await query("INSERT INTO enquiries (at,source,service,data,ref) VALUES (?,?,?,?,?)", [at, source, data.service, seal(JSON.stringify(data), "enquiry"), ref]);
    return true;
  };
  const jobs = await Promise.allSettled([save(), email(data, source, process.env.CONTACT_TO || settings.email, ref), sheet(data, source, at, ref), toCrm("lead.created", { lead_id: ref, received_at: at, source, ...data })]);
  jobs.forEach((j, i) => j.status === "rejected" && console.error(`Enquiry: ${["saving", "email", "sheet", "CRM"][i]} failed.`, j.reason?.code || j.reason?.message || "unknown error"));
  const ok = jobs.some((j) => j.status === "fulfilled" && j.value);
  if (!ok) console.error("Enquiry: not delivered. Set APP_SECRET or BREVO_API_KEY (see README.md).");
  else await confirm(data, ref, settings).catch((e) => console.error("Enquiry: confirmation email failed.", e.code || e.message));
  return ok ? ref : null;
}

/** Enquiries from before the lead IDs get one from their number. */
export const refOf = (r) => r.ref || `GRV-${String(r.id).padStart(5, "0")}`;
/** The Indian date, YYYY-MM-DD. */
export const india = (ms) => new Date(ms + 5.5 * 3_600_000).toISOString().slice(0, 10);
export async function enquiryStats() {
  const now = Date.now(), ago = (d) => new Date(now - d * 86_400_000).toISOString(), today = new Date(`${india(now)}T00:00:00+05:30`).toISOString();
  const [r] = await query("SELECT COUNT(CASE WHEN at >= ? THEN 1 END) AS today, COUNT(CASE WHEN at >= ? THEN 1 END) AS week, COUNT(CASE WHEN at >= ? THEN 1 END) AS month, COUNT(CASE WHEN status = 'new' THEN 1 END) AS new, COUNT(CASE WHEN status = 'contacted' THEN 1 END) AS contacted, COUNT(CASE WHEN status = 'done' THEN 1 END) AS done, COUNT(*) AS total FROM enquiries", [today, ago(7), ago(30)]);
  return r;
}
export const enquiryCounts = () => query("SELECT service, COUNT(*) n FROM enquiries GROUP BY service ORDER BY service");
export async function listEnquiries({ page = 1, size = 25, service = "", status = "" } = {}) {
  const want = [["service", service], ["status", status]].filter(([, v]) => v), only = want.length ? `WHERE ${want.map(([k]) => `${k} = ?`).join(" AND ")}` : "", args = want.map(([, v]) => v);
  const [{ n }] = await query(`SELECT COUNT(*) n FROM enquiries ${only}`, args);
  const rows = await query(`SELECT * FROM enquiries ${only} ORDER BY id DESC LIMIT ? OFFSET ?`, [...args, size, (page - 1) * size]);
  return {
    total: n, pages: Math.max(1, Math.ceil(n / size)),
    items: rows.map((r) => { try { return { ...r, data: JSON.parse(open(r.data, "enquiry")) }; } catch { return { ...r, data: null }; } }),
  };
}
/** Plain rows for the CSV file and the CRM interface, oldest first. `from` and `to` are ISO times, `after` a number. */
export async function exportEnquiries({ from = "", to = "9", after = 0, limit = 5000 } = {}) {
  const rows = await query("SELECT * FROM enquiries WHERE at >= ? AND at < ? AND id > ? ORDER BY id LIMIT ?", [from, to, after, limit]);
  return rows.map((r) => {
    let d = {};
    try { d = JSON.parse(open(r.data, "enquiry")); } catch {}
    return { id: r.id, lead_id: refOf(r), received_at: r.at, status: r.status, source: r.source, type: d.kind || "", category: r.service, name: d.name || "", mobile: d.mobile || "", email: d.email || "", company: d.company || "", employees: d.employees || "", city: d.city || "", experience: d.experience || "", message: d.message || "" };
  });
}
export async function markEnquiry(id, status, who) {
  const r = await query("UPDATE enquiries SET status = ? WHERE id = ? AND status <> ?", [status, id, status]);
  if (r.changes) await audit(who, `enquiry marked ${status}`, `#${id}`);
}
export async function deleteEnquiry(id, who) {
  await query("DELETE FROM enquiries WHERE id = ?", [id]);
  await audit(who, "enquiry deleted", `#${id}`);
}
