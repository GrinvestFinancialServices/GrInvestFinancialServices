import "server-only";
import { bookingDefaults, bookingMarks, checkBookingSettings, dayText, freeDays, indiaDay, slotsOn, slotText, topics } from "@/lib/booking";
import { configured, label, open, seal } from "./crypto";
import { audit, first, query, tooMany } from "./db";
import { mailReady, newRef, sendMail, toCrm } from "./outbox";
import { getSettings } from "./settings";

export async function getBooking() {
  const row = await first("SELECT value FROM settings WHERE key = 'booking'");
  try { return (row && checkBookingSettings(JSON.parse(row.value)).value) || bookingDefaults; } catch { return bookingDefaults; }
}
export async function saveBooking(value, who) {
  await query("INSERT INTO settings (key,value) VALUES ('booking',?) ON CONFLICT (key) DO UPDATE SET value = excluded.value", [JSON.stringify(value)]);
  await audit(who, "booking times changed");
}
async function takenFrom(day) {
  return new Set((await query("SELECT day,slot FROM appointments WHERE day >= ? AND status IN ('requested','confirmed')", [day])).map((r) => `${r.day} ${r.slot}`));
}
export async function openTimes() {
  const s = await getBooking();
  return { on: s.on, minutes: s.minutes, days: s.on ? freeDays(s, await takenFrom(indiaDay(Date.now()))) : [] };
}

const report = (jobs) => jobs.forEach((j) => j.status === "rejected" && console.error("Appointment: a message failed.", j.reason?.code || j.reason?.message || "unknown error"));

/** Books a time. Returns { ref } or { problem: "taken" | "closed" }. The database refuses a second booking of the same time. */
export async function book({ day, slot, topic, ...person }) {
  if (!configured()) throw new Error("APP_SECRET is missing");
  const s = await getBooking();
  if (!slotsOn(s, day).includes(slot)) return { problem: "closed" };
  const ref = newRef("APT"), at = new Date().toISOString();
  const [row] = await query("INSERT INTO appointments (ref,at,day,slot,topic,data) VALUES (?,?,?,?,?,?) ON CONFLICT DO NOTHING RETURNING id", [ref, at, day, slot, topic, seal(JSON.stringify(person), "appointment")]);
  if (!row) return { problem: "taken" };
  const { email } = await getSettings();
  report(await Promise.allSettled([
    sendMail({
      to: process.env.CONTACT_TO || email, ...(person.email && { replyTo: { name: person.name, address: person.email } }), subject: `New appointment request: ${topics[topic]} - ${dayText(day)}, ${slotText(slot)}`,
      text: [`Reference: ${ref}`, `Consultation: ${topics[topic]}`, `Date and time: ${dayText(day)}, ${slotText(slot)}`, `Name: ${person.name}`, `Mobile: ${person.mobile}`, `Email: ${person.email || "Not given"}`, "", "Message:", person.message || "No message", "", "Please confirm, move or decline it in the admin panel under Appointments."].join("\n"),
    }),
    toCrm("appointment.requested", { reference: ref, received_at: at, day, time: slot, topic: topics[topic], ...person }),
    received({ ref, day, slot, topic, data: person }),
  ]));
  return { ref };
}

const unlock = (r) => { try { return { ...r, data: JSON.parse(open(r.data, "appointment")) }; } catch { return { ...r, data: null }; } };
const filters = { upcoming: "status IN ('requested','confirmed') AND day >= ?", past: "NOT (status IN ('requested','confirmed') AND day >= ?)" };
export const listAppointments = async (show) => (await query(`SELECT * FROM appointments WHERE ${filters[show] || filters.upcoming} ORDER BY day ${show === "past" ? "DESC" : ""}, slot LIMIT 200`, [indiaDay(Date.now())])).map(unlock);
export const appointmentCounts = () => first("SELECT COUNT(*) total, COUNT(CASE WHEN status='requested' AND day >= ? THEN 1 END) waiting, COUNT(CASE WHEN status='confirmed' AND day >= ? THEN 1 END) confirmed, COUNT(CASE WHEN status IN ('requested','confirmed') AND day = ? THEN 1 END) today, COUNT(CASE WHEN status IN ('requested','confirmed') AND day >= ? THEN 1 END) upcoming FROM appointments", Array(4).fill(indiaDay(Date.now())));

