"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { enquiryMarks, manyLines, oneLine } from "@/lib/enquiry";
import { icons } from "@/components/iconNames";
import { checkSection, mediaId, picturesOf } from "@/lib/content/check";
import { findPage, originals, ownService, sitePages, websitePictures } from "@/lib/content/pages";
import { checkPost, postLimits, slugify } from "@/lib/post";
import { checkReview, reviewLimits, topicsFor } from "@/lib/review";
import { aiSettings, checkSetting, readSettings, replaced, settingGroups } from "@/lib/settings";
import { addUser, changePassword, confirmCode, removeUser, requireUser, resetUser, signIn, signOut, twoStep } from "@/lib/server/auth";
import { articleText, cleanArticle, picturesIn } from "@/lib/server/article";
import { checkBookingSettings, isDay } from "@/lib/booking";
import { changeAppointment, deleteAppointment, saveBooking } from "@/lib/server/appointments";
import { changeRequest, deleteRequest } from "@/lib/server/service-desk";
import { configured } from "@/lib/server/crypto";
import { spentToday } from "@/lib/server/ai";
import { audit, first, query, tooMany } from "@/lib/server/db";
import { deleteEnquiry, markEnquiry } from "@/lib/server/enquiries";
import { deletePicture, publishPicture, savePicture } from "@/lib/server/media";
import { getAllServices, getPage, getRaw, getSettings, serviceList } from "@/lib/server/settings";
import { suggestTopics, writeDraft, writerProblem } from "@/lib/server/writer";

// Every action below checks the session itself, because actions can be called without opening a page.
const ok = (message, more) => ({ ok: true, message, ...more });
const no = (message) => ({ ok: false, message });
const idOf = (v) => (/^\d{1,12}$/.test(String(v)) ? Number(v) : 0);
const now = () => new Date().toISOString();
const refreshSite = () => revalidatePath("/", "layout");
const picture = (f) => (f && typeof f === "object" && f.size > 0 ? f : null);
const bytes = async (f) => Buffer.from(await f.arrayBuffer());

// Sign-in
export async function signInAction(_, f) {
  if (!configured()) return no("The server is not set up yet. Please add APP_SECRET (see README.md).");
  const problem = await signIn(f.get("email"), f.get("password"));
  if (problem) return no(problem);
  redirect("/admin/login");
}
export async function codeAction(_, f) {
  const problem = await confirmCode(f.get("code"));
  if (problem) return no(problem);
  redirect("/admin");
}
export async function signOutAction() {
  await signOut();
  redirect("/admin/login");
}
export async function passwordAction(_, f) {
  const user = await requireUser(), next = String(f.get("next") || "");
  if (next !== f.get("again")) return no("The two new passwords are not the same.");
  const problem = await changePassword(user, f.get("old"), next);
  return problem ? no(problem) : ok("Your password is changed. Other devices are signed out.");
}

// Team: only the owner, and only with the owner's own password
export async function addUserAction(_, f) {
  const user = await requireUser("owner"), problem = await addUser(user, f.get("mine"), { name: oneLine(f.get("name")), email: f.get("email"), role: f.get("role"), pass: f.get("password") });
  if (problem) return no(problem);
  revalidatePath("/admin/team");
  return ok(`Added. Give this person the password in a safe way.${twoStep() ? " They set up two-step sign-in when they first sign in." : ""}`);
}
export async function resetUserAction(_, f) {
  const user = await requireUser("owner"), problem = await resetUser(user, f.get("mine"), idOf(f.get("id")), f.get("password"));
  if (problem) return no(problem);
  revalidatePath("/admin/team");
  return ok(`Done. This person signs in with the new password${twoStep() ? " and sets up two-step sign-in again" : ""}.`);
}
export async function removeUserAction(_, f) {
  const user = await requireUser("owner"), problem = await removeUser(user, f.get("mine"), idOf(f.get("id")));
  if (problem) return no(problem);
  revalidatePath("/admin/team");
  return ok("Removed.");
}

// Enquiries
export async function markEnquiryAction(_, f) {
  const user = await requireUser("owner"), id = idOf(f.get("id")), status = String(f.get("status"));
  if (!id || !Object.hasOwn(enquiryMarks, status)) return no("Please choose New, Contacted or Done.");
  await markEnquiry(id, status, user.email);
  revalidatePath("/admin", "layout");
  return ok("Saved.");
}
export async function deleteEnquiryAction(_, f) {
  const user = await requireUser("owner"), id = idOf(f.get("id"));
  await deleteEnquiry(id, user.email);
  revalidatePath("/admin", "layout");
  return ok("Deleted.");
}

