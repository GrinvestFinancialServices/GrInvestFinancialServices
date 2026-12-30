import "server-only";
import { checkSubscribe, nextTime, pickTopics } from "@/lib/newsletter";
import { site } from "@/lib/site";
import { configured, label, open, same, seal } from "./crypto";
import { audit, first, query } from "./db";
import { letterMail, noticeMail } from "./letter-mail";
import { mailReady, openMailer, sendMail } from "./outbox";
import { getSettings } from "./settings";

const now = () => new Date().toISOString(), DAY = 86_400_000, from = "GRINVEST Financial Services";
const whoIs = (email) => label(`newsletter:${email}`), confirmKey = (s) => label(`newsletter-confirm:${s.id}:${s.at}`), manageKey = (id) => label(`newsletter-manage:${id}`);
const emailOf = (row) => { try { return open(row.data, "subscriber"); } catch { return ""; } };
const topicsOf = (row) => { try { return pickTopics(JSON.parse(row.topics)); } catch { return []; } };
// The key stands after "#", so it never reaches server logs or website statistics.
const page = (kind, id, key) => `${site.url}/newsletter#${kind}.${id}.${key}`;
export const linksFor = (id) => ({ manage: page("manage", id, manageKey(id)), leave: page("leave", id, manageKey(id)), oneClick: `${site.url}/api/newsletter/leave?id=${id}&key=${manageKey(id)}` });

/** Stores a new address as "pending" and sends the link that confirms it. The answer never tells whether the address is known. */
export async function subscribe(input) {
  const { data, errors } = checkSubscribe(input);
  if (Object.keys(errors).length) return { errors };
  if (!configured() || !mailReady()) return { problem: "unavailable" };
  const s = await getSettings(), who = whoIs(data.email), old = await first("SELECT id,status FROM subscribers WHERE who = ?", [who]);
  if (old?.status === "active") {
    await sendMail({ to: data.email, name: from, replyTo: s.email, subject: "You already get GRINVEST Updates", ...noticeMail({ title: "You are already subscribed", lines: ["This email address already gets GRINVEST Updates. You can change your topics or unsubscribe at any time."], link: linksFor(old.id).manage, label: "Choose Your Topics", s }) });
    return { ok: true };
  }
  const [row] = await query("INSERT INTO subscribers (who,data,topics,at) VALUES (?,?,?,?) ON CONFLICT (who) DO UPDATE SET data = excluded.data, topics = excluded.topics, at = excluded.at, status = 'pending' WHERE subscribers.status <> 'active' RETURNING id, at", [who, seal(data.email, "subscriber"), JSON.stringify(data.topics), now()]);
  if (row) await sendMail({ to: data.email, name: from, replyTo: s.email, subject: "Please confirm your subscription to GRINVEST Updates", ...noticeMail({ title: "Please confirm your email", lines: ["Thank you for your interest in GRINVEST Updates.", "Please click the button to confirm that this address is yours. The link works for 48 hours. You get no newsletter until you confirm."], link: page("confirm", row.id, confirmKey(row)), label: "Confirm My Subscription", s }) });
  return { ok: true };
}

const find = async (id) => (Number.isSafeInteger(id) && id > 0 ? first("SELECT * FROM subscribers WHERE id = ?", [id]) : null);
/** The actions behind the links in our emails. Returns { ok, topics, key } or { problem: "link" }. */
export async function manage({ action, id, key, topics }) {
  const row = await find(id), bad = { problem: "link" };
  if (!row || typeof key !== "string") return bad;
  if (action === "confirm") {
    if (row.status === "active" && same(key, confirmKey(row))) return { ok: true, topics: topicsOf(row), key: manageKey(id) };
    if (row.status !== "pending" || !same(key, confirmKey(row)) || Date.now() - Date.parse(row.at) > 2 * DAY) return bad;
    await query("UPDATE subscribers SET status = 'active', confirmed = ? WHERE id = ? AND status = 'pending'", [now(), id]);
    return { ok: true, topics: topicsOf(row), key: manageKey(id) };
  }
  if (!same(key, manageKey(id))) return bad;
  if (action === "leave") {
    // The address is deleted. Only the coded label stays, so that an old list can never bring the person back.
    await query("UPDATE subscribers SET status = 'left', data = '', topics = '[]' WHERE id = ?", [id]);
    return { ok: true };
  }
  if (row.status !== "active") return { problem: "left" };
  if (action === "save") {
    const list = pickTopics(topics);
    if (!list.length) return { problem: "topics" };
    await query("UPDATE subscribers SET topics = ? WHERE id = ? AND status = 'active'", [JSON.stringify(list), id]);
    return { ok: true, topics: list };
  }
  return action === "show" ? { ok: true, topics: topicsOf(row) } : bad;
}