const news = {
  received: ["We have received your consultation request", "Thank you for choosing GRINVEST. We have received your request and keep this time for you. It is not confirmed yet: our team will confirm it by phone, WhatsApp or email."],
  confirmed: ["Your consultation with GRINVEST is confirmed", "Your consultation is confirmed."], moved: ["New time for your consultation with GRINVEST", "Your consultation has a new time and is confirmed."],
  declined: ["Your consultation request with GRINVEST", "Unfortunately we cannot offer this time. Please choose another one on our website or call us."],
  reminder: ["Reminder: your consultation with GRINVEST", "This is a reminder of your confirmed consultation. If you cannot make it, please call or write to us."], cancelled: ["Your consultation with GRINVEST is cancelled", "Your consultation is cancelled. You can choose another time on our website."],
};
/** Tells the visitor by email, when they gave an address and an email service is set up. */
async function tell(r, key) {
  const { email, phone } = await getSettings(), to = r.data?.email;
  if (!to || !news[key]) return false;
  try {
    return await sendMail({ to, replyTo: { name: "GRINVEST Financial Services LLP", address: email }, subject: news[key][0], text: ["Hello,", "", news[key][1], "", `Reference: ${r.ref}`, `Consultation: ${topics[r.topic]}`, `Date and time: ${dayText(r.day)}, ${slotText(r.slot)} (Indian time)`, "", "GRINVEST Financial Services LLP", `${phone} | ${email}`, "www.grinvest.co.in"].join("\n") });
  } catch (e) { report([{ status: "rejected", reason: e }]); return false; }
}

/** Confirms the request to the visitor. Together with the enquiry form, an address gets at most three such emails a day, so the form cannot be used to flood other people. */
async function received(r) {
  const to = r.data.email;
  if (to && mailReady() && !(await tooMany(`confirm:${label(to.toLowerCase())}`, 3, 86_400_000))) await tell(r, "received");
}

/** Changes the status or, with a day and slot, moves the appointment. Returns { problem } or { mailed }. */
export async function changeAppointment(id, { status, day, slot }, who) {
  const row = await first("SELECT * FROM appointments WHERE id = ?", [id]);
  if (!row) return { problem: "This appointment was not found." };
  const r = unlock(row), moving = Boolean(day), next = moving ? "confirmed" : status;
  if (!Object.hasOwn(bookingMarks, next)) return { problem: "Please choose an action." };
  const at = moving ? { day, slot } : { day: r.day, slot: r.slot };
  // The owner may choose a time outside the normal hours, but never one that is taken.
  if (["requested", "confirmed"].includes(next) && await first("SELECT id FROM appointments WHERE day = ? AND slot = ? AND id <> ? AND status IN ('requested','confirmed')", [at.day, at.slot, id])) return { problem: "Another appointment already has this time." };
  try { await query("UPDATE appointments SET status = ?, day = ?, slot = ?, reminded = CASE WHEN day = ? AND slot = ? THEN reminded ELSE '' END WHERE id = ?", [next, at.day, at.slot, at.day, at.slot, id]); } catch (e) { console.error("Appointment: not changed.", e.code || e.message); return { problem: "Another appointment already has this time." }; }
  await audit(who, moving ? "appointment moved" : `appointment ${next}`, r.ref);
  return { mailed: await tell({ ...r, ...at }, moving ? "moved" : next) };
}
export async function deleteAppointment(id, who) {
  await query("DELETE FROM appointments WHERE id = ?", [id]);
  await audit(who, "appointment deleted", `#${id}`);
}

/** Reminds clients by email about confirmed consultations of the next 24 hours, once for each time. Returns the number of emails. */
export async function remind() {
  const now = Date.now(), start = (r) => Date.parse(`${r.day}T${r.slot}:00+05:30`);
  let sent = 0;
  for (const row of await query("SELECT * FROM appointments WHERE status = 'confirmed' AND reminded = '' AND day >= ? AND day <= ? ORDER BY day, slot LIMIT 50", [indiaDay(now), indiaDay(now + 86_400_000)])) {
    if (start(row) < now || start(row) > now + 86_400_000) continue;
    // Marked first, so that two runs at the same time never send two reminders.
    if (!(await query("UPDATE appointments SET reminded = ? WHERE id = ? AND reminded = ''", [new Date().toISOString(), row.id])).changes) continue;
    if (await tell(unlock(row), "reminder")) sent++;
  }
  return sent;
}
