import "server-only";
import { createHmac, randomInt } from "node:crypto";
import nodemailer from "nodemailer";
import { site } from "@/lib/site";
import { textHtml } from "./letter-mail";

/** A reference such as GRV-261230-7K4QP: the Indian date and five random signs, without look-alikes such as 0 and O. */
export const newRef = (kind = "GRV") => `${kind}-${new Date(Date.now() + 5.5 * 3_600_000).toISOString().slice(2, 10).replace(/-/g, "")}-${Array.from({ length: 5 }, () => "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"[randomInt(32)]).join("")}`;

/** Emails go out through Brevo when its key is set, otherwise through a mailbox (SMTP). */
export const mailReady = () => Boolean(process.env.BREVO_API_KEY || (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS));

// The sender must be verified at Brevo.
const sender = () => (process.env.BREVO_API_KEY ? process.env.BREVO_SENDER_EMAIL || site.email : process.env.SMTP_USER);

/** Sends through the Brevo API. `whole` on an error: the account or the connection is the problem, not this one address. */
const brevo = (key) => ({
  close() {},
  async sendMail({ from, to, replyTo, subject, text, html, headers }) {
    const fail = (message, more) => Object.assign(new Error(`Brevo: ${message}`), more);
    const body = {
      sender: { name: from.name, email: from.address }, to: [{ email: to }], subject, htmlContent: html || textHtml(text),
      ...(replyTo && { replyTo: typeof replyTo === "string" ? { email: replyTo } : { email: replyTo.address, name: replyTo.name.slice(0, 70) } }), ...(headers && { headers }),
    };
    let res;
    try {
      res = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", redirect: "error", cache: "no-store", headers: { "api-key": key, "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(15_000) });
    } catch (e) {
      // After a timeout nobody knows whether the email went out, so it must not be sent twice.
      throw e.name === "TimeoutError" ? fail("no answer in time. The email may have arrived.", { final: true, whole: true }) : fail("no connection", { whole: true });
    }
    if (res.ok) return;
    const { code = "", message = "" } = await res.json().catch(() => ({})), why = String(message).slice(0, 200);
    const whole = res.status !== 400 || !/^(invalid|missing)_parameter$/.test(code) || /sender/i.test(why);
    throw fail(`${res.status} ${code} ${why}`.replace(/\s+/g, " ").trim(), { whole, final: !whole });
  },
});

/** Brevo, a connection to the mailbox, or null when neither is set up. `many` keeps it open for several emails; close it afterwards. */
export function openMailer(many = false) {
  if (process.env.BREVO_API_KEY) return brevo(process.env.BREVO_API_KEY);
  const { SMTP_HOST: host, SMTP_USER: user, SMTP_PASS: pass } = process.env, port = Number(process.env.SMTP_PORT) || 465;
  if (!host || !user || !pass) return null;
  return nodemailer.createTransport({
    host, port, secure: port === 465, requireTLS: port !== 465 && host !== "127.0.0.1", auth: { user, pass },
    connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 15_000, ...(many && { pool: true, maxConnections: 1, maxMessages: 100 }),
  });
}

/** Sends one email. `html` and `headers` are for newsletters. False when no email service is set up. */
export async function sendMail({ to, replyTo, subject, text, html, headers, name = "GRINVEST Website" }, mailer = openMailer()) {
  if (!mailer) return false;
  await mailer.sendMail({ from: { name, address: sender() }, to, ...(replyTo && { replyTo }), subject, text, ...(html && { html }), ...(headers && { headers }), disableFileAccess: true, disableUrlAccess: true });
  return true;
}

/** Tells a CRM about a new lead or booking. The signature lets the CRM check that the message comes from this website. */
export async function toCrm(event, data) {
  const { CRM_WEBHOOK_URL: url, CRM_WEBHOOK_SECRET: secret } = process.env;
  if (!url || !secret) return false;
  if (new URL(url).protocol !== "https:") throw new Error("CRM_WEBHOOK_URL must start with https://");
  const body = JSON.stringify({ event, sent_at: new Date().toISOString(), data });
  const res = await fetch(url, { method: "POST", redirect: "error", headers: { "Content-Type": "application/json", "X-Grinvest-Signature": `sha256=${createHmac("sha256", secret).update(body).digest("hex")}` }, body, signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`The CRM answered ${res.status}`);
  return true;
}