// Admin panel
export const newsCounts = () => first("SELECT (SELECT COUNT(*) FROM subscribers WHERE status='active') active, (SELECT COUNT(*) FROM subscribers WHERE status='pending') pending, (SELECT COUNT(*) FROM subscribers WHERE status='left') gone, (SELECT COUNT(*) FROM deliveries WHERE status='sent' AND at > ?) sent, (SELECT COUNT(*) FROM deliveries WHERE status='failed' AND at > ?) failed", Array(2).fill(new Date(Date.now() - 30 * DAY).toISOString()));
export const listSubscribers = async ({ status = "active", topic = "", limit = 500 } = {}) => (await query(`SELECT * FROM subscribers WHERE status = ? ${topic ? "AND topics LIKE ?" : ""} ORDER BY id DESC LIMIT ?`, [status, ...(topic ? [`%"${topic}"%`] : []), limit])).map((r) => ({ id: r.id, status: r.status, at: r.at, confirmed: r.confirmed, email: emailOf(r), topics: topicsOf(r) }));
export const removeSubscriber = async (id, who) => { await query("DELETE FROM deliveries WHERE sub = ?", [id]); await query("DELETE FROM subscribers WHERE id = ?", [id]); await audit(who, "subscriber deleted", `#${id}`); };
export const readLetter = (row) => row && { ...row, topics: topicsOf(row) };
export const listLetters = async () => (await query("SELECT l.*, (SELECT COUNT(*) FROM deliveries d WHERE d.letter = l.id) total, (SELECT COUNT(*) FROM deliveries d WHERE d.letter = l.id AND d.status = 'sent') sent, (SELECT COUNT(*) FROM deliveries d WHERE d.letter = l.id AND d.status = 'failed') failed FROM letters l ORDER BY l.id DESC LIMIT 100")).map(readLetter);
export const letterReport = async (id) => ({
  counts: Object.fromEntries((await query("SELECT status, COUNT(*) n FROM deliveries WHERE letter = ? GROUP BY status", [id])).map((r) => [r.status, r.n])),
  failed: (await query("SELECT d.error, d.at, s.data FROM deliveries d LEFT JOIN subscribers s ON s.id = d.sub WHERE d.letter = ? AND d.status = 'failed' ORDER BY d.id LIMIT 200", [id])).map((r) => ({ error: r.error, at: r.at, email: r.data ? emailOf(r) : "Unsubscribed" })),
});
const match = (topics) => [`(${topics.map(() => "topics LIKE ?").join(" OR ")})`, topics.map((t) => `%"${t}"%`)];
export async function audience(topics) { if (!topics.length) return 0; const [sql, args] = match(topics); return (await first(`SELECT COUNT(*) n FROM subscribers WHERE status = 'active' AND ${sql}`, args)).n; }

/** Articles published since the last issue, at most six. A first issue takes those of the last 30 days. */
export const newPosts = (letter) => (letter.news ? query("SELECT slug,title,excerpt FROM posts WHERE status = 'published' AND published > ? ORDER BY published DESC, id DESC LIMIT 6", [(letter.since || new Date(Date.now() - 30 * DAY).toISOString()).slice(0, 10)]) : []);

export async function sendTest(letter, to) {
  const s = await getSettings(), links = { manage: `${site.url}/newsletter`, leave: `${site.url}/newsletter` };
  return sendMail({ to, name: from, replyTo: s.email, subject: `[Test] ${letter.subject}`, ...letterMail({ letter, posts: await newPosts(letter), s, links }) });
}

/** Writes down who gets the newsletter, then marks it as being sent. A repeated call changes nothing. */
export async function startLetter(id) {
  const letter = readLetter(await first("SELECT * FROM letters WHERE id = ? AND status IN ('draft','scheduled') AND every = ''", [id]));
  if (!letter?.topics.length) return false;
  const [sql, args] = match(letter.topics);
  await query(`INSERT INTO deliveries (letter,sub,at) SELECT CAST(? AS BIGINT), id, CAST(? AS TEXT) FROM subscribers WHERE status = 'active' AND ${sql} ON CONFLICT DO NOTHING`, [id, now(), ...args]);
  return (await query("UPDATE letters SET status = 'sending', at = ? WHERE id = ? AND status IN ('draft','scheduled')", [now(), id])).changes > 0;
}
/** One issue of a repeating newsletter. Without new articles since the last issue, this issue is skipped. */
async function repeat(letter) {
  const next = nextTime(letter.send_at, letter.every), at = now(), posts = await newPosts(letter);
  // The first server that moves the date sends the issue, so two servers never send it twice.
  if (!(await query("UPDATE letters SET send_at = ?, since = ? WHERE id = ? AND status = 'scheduled' AND send_at = ?", [next, posts.length ? at : letter.since, letter.id, letter.send_at])).changes || !posts.length) return;
  const [issue] = await query("INSERT INTO letters (at,subject,intro,body,topics,news,since,status,parent) VALUES (?,?,?,?,?,1,?,'draft',?) RETURNING id", [at, letter.subject, letter.intro, letter.body, letter.topics, letter.since, letter.id]);
  await startLetter(issue.id);
}