// Appointments
export async function appointmentAction(_, f) {
  const user = await requireUser("owner"), id = idOf(f.get("id")), day = String(f.get("day") || ""), slot = String(f.get("slot") || "").slice(0, 5);
  if (!id || (day && (!isDay(day) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(slot)))) return no("Please choose a date and a time.");
  const r = await changeAppointment(id, { status: String(f.get("status") || ""), day, slot }, user.email);
  if (r.problem) return no(r.problem);
  revalidatePath("/admin", "layout");
  return ok(r.mailed ? "Saved. The visitor got an email." : "Saved. Please tell the visitor by phone or WhatsApp.");
}
export async function deleteAppointmentAction(_, f) {
  const user = await requireUser("owner");
  await deleteAppointment(idOf(f.get("id")), user.email);
  revalidatePath("/admin", "layout");
  return ok("Deleted.");
}
export async function bookingTimesAction(_, f) {
  const user = await requireUser("owner"), { value, error } = checkBookingSettings({ on: f.get("on") === "on", days: f.getAll("days"), start: f.get("start"), end: f.get("end"), minutes: f.get("minutes"), notice: f.get("notice"), ahead: f.get("ahead"), off: String(f.get("off") || "").split(/[\s,]+/).filter(Boolean) });
  if (error) return no(error);
  await saveBooking(value, user.email);
  revalidatePath("/admin", "layout");
  return ok("Saved. The new times are on the website.");
}

// Service Centre
export async function serviceRequestAction(_, f) {
  const user = await requireUser("owner"), r = await changeRequest(idOf(f.get("id")), String(f.get("status") || ""), user.email);
  if (r.problem) return no(r.problem);
  revalidatePath("/admin", "layout");
  return ok(r.mailed ? "Saved. The client got an email." : "Saved.");
}
export async function deleteServiceRequestAction(_, f) {
  const user = await requireUser("owner");
  await deleteRequest(idOf(f.get("id")), user.email);
  revalidatePath("/admin", "layout");
  return ok("Deleted.");
}

// Reviews
const states = ["pending", "approved", "rejected"];
export async function reviewStatusAction(_, f) {
  const user = await requireUser(), id = idOf(f.get("id")), status = f.get("status");
  const r = states.includes(status) && (await first("SELECT photo FROM reviews WHERE id = ?", [id]));
  if (!r) return no("This review was not found.");
  await query("UPDATE reviews SET status = ? WHERE id = ?", [status, id]);
  if (r.photo) await publishPicture(r.photo, status === "approved");
  await audit(user.email, `review ${status}`, `#${id}`);
  refreshSite();
  return ok("Saved.");
}
export async function saveReviewAction(_, f) {
  const user = await requireUser(), id = idOf(f.get("id"));
  const old = id ? await first("SELECT photo,status,topic FROM reviews WHERE id = ?", [id]) : null;
  // A review may keep its service after that service was hidden or deleted.
  const { data, errors } = checkReview(Object.fromEntries(f), [...topicsFor({ added: (await getAllServices()).filter((s) => s.own).map((s) => s.title) }), ...(old?.topic ? [old.topic] : [])]);
  if (Object.keys(errors).length) return no(Object.values(errors).join(" "));
  if (id && !old) return no("This review was not found.");
  if (!id && f.get("genuine") !== "on") return no("Please confirm that this is a real review and that the client agreed.");
  const file = picture(f.get("photo")), live = id ? old.status === "approved" : true;
  if (file?.size > reviewLimits.photo) return no("Please choose a photo smaller than 3 MB.");
  let photo = old?.photo || null;
  if (file || f.get("removePhoto") === "on") {
    const next = file ? await savePicture(await bytes(file), { width: 400, height: 400, isPublic: live }) : null;
    if (file && !next) return no("Please choose a JPG, PNG or WebP photo.");
    photo = next;
  }
  const values = [data.name, data.topic, data.rating, data.text, photo];
  values.push(data.role, data.story, f.get("featured") === "on" ? 1 : 0);
  if (id) await query("UPDATE reviews SET name=?, topic=?, rating=?, text=?, photo=?, role=?, story=?, featured=? WHERE id=?", [...values, id]);
  else await query("INSERT INTO reviews (name,topic,rating,text,photo,role,story,featured,at,status,source) VALUES (?,?,?,?,?,?,?,?,?,'approved','admin')", [...values, now()]);
  if (old?.photo && old.photo !== photo) await deletePicture(old.photo);
  await audit(user.email, id ? "review edited" : "testimonial added", id ? `#${id}` : data.name);
  refreshSite();
  return ok(id ? "Saved." : "Added to the website.");
}
export async function deleteReviewAction(_, f) {
  const user = await requireUser(), id = idOf(f.get("id")), r = await first("SELECT photo FROM reviews WHERE id = ?", [id]);
  if (!r) return no("This review was not found.");
  await query("DELETE FROM reviews WHERE id = ?", [id]);
  if (r.photo) await deletePicture(r.photo);
  await audit(user.email, "review deleted", `#${id}`);
  refreshSite();
  return ok("Deleted.");
}

