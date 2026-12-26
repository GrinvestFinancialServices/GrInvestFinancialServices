import "server-only";
import nodemailer from "nodemailer";
import { audit, cleanUp, query } from "./db";
import { configured, open, seal } from "./crypto";
import { getSettings } from "./settings";

async function email(data, source, to) {
  const { SMTP_HOST: host, SMTP_USER: user, SMTP_PASS: pass } = process.env;
  const port = Number(process.env.SMTP_PORT) || 465;
  if (!host || !user || !pass) return false;
  const mailer = nodemailer.createTransport({
    host, port, secure: port === 465, requireTLS: port !== 465 && host !== "127.0.0.1", auth: { user, pass },
    connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 15_000,
  });
  await mailer.sendMail({
    from: { name: "GRINVEST Website", address: user }, to,
    ...(data.email && { replyTo: { name: data.name, address: data.email } }),
    subject: `New ${data.kind === "corporate" ? "corporate " : ""}enquiry: ${data.service} - ${data.company || data.name}`,
    text: [
      `New enquiry from the GRINVEST ${source}`, "",
      ...(data.company ? [`Company: ${data.company}`, `Employees: ${data.employees}`] : []),
      `Name: ${data.name}`, `Mobile: ${data.mobile}`, `Email: ${data.email || "Not given"}`, `Interested in: ${data.service}`, "",
      "Message:", data.message || "No message", "", "The visitor agreed to be contacted about this enquiry.",
    ].join("\n"),
    disableFileAccess: true, disableUrlAccess: true,
  });
  return true;
}

// A cell that starts with one of these could run as a formula in the sheet.
const cell = (v) => (/^[=+\-@\t]/.test(v) ? `'${v}` : v);

async function sheet(data, source, at) {
  const { SHEET_WEBHOOK_URL: url, SHEET_WEBHOOK_SECRET: secret } = process.env;
  if (!url || !secret) return false;
  if (new URL(url).origin !== "https://script.google.com") throw new Error("SHEET_WEBHOOK_URL must be a script.google.com link");
  const row = [at, source, data.name, data.mobile, data.email, data.service, data.company || "", data.employees || "", data.message].map(cell);
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ secret, row }), signal: AbortSignal.timeout(12_000) });
  if (!res.ok || !(await res.text()).includes('"ok":true')) throw new Error("The sheet did not accept the row");
  return true;
}

/** Saves, emails and adds the enquiry to the sheet. True when GRINVEST can see it in at least one place. */
export async function deliverEnquiry(data, source = "website") {
  const at = new Date().toISOString(), settings = await getSettings();
  const save = async () => {
    if (!configured()) return false;
    await cleanUp();
    await query("INSERT INTO enquiries (at,source,service,data) VALUES (?,?,?,?)", [at, source, data.service, seal(JSON.stringify(data), "enquiry")]);
    return true;
  };
  const jobs = await Promise.allSettled([save(), email(data, source, process.env.CONTACT_TO || settings.email), sheet(data, source, at)]);
  jobs.forEach((j, i) => j.status === "rejected" && console.error(`Enquiry: ${["saving", "email", "sheet"][i]} failed.`, j.reason?.code || j.reason?.message || "unknown error"));
  const ok = jobs.some((j) => j.status === "fulfilled" && j.value);
  if (!ok) console.error("Enquiry: not delivered. Set APP_SECRET or the SMTP settings (see README.md).");
  return ok;
}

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
export async function markEnquiry(id, status, who) {
  const r = await query("UPDATE enquiries SET status = ? WHERE id = ? AND status <> ?", [status, id, status]);
  if (r.changes) await audit(who, `enquiry marked ${status}`, `#${id}`);
}
export async function deleteEnquiry(id, who) {
  await query("DELETE FROM enquiries WHERE id = ?", [id]);
  await audit(who, "enquiry deleted", `#${id}`);
}