const reason = (e) => `${e.responseCode || e.code || ""} ${e.response || e.message || "unknown error"}`.replace(/[^\s<>]+@[^\s<>]+/g, "(address)").replace(/\s+/g, " ").trim().slice(0, 200);
/** Sends what is due, for at most `ms`. Called by the scheduler and by the open report page. Returns { sent, failed, left, note }. */
export async function sendDue({ ms = 40_000, only = 0 } = {}) {
  const end = Date.now() + ms, out = { sent: 0, failed: 0, left: 0, note: "" };
  if (!mailReady() || !configured()) return { ...out, note: "No email service is set up on the server." };
  if (!only) for (const l of await query("SELECT * FROM letters WHERE status = 'scheduled' AND send_at <> '' AND send_at <= ? ORDER BY send_at LIMIT 20", [now()])) await (l.every ? repeat(l) : startLetter(l.id));
  // A server that stopped in the middle leaves "sending" behind. Nobody knows whether that email went out, so it is not sent again.
  await query("UPDATE deliveries SET status = 'failed', error = 'The server stopped while sending. The email may have arrived.' WHERE status = 'sending' AND at < ?", [new Date(Date.now() - 600_000).toISOString()]);
  const s = await getSettings(), used = (await first("SELECT COUNT(*) n FROM deliveries WHERE status IN ('sent','failed','sending') AND at > ?", [new Date(Date.now() - DAY).toISOString()])).n;
  let room = s.newsLimit - used;
  const mailer = openMailer(true), ready = new Map(), done = new Set();
  try {
    while (room > 0 && Date.now() < end) {
      const d = await first(`SELECT d.id, d.letter, d.sub, d.tries FROM deliveries d JOIN letters l ON l.id = d.letter WHERE d.status = 'waiting' AND l.status = 'sending' AND ${only ? "l.id = ?" : "(d.tries = 0 OR d.at < ?)"} ORDER BY d.letter, d.tries, d.id LIMIT 1`, [only || new Date(Date.now() - 6 * 3_600_000).toISOString()]);
      if (!d) break; // those that were refused for now wait six hours
      if (!(await query("UPDATE deliveries SET status = 'sending', at = ? WHERE id = ? AND status = 'waiting'", [now(), d.id])).changes) continue; // another server has it
      done.add(d.letter);
      const sub = await find(d.sub), to = sub?.status === "active" && emailOf(sub);
      if (!to) { await query("UPDATE deliveries SET status = 'skipped' WHERE id = ?", [d.id]); continue; }
      if (!ready.has(d.letter)) { const letter = readLetter(await first("SELECT * FROM letters WHERE id = ?", [d.letter])); ready.set(d.letter, { letter, posts: await newPosts(letter) }); }
      const { letter, posts } = ready.get(d.letter), links = linksFor(d.sub);
      try {
        await sendMail({ to, name: from, replyTo: s.email, subject: letter.subject, ...letterMail({ letter, posts, s, links }), headers: { "List-Unsubscribe": `<${links.oneClick}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } }, mailer);
        await query("UPDATE deliveries SET status = 'sent', error = '', at = ? WHERE id = ?", [now(), d.id]);
        out.sent++; room--;
      } catch (e) {
        // A refused address is final. A problem of the whole account (key, credits, connection) says nothing about the address, so it does not count as a try.
        const whole = e.whole || ["EAUTH", "ECONNECTION"].includes(e.code), final = e.final || (!whole && (e.responseCode >= 500 || d.tries >= 4));
        await query("UPDATE deliveries SET status = ?, tries = tries + ?, error = ?, at = ? WHERE id = ?", [final ? "failed" : "waiting", whole ? 0 : 1, reason(e), now(), d.id]);
        if (final) { out.failed++; room--; }
        if (whole || !final) { out.note = "The email service did not accept emails just now. The rest is tried again later."; console.error("Newsletter paused.", reason(e)); break; }
      }
    }
  } finally { mailer.close(); }
  await query("UPDATE letters SET status = 'sent' WHERE status = 'sending' AND NOT EXISTS (SELECT 1 FROM deliveries d WHERE d.letter = letters.id AND d.status IN ('waiting','sending'))");
  out.left = (await first(`SELECT COUNT(*) n FROM deliveries d JOIN letters l ON l.id = d.letter WHERE d.status = 'waiting' AND l.status = 'sending' ${only ? "AND l.id = ?" : ""}`, only ? [only] : [])).n;
  if (out.left && room <= 0) out.note = `The daily limit of ${s.newsLimit} emails is reached. The rest is sent later.`;
  else if (out.left && !out.note && Date.now() < end) out.note = "Some addresses are tried again later.";
  return out;
}
