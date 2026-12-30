// Rules for appointments, shared by the booking form, the server and the admin panel. All times are Indian time.
import { checkEnquiry, oneLine } from "./enquiry.js";

export const topics = { "mutual-fund": "Mutual Fund Consultation", sip: "SIP Planning", wealth: "Wealth Management", retirement: "Retirement Planning", insurance: "Insurance Consultation", corporate: "Corporate Financial Consultation", general: "General Financial Planning" };
export const bookingMarks = { requested: "Waiting", confirmed: "Confirmed", done: "Done", declined: "Declined", cancelled: "Cancelled" };
export const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
/** `days` are weekdays (0 = Sunday), `notice` hours before a time can still be booked, `ahead` days that are open, `off` closed dates. */
export const bookingDefaults = { on: true, days: [1, 2, 3, 4, 5, 6], start: "10:00", end: "19:00", minutes: 30, notice: 3, ahead: 30, off: [] };

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/, DAY = /^\d{4}-\d\d-\d\d$/;
export const isDay = (v) => typeof v === "string" && DAY.test(v) && new Date(`${v}T00:00:00Z`).toJSON()?.slice(0, 10) === v;
const mins = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
export const startsAt = (day, slot) => Date.parse(`${day}T${slot}:00+05:30`);
export const indiaDay = (ms) => new Date(ms + 5.5 * 3_600_000).toISOString().slice(0, 10);
export const dayText = (day) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
export const slotText = (slot) => { const h = Number(slot.slice(0, 2)); return `${h % 12 || 12}:${slot.slice(3)} ${h < 12 ? "am" : "pm"}`; };

/** Checks the settings from the admin panel or the database. Returns { value } or { error }. */
export function checkBookingSettings(raw) {
  const s = { ...bookingDefaults, ...(raw && typeof raw === "object" ? raw : {}) }, num = (k, list) => list.includes(Number(s[k]));
  const days = Array.isArray(s.days) ? [...new Set(s.days.map(Number))].filter((d) => Number.isInteger(d) && d >= 0 && d <= 6).sort() : [], off = Array.isArray(s.off) ? [...new Set(s.off)] : [];
  if (s.on && !days.length) return { error: "Please choose at least one weekday." };
  if (!TIME.test(s.start) || !TIME.test(s.end) || !num("minutes", [15, 20, 30, 45, 60])) return { error: "Please check the times." };
  if (mins(s.end) - mins(s.start) < Number(s.minutes)) return { error: "The closing time must be later than the opening time." };
  if (!(Number(s.notice) >= 0 && Number(s.notice) <= 168) || !(Number(s.ahead) >= 1 && Number(s.ahead) <= 90)) return { error: "Please check the hours of notice (0 to 168) and the days ahead (1 to 90)." };
  if (off.length > 100 || !off.every(isDay)) return { error: "Write each closed date like 2027-01-26, one in each line." };
  return { value: { on: s.on === true, days, start: s.start, end: s.end, minutes: Number(s.minutes), notice: Math.round(s.notice), ahead: Math.round(s.ahead), off: off.sort() } };
}
/** All times of one day that can be booked by the rules. `taken` holds "day slot" texts. */
export function slotsOn(s, day, taken = new Set(), now = Date.now()) {
  if (!s.on || !isDay(day) || !s.days.includes(new Date(`${day}T00:00:00Z`).getUTCDay()) || s.off.includes(day) || day > indiaDay(now + s.ahead * 86_400_000)) return [];
  const out = [];
  for (let m = mins(s.start); m + s.minutes <= mins(s.end); m += s.minutes) { const slot = `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; if (startsAt(day, slot) >= now + s.notice * 3_600_000 && !taken.has(`${day} ${slot}`)) out.push(slot); }
  return out;
}
/** The days with free times: [[day, slots]]. */
export const freeDays = (s, taken, now = Date.now()) => Array.from({ length: s.ahead + 1 }, (_, i) => indiaDay(now + i * 86_400_000)).map((d) => [d, slotsOn(s, d, taken, now)]).filter(([, x]) => x.length);

/** Returns { data, errors }. Whether the time is still free is checked on the server. */
export function checkBooking(input) {
  const src = input && typeof input === "object" ? input : {}, { data: person, errors } = checkEnquiry({ ...src, kind: "general", service: "Other Enquiries" });
  const { kind, service, ...rest } = person, data = { ...rest, topic: Object.hasOwn(topics, oneLine(src.topic)) ? src.topic : "", day: oneLine(src.day), slot: oneLine(src.slot) }; // eslint-disable-line no-unused-vars
  if (!data.topic) errors.topic = "Please choose a consultation type.";
  if (!isDay(data.day)) errors.day = "Please choose a date.";
  if (!TIME.test(data.slot)) errors.slot = "Please choose a time.";
  return { data, errors };
}