// Blog
/** Stores a picture for the text of an article. */
export async function uploadPictureAction(f) {
  const user = await requireUser(), file = picture(f.get("image"));
  if (!file || file.size > postLimits.image) return no("Please choose a picture up to 4 MB.");
  if (await tooMany(`picture:${user.id}`, 100, 3_600_000)) return no("Too many pictures in a short time. Please try again later.");
  const id = await savePicture(await bytes(file), { ...(f.get("logo") === "1" ? { width: 600, trim: true } : { width: f.get("wide") === "1" ? 2000 : 1400 }), isPublic: true });
  return id ? ok("Uploaded.", { url: `/api/media/${id}` }) : no("Please choose a JPG, PNG or WebP picture.");
}
/** Deletes pictures that no other article uses. */
async function dropPictures(ids) {
  for (const p of new Set(ids)) {
    const used = (await first("SELECT 1 AS x FROM posts WHERE body LIKE ? OR image = ?", [`%${p}%`, `/api/media/${p}`])) || (await first("SELECT 1 AS x FROM pages WHERE value LIKE ?", [`%${p}%`])) || (await first("SELECT 1 AS x FROM reviews WHERE photo = ?", [p])) || (await first("SELECT 1 AS x FROM letters WHERE body LIKE ?", [`%${p}%`])) || (await first("SELECT 1 AS x FROM videos WHERE image = ?", [`/api/media/${p}`]));
    if (!used) await deletePicture(p);
  }
}
export async function savePostAction(_, f) {
  const user = await requireUser(), id = idOf(f.get("id"));
  const { data, error } = checkPost(Object.fromEntries(f));
  if (error) return no(error);
  data.body = cleanArticle(data.body);
  if (data.status === "published" && articleText(data.body).length < 100) return no("Before you publish, please write an article of at least 100 characters.");
  const old = id ? await first("SELECT * FROM posts WHERE id = ?", [id]) : null;
  if (id && !old) return no("This article was not found.");
  if (await first("SELECT id FROM posts WHERE slug = ? AND id <> ?", [data.slug, id])) return no("Another article already uses this web address. Please change it.");
  const reviewed = f.get("reviewed") === "on" ? old?.reviewed_by || user.name : "";
  if (data.status === "published" && !reviewed) return no("Before you publish, please read the article and tick “I have reviewed this article”.");
  const file = picture(f.get("image"));
  if (file?.size > postLimits.image) return no("Please choose a picture smaller than 4 MB.");
  let image = old?.image || "";
  if (file || f.get("removeImage") === "on") {
    const next = file ? await savePicture(await bytes(file), { width: 1600, isPublic: true }) : null;
    if (file && !next) return no("Please choose a JPG, PNG or WebP picture.");
    image = next ? `/api/media/${next}` : "";
  }
  const published = data.status === "published" ? old?.published || now().slice(0, 10) : old?.published || null;
  const values = [data.slug, data.title, data.excerpt, data.body, data.category, image, data.seo_title, data.seo_desc, data.status, reviewed, published, data.featured, now()];
  let at = id;
  if (id) await query("UPDATE posts SET slug=?, title=?, excerpt=?, body=?, category=?, image=?, seo_title=?, seo_desc=?, status=?, reviewed_by=?, published=?, featured=?, updated=? WHERE id=?", [...values, id]);
  else at = (await query("INSERT INTO posts (slug,title,excerpt,body,category,image,seo_title,seo_desc,status,reviewed_by,published,featured,updated) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?) RETURNING id", values))[0].id;
  if (old?.image.startsWith("/api/media/") && old.image !== image) await deletePicture(old.image.split("/").pop());
  if (old) await dropPictures(picturesIn(old.body).filter((p) => !data.body.includes(p)));
  await audit(user.email, old?.status !== data.status && data.status === "published" ? "article published" : old?.status === "published" && data.status === "draft" ? "article unpublished" : "article saved", data.title);
  refreshSite();
  if (!id) redirect(`/admin/posts/${at}?saved=1`);
  return ok(data.status === "published" ? "Saved. The article is on the website." : "Saved as a draft.");
}
export async function deletePostAction(_, f) {
  const user = await requireUser(), id = idOf(f.get("id")), p = await first("SELECT title,image,body FROM posts WHERE id = ?", [id]);
  if (!p) return no("This article was not found.");
  await query("DELETE FROM posts WHERE id = ?", [id]);
  if (p.image.startsWith("/api/media/")) await deletePicture(p.image.split("/").pop());
  await dropPictures(picturesIn(p.body));
  await audit(user.email, "article deleted", p.title);
  refreshSite();
  redirect("/admin/posts");
}

