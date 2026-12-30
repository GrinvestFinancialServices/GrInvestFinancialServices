"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkLetter } from "@/lib/newsletter";
import { cleanArticle, articleText } from "@/lib/server/article";
import { requireUser } from "@/lib/server/auth";
import { audit, first, query, tooMany } from "@/lib/server/db";
import { letterMail } from "@/lib/server/letter-mail";
import { audience, newPosts, removeSubscriber, sendDue, sendTest, startLetter } from "@/lib/server/newsletter";
import { mailReady } from "@/lib/server/outbox";
import { getSettings } from "@/lib/server/settings";

// The subscriber list holds personal data, so everything here is for the owner only.
const ok = (message, more) => ({ ok: true, message, ...more }), no = (message) => ({ ok: false, message });
const idOf = (v) => (/^\d{1,12}$/.test(String(v)) ? Number(v) : 0);
const read = (f) => { const { data, plan, error } = checkLetter({ ...Object.fromEntries(f), topics: f.getAll("topics") }); return error ? { error } : { plan, data: { ...data, body: cleanArticle(data.body) } }; };

export async function previewLetterAction(f) {
  await requireUser("owner");
  const { data, error } = read(f);
  if (error) return no(error);
  // The preview shows pictures of this website with short addresses, so it also works on a test address.
  const { html } = letterMail({ letter: data, posts: await newPosts({ ...data, since: "" }), s: await getSettings(), links: { manage: "#", leave: "#" }, base: "" });
  const n = await audience(data.topics);
  return ok(n === 1 ? "1 subscriber gets this newsletter." : `${n} subscribers get this newsletter.`, { html });
}
export async function testLetterAction(f) {
  const user = await requireUser("owner"), { data, error } = read(f);
  if (error) return no(error);
  if (!mailReady()) return no("No email service is set up on the server.");
  if (await tooMany(`letter-test:${user.id}`, 20, 3_600_000)) return no("Too many tests in a short time. Please try again later.");
  try { await sendTest(data, user.email); return ok(`Sent to ${user.email}.`); } catch (e) { console.error("Newsletter test failed.", e.code || e.message); return no("The email service did not accept the email. Please check the key and the verified sender at Brevo."); }
}
export async function saveLetterAction(_, f) {
  const user = await requireUser("owner"), id = idOf(f.get("id")), { data, plan, error } = read(f);
  if (error) return no(error);
  if (plan !== "draft") {
    if (!data.every && !data.news && articleText(data.body).length < 20) return no("Please write the newsletter first.");
    if (!mailReady()) return no("No email service is set up on the server. You can save a draft.");
    if (f.get("reviewed") !== "on") return no("Please confirm that you have checked the newsletter.");
    if (plan === "now" && !(await audience(data.topics))) return no("Nobody is subscribed to these topics yet.");
  }
  const values = [data.subject, data.intro, data.body, JSON.stringify(data.topics), data.news, data.send_at, data.every, plan === "later" ? "scheduled" : "draft"];
  let at = id;
  if (id) { if (!(await query("UPDATE letters SET subject=?, intro=?, body=?, topics=?, news=?, send_at=?, every=?, status=? WHERE id=? AND status IN ('draft','scheduled','stopped')", [...values, id])).changes) return no("This newsletter was already sent and cannot be changed."); }
  else at = (await query("INSERT INTO letters (subject,intro,body,topics,news,send_at,every,status,at) VALUES (?,?,?,?,?,?,?,?,?) RETURNING id", [...values, new Date().toISOString()]))[0].id;
  if (plan === "now") await startLetter(at);
  await audit(user.email, { draft: "newsletter saved", later: "newsletter scheduled", now: "newsletter sent" }[plan], data.subject);
  revalidatePath("/admin/newsletter");
  if (!id || plan !== "draft") redirect(`/admin/newsletter/${at}`);
  return ok("Saved.");
}
/** Sends the next emails of one newsletter. The open page calls it again until nothing is left. */
export async function runLetterAction(id) {
  await requireUser("owner");
  try { return ok("", await sendDue({ ms: 15_000, only: idOf(id) || -1 })); } catch (e) { console.error("Newsletter failed.", e.message); return no("Sending stopped. Please try again."); }
}
export async function stopLetterAction(_, f) {
  const user = await requireUser("owner"), id = idOf(f.get("id")), l = await first("SELECT subject,status FROM letters WHERE id = ?", [id]);
  if (!l) return no("This newsletter was not found.");
  if (l.status === "scheduled") await query("UPDATE letters SET status = 'draft' WHERE id = ? AND status = 'scheduled'", [id]);
  else if (l.status === "sending") { await query("UPDATE letters SET status = 'stopped' WHERE id = ? AND status = 'sending'", [id]); await query("UPDATE deliveries SET status = 'skipped' WHERE letter = ? AND status = 'waiting'", [id]); }
  await audit(user.email, "newsletter stopped", l.subject);
  revalidatePath("/admin/newsletter");
  return ok("Stopped.");
}
export async function deleteLetterAction(_, f) {
  const user = await requireUser("owner"), id = idOf(f.get("id")), l = await first("SELECT subject,status FROM letters WHERE id = ?", [id]);
  if (!l) return no("This newsletter was not found.");
  if (l.status === "sending") return no("Please stop the newsletter first.");
  await query("DELETE FROM deliveries WHERE letter = ?", [id]);
  await query("DELETE FROM letters WHERE id = ?", [id]);
  await audit(user.email, "newsletter deleted", l.subject);
  revalidatePath("/admin/newsletter");
  redirect("/admin/newsletter");
}
export async function deleteSubscriberAction(_, f) {
  const user = await requireUser("owner"), id = idOf(f.get("id"));
  await removeSubscriber(id, user.email);
  revalidatePath("/admin/newsletter");
  return ok("Deleted.");
}
