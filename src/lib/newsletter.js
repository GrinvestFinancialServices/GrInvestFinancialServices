import { manyLines, oneLine } from "./enquiry.js";

// Newsletter rules, shared by the forms, the server and the admin panel.
export const newsTopics = { market: "Market Insights", funds: "Mutual Fund & SIP Education", insurance: "Insurance Awareness", knowledge: "Investment & Financial Knowledge", articles: "New Articles", news: "GRINVEST Announcements" };
export const topicKeys = Object.keys(newsTopics);
export const letterLimits = { subject: 120, intro: 200, body: 60_000 };
export const letterMarks = { draft: "Draft", scheduled: "Scheduled", sending: "Being sent", sent: "Sent", stopped: "Stopped" };
export const rhythms = { "": "Once", weekly: "Every week", monthly: "Every month", days: "Every few days" };

export const cleanEmail = (v) => oneLine(v).toLowerCase();
export const isEmail = (v) => v.length <= 120 && /^[^\s@<>",;:]+@[^\s@<>",;:]+\.[a-z]{2,}$/.test(v);
export const pickTopics = (list) => topicKeys.filter((k) => Array.isArray(list) && list.includes(k));

export function checkSubscribe(src) {
  const data = { email: cleanEmail(src?.email), topics: pickTopics(src?.topics) }, errors = {};
  if (!isEmail(data.email)) errors.email = "Please enter a valid email address.";
  if (!data.topics.length) errors.topics = "Please choose at least one topic.";
  if (src?.consent !== true) errors.consent = "Please tick this box so we can send you emails.";
  return { data, errors };
}

const IST = 5.5 * 3_600_000;
/** "2026-12-31T10:30" on an Indian clock becomes an ISO time, or "" when it is not a real time. */
export function fromIndia(v) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v || "")) return "";
  const t = Date.parse(`${v}:00Z`);
  return Number.isNaN(t) || new Date(t).toISOString().slice(0, 16) !== v ? "" : new Date(t - IST).toISOString();
}
export const toIndia = (iso) => (iso ? new Date(Date.parse(iso) + IST).toISOString().slice(0, 16) : "");

/** The next time after `now`. Months keep the day; in a shorter month it is the last day. `every` is "weekly", "monthly:31" (the day) or "days:10". */
export function nextTime(iso, every, now = Date.now()) {
  const [kind, n] = every.split(":"), start = new Date(Date.parse(iso) + IST);
  for (let i = 1; i < 5000; i++) {
    let t;
    if (kind === "monthly") {
      const y = start.getUTCFullYear(), m = start.getUTCMonth() + i, last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
      t = Date.UTC(y, m, Math.min(Number(n) || start.getUTCDate(), last), start.getUTCHours(), start.getUTCMinutes()) - IST;
    } else t = start.getTime() - IST + i * (kind === "weekly" ? 7 : Number(n)) * 86_400_000;
    if (t > now) return new Date(t).toISOString();
  }
  return "";
}

/** A newsletter from the editor. `plan` is "draft", "now" or "later". */
export function checkLetter(src, now = Date.now()) {
  const kind = Object.hasOwn(rhythms, src.every || "") ? src.every || "" : "", days = Number(src.days), plan = ["now", "later"].includes(src.plan) ? src.plan : "draft";
  const data = { subject: oneLine(src.subject), intro: oneLine(src.intro), body: manyLines(src.body), topics: pickTopics(src.topics), news: src.news === "on" || kind ? 1 : 0, send_at: fromIndia(src.send_at), every: "" };
  for (const [k, l] of [["subject", "subject"], ["intro", "preview line"], ["body", "newsletter"]]) if (data[k].length > letterLimits[k]) return { error: `The ${l} is too long. The limit is ${letterLimits[k]} characters.` };
  if (data.subject.length < 3) return { error: "Please write a subject of at least 3 characters." };
  if (!data.topics.length) return { error: "Please choose at least one topic. It decides who gets the newsletter." };
  if (kind === "days" && (!Number.isInteger(days) || days < 2 || days > 365)) return { error: "Please enter a number of days from 2 to 365." };
  if (kind) data.every = kind === "days" ? `days:${days}` : kind === "monthly" ? `monthly:${Number(toIndia(data.send_at).slice(8, 10)) || 1}` : kind;
  if (plan === "later" && (!data.send_at || Date.parse(data.send_at) < now - 60_000)) return { error: "Please choose a date and time in the future." };
  if (plan === "now" && kind) return { error: "A repeating newsletter needs a first date and time. Please use Schedule." };
  return { data, plan };
}
export const rhythmText = (every) => { const [k, n] = every.split(":"); return k === "days" ? `Every ${n} days` : rhythms[k] || "Once"; };