// Blog assistant
async function aiAllowed(user) {
  if ((await spentToday()) >= (await getSettings()).aiBudget) return "Today’s AI spending limit is reached. You can change it in AI Assistant settings.";
  if (await tooMany(`writer:${user.id}`, 20, 86_400_000)) return "You have used the blog assistant 20 times today. Please continue tomorrow.";
  return null;
}
export async function ideasAction(_, f) {
  const user = await requireUser(), blocked = await aiAllowed(user);
  if (blocked) return no(blocked);
  try { return ok("Here are some ideas.", { ideas: await suggestTopics(oneLine(f.get("focus")).slice(0, 200)) }); }
  catch (e) { console.error("Topic ideas failed.", e.message); return no(writerProblem(e)); }
}
export async function draftAction(_, f) {
  const user = await requireUser(), topic = oneLine(f.get("topic")).slice(0, 200), notes = manyLines(f.get("notes")).slice(0, 2000);
  if (topic.length < 5) return no("Please write the topic.");
  const blocked = await aiAllowed(user);
  if (blocked) return no(blocked);
  const pick = (v, list) => (list.includes(v) ? v : list[0]);
  let d;
  try { d = await writeDraft({ topic, notes, language: pick(f.get("language"), ["English", "Hindi", "Hinglish"]), length: pick(f.get("length"), ["800", "500", "1200"]) }); }
  catch (e) { console.error("Blog draft failed.", e.message); return no(writerProblem(e)); }
  const cut = (k, v) => oneLine(v).slice(0, postLimits[k]), title = cut("title", d.title);
  let slug = slugify(d.slug) || slugify(title) || "article";
  for (let i = 2; await first("SELECT 1 x FROM posts WHERE slug = ?", [slug]); i++) slug = `${slug.replace(/-\d+$/, "").slice(0, 70)}-${i}`;
  const extra = [
    "## Check before publishing", ...d.check_before_publishing.map((x) => `- ${x}`), "", "## Other titles", ...d.other_titles.map((x) => `- ${x}`), "", "## Keywords", d.keywords.join(", "), "",
    "## Social posts", ...Object.entries(d.social).flatMap(([k, v]) => [`### ${k[0].toUpperCase()}${k.slice(1)}`, v, ""]),
  ].join("\n");
  const body = `${manyLines(d.body)}${d.faqs.length ? `\n\n## FAQs\n${d.faqs.map((q) => `### ${oneLine(q.question)}\n${oneLine(q.answer)}`).join("\n\n")}` : ""}`.slice(0, postLimits.body);
  const [draft] = await query("INSERT INTO posts (slug,title,excerpt,body,category,seo_title,seo_desc,status,ai,notes,updated) VALUES (?,?,?,?,?,?,?,'draft',1,?,?) RETURNING id", [slug, title, cut("excerpt", d.excerpt), body, cut("category", d.category), cut("seo_title", d.seo_title), cut("seo_desc", d.seo_desc), extra.slice(0, 20_000), now()]);
  await audit(user.email, "AI draft created", title);
  redirect(`/admin/posts/${draft.id}`);
}

// FAQs and knowledge base
/** Gives the questions the positions 1, 2, 3… in the order of `ids`. */
async function orderFaqs(ids) {
  const at = new Map((await query("SELECT id,pos FROM faqs")).map((x) => [x.id, x.pos]));
  for (const [i, id] of ids.entries()) if (at.get(id) !== i + 1) await query("UPDATE faqs SET pos=? WHERE id=?", [i + 1, id]);
}
const faqOrder = async () => (await query("SELECT id FROM faqs ORDER BY pos, id")).map((x) => x.id);
export async function saveFaqAction(_, f) {
  const user = await requireUser(), id = idOf(f.get("id")), q = oneLine(f.get("q")), a = manyLines(f.get("a")), pos = Math.min(999, idOf(f.get("pos")) || 999), live = f.get("live") === "on" ? 1 : 0;
  if (q.length < 5 || q.length > 200 || a.length < 5 || a.length > 2000) return no("Please write a question (up to 200 characters) and an answer (up to 2000 characters).");
  let saved = id;
  if (id) await query("UPDATE faqs SET q=?, a=?, live=? WHERE id=?", [q, a, live, id]);
  else saved = (await first("INSERT INTO faqs (q,a,pos,live) VALUES (?,?,?,?) RETURNING id", [q, a, pos, live])).id;
  const all = await faqOrder(), order = all.filter((x) => x !== saved);
  if (order.length === all.length) return no("This question does not exist any more. Please reload the page.");
  order.splice(pos - 1, 0, saved); // the others move down
  await orderFaqs(order);
  await audit(user.email, "FAQ saved", q);
  refreshSite();
  return ok("Saved.");
}
export async function toggleFaqAction(_, f) {
  const user = await requireUser(), id = idOf(f.get("id")), live = f.get("live") === "1" ? 1 : 0;
  await query("UPDATE faqs SET live=? WHERE id=?", [live, id]);
  await audit(user.email, live ? "FAQ shown" : "FAQ hidden", `#${id}`);
  refreshSite();
  return ok("Saved.");
}
export async function moveFaqAction(_, f) {
  const user = await requireUser(), id = idOf(f.get("id")), up = f.get("way") === "up", order = await faqOrder(), from = order.indexOf(id), to = from + (up ? -1 : 1);
  if (from < 0 || to < 0 || to >= order.length) return no("This question cannot move further.");
  [order[from], order[to]] = [order[to], order[from]];
  await orderFaqs(order);
  await audit(user.email, "FAQ moved", `#${id} ${up ? "up" : "down"}`);
  refreshSite();
  return ok("Moved.");
}
export async function deleteFaqAction(_, f) {
  const user = await requireUser(), id = idOf(f.get("id"));
  await query("DELETE FROM faqs WHERE id = ?", [id]);
  await audit(user.email, "FAQ deleted", `#${id}`);
  refreshSite();
  return ok("Deleted.");
}
const fullText = "The approved knowledge is limited to 40,000 characters in total. Please shorten or switch off another entry.";
const knowledgeFull = async (id, body) => Number((await first("SELECT COALESCE(SUM(LENGTH(body)),0) AS n FROM knowledge WHERE live = 1 AND id <> ?", [id])).n) + body.length > 40_000;
export async function saveKnowledgeAction(_, f) {
  const user = await requireUser("owner"), id = idOf(f.get("id")), title = oneLine(f.get("title")), body = manyLines(f.get("body")), live = f.get("live") === "on" ? 1 : 0;
  if (title.length < 3 || title.length > 120 || body.length < 10 || body.length > 6000) return no("Please write a title (up to 120 characters) and a text of 10 to 6000 characters.");
  if (live && (await knowledgeFull(id, body))) return no(fullText);
  if (id) await query("UPDATE knowledge SET title=?, body=?, live=?, updated=? WHERE id=?", [title, body, live, now(), id]);
  else await query("INSERT INTO knowledge (title,body,live,updated) VALUES (?,?,?,?)", [title, body, live, now()]);
  await audit(user.email, "knowledge saved", title);
  revalidatePath("/admin/knowledge");
  return ok("Saved. The assistant uses it from the next message.");
}
export async function toggleKnowledgeAction(_, f) {
  const user = await requireUser("owner"), id = idOf(f.get("id")), live = f.get("live") === "1" ? 1 : 0, entry = await first("SELECT body FROM knowledge WHERE id = ?", [id]);
  if (!entry) return no("This entry does not exist any more. Please reload the page.");
  if (live && (await knowledgeFull(id, entry.body))) return no(fullText);
  await query("UPDATE knowledge SET live=?, updated=? WHERE id=?", [live, now(), id]);
  await audit(user.email, live ? "knowledge switched on" : "knowledge switched off", `#${id}`);
  revalidatePath("/admin/knowledge");
  return ok("Saved.");
}
export async function deleteKnowledgeAction(_, f) {
  const user = await requireUser("owner"), id = idOf(f.get("id"));
  await query("DELETE FROM knowledge WHERE id = ?", [id]);
  await audit(user.email, "knowledge deleted", `#${id}`);
  revalidatePath("/admin/knowledge");
  return ok("Deleted.");
}

// Website pages
/** The page, when this person may change it. */
const pageFor = async (user, slug) => { const page = typeof slug === "string" ? await getPage(slug) : null; return page && (!page.owner || user.role === "owner") ? page : null; };
/** Stores a section. Pictures that are no longer used are deleted. */
const putPage = (page, part, values) => query("INSERT INTO pages (page,part,value,updated) VALUES (?,?,?,?) ON CONFLICT (page,part) DO UPDATE SET value = excluded.value, updated = excluded.updated", [page.slug, part.id, JSON.stringify(values), now()]);
async function storeSection(page, part, values, before) {
  await putPage(page, part, values);
  const keep = picturesOf(part, values);
  await dropPictures(picturesOf(part, before).filter((p) => !keep.includes(p)).map(mediaId).filter(Boolean));
}
/** `sections` is { sectionId: values }. Either all of them are saved or none. */
export async function savePageAction(slug, sections) {
  const user = await requireUser(), page = await pageFor(user, slug), ids = sections && typeof sections === "object" ? Object.keys(sections) : [];
  if (!page || !ids.length || JSON.stringify(sections).length > 200_000) return no("Please reload the page.");
  const ready = [], options = { known: new Set(websitePictures), icons: new Set(icons) };
  for (const id of ids) {
    const part = page.sections.find((x) => x.id === id);
    if (!part) return no("Please reload the page.");
    const { values, error } = checkSection(part, sections[id], options);
    if (error) return no(`${part.title}: ${error}`, { section: id });
    for (const p of picturesOf(part, values).map(mediaId).filter(Boolean)) if (!(await first("SELECT 1 AS x FROM media WHERE id = ? AND public = 1", [p]))) return no(`${part.title}: a picture is missing. Please choose it again.`, { section: id });
    ready.push([part, values]);
  }
  const before = await getRaw(page.slug);
  for (const [part, values] of ready) await storeSection(page, part, values, before[part.id]);
  await audit(user.email, "page changed", `${page.name}: ${ready.map(([p]) => p.title).join(", ")}`.slice(0, 300));
  refreshSite();
  return ok("Saved. The website is updated.", { values: Object.fromEntries(ready.map(([p, v]) => [p.id, v])) });
}
export async function resetPageAction(slug, id) {
  const user = await requireUser(), page = await pageFor(user, slug), part = page?.sections.find((x) => x.id === id);
  if (!part) return no("Please reload the page.");
  const values = originals(part, await getSettings());
  await storeSection(page, part, values, (await getRaw(page.slug))[part.id]);
  await audit(user.email, "page reset", `${page.name}: ${part.title}`);
  refreshSite();
  return ok("The original is back on the website.", { values: { [part.id]: values } });
}

// Services
/** The list is one row of the pages table. The texts of every service are rows of their own. */
const putServices = (list) => putPage({ slug: "services" }, { id: "list" }, list);
const taken = new Set(["admin", "api", "images", "icon", "sitemap", "robots", "index", "undefined", "null"]);
export async function addServiceAction(_, f) {
  const user = await requireUser(), title = oneLine(f.get("title")), short = oneLine(f.get("short")), intro = manyLines(f.get("intro")), icon = String(f.get("icon")), slug = slugify(title), list = await serviceList();
  if (title.length < 3 || title.length > 60) return no("Please write a name of 3 to 60 characters.");
  if (slug.length < 3) return no("Please write the name in English letters, because it becomes the web address. You can change the name later.");
  if (short.length < 5 || short.length > 100) return no("Please write a short text of 5 to 100 characters.");
  if (intro.length > 1200) return no("The introduction is too long. The limit is 1200 characters.");
  if (!icons.includes(icon)) return no("Please choose an icon.");
  if (taken.has(slug) || findPage(slug) || list.some((x) => x.slug === slug)) return no("The website already has a page with this name. Please choose another one.");
  if (list.filter((x) => x.own).length >= 30) return no("You can add up to 30 services. Please delete one first.");
  const item = { slug, own: true, live: false, title, short, intro, icon }, page = ownService(item), settings = await getSettings();
  for (const part of page.sections) await putPage(page, part, originals(part, settings));
  await putServices([...list, item]);
  await audit(user.email, "service added", title);
  refreshSite();
  return ok("Added.", { go: `/admin/pages/${slug}` });
}
export async function toggleServiceAction(_, f) {
  const user = await requireUser(), id = String(f.get("id")), live = f.get("live") === "1", list = await serviceList();
  if (!list.some((x) => x.slug === id)) return no("This service was not found. Please reload the page.");
  const next = list.map((x) => (x.slug === id ? { ...x, live } : x));
  if (!next.some((x) => x.live)) return no("At least one service must stay on the website.");
  await putServices(next);
  await audit(user.email, live ? "service shown" : "service hidden", id);
  refreshSite();
  return ok("Saved.");
}
export async function moveServiceAction(_, f) {
  const user = await requireUser(), id = String(f.get("id")), up = f.get("way") === "up", list = [...(await serviceList())], from = list.findIndex((x) => x.slug === id), to = from + (up ? -1 : 1);
  if (from < 0 || to < 0 || to >= list.length) return no("This service cannot move further.");
  [list[from], list[to]] = [list[to], list[from]];
  await putServices(list);
  await audit(user.email, "service moved", `${id} ${up ? "up" : "down"}`);
  refreshSite();
  return ok("Moved.");
}
/** Only added services can be deleted. The others belong to the website and can be hidden. */
export async function deleteServiceAction(_, f) {
  const user = await requireUser(), id = String(f.get("id")), list = await serviceList(), item = list.find((x) => x.slug === id);
  if (!item?.own) return no("This service can only be hidden.");
  const rest = list.filter((x) => x !== item);
  if (!rest.some((x) => x.live)) return no("At least one service must stay on the website.");
  const values = await getRaw(id), used = ownService(item).sections.flatMap((part) => picturesOf(part, values[part.id])).map(mediaId).filter(Boolean);
  await putServices(rest);
  await query("DELETE FROM pages WHERE page = ?", [id]);
  await dropPictures(used);
  await audit(user.email, "service deleted", item.title);
  refreshSite();
  return ok("Deleted.");
}

// Settings
async function saveSettings(user, fields, f, name) {
  const values = [];
  for (const [key, label, type] of fields) {
    const { value, error } = checkSetting(key, type, f.get(key));
    if (error) return no(`${label}: ${error}`);
    values.push([key, value]);
    if (value === replaced[key]) values.push([`keep-${key}`, "1"]);
  }
  const before = await getSettings();
  for (const [k, v] of values) await query("INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", [k, v]);
  // Legal texts that nobody has edited follow the settings, for example when a grievance contact is added.
  const after = readSettings(await query("SELECT key,value FROM settings"));
  for (const page of sitePages) for (const part of page.sections.filter((p) => p.fields.some((f) => typeof f.def === "function"))) {
    const next = originals(part, after);
    if (JSON.stringify(next) !== JSON.stringify(originals(part, before)) && JSON.stringify((await getRaw(page.slug))[part.id]) === JSON.stringify(originals(part, before))) await putPage(page, part, next);
  }
  await audit(user.email, "settings changed", name);
  refreshSite();
  return ok("Saved. The website is updated.");
}
export async function settingsAction(_, f) {
  const user = await requireUser("owner"), group = settingGroups.find(([n]) => n === f.get("group"));
  return group ? saveSettings(user, group[1], f, group[0]) : no("Please reload the page.");
}
export async function aiSettingsAction(_, f) {
  return saveSettings(await requireUser("owner"), aiSettings, f, "AI assistant");
}
