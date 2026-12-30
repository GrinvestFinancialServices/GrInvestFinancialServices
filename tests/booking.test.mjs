import { test } from "node:test";
import assert from "node:assert/strict";
import { bookingDefaults, checkBooking, checkBookingSettings, freeDays, slotsOn } from "../src/lib/booking.js";

const now = Date.parse("2026-12-30T12:00:00+05:30"); // a Wednesday
const s = { ...bookingDefaults };

test("offers half hours inside the opening times", () => {
  const slots = slotsOn(s, "2026-12-31", new Set(), now);
  assert.equal(slots[0], "10:00"); assert.equal(slots.at(-1), "18:30"); assert.equal(slots.length, 18);
});
test("keeps the hours of notice, closed days and booked times free", () => {
  assert.equal(slotsOn(s, "2026-12-30", new Set(), now)[0], "15:00");
  assert.deepEqual(slotsOn(s, "2027-01-03", new Set(), now), []); // Sunday
  assert.deepEqual(slotsOn({ ...s, off: ["2026-12-31"] }, "2026-12-31", new Set(), now), []);
  assert.ok(!slotsOn(s, "2026-12-31", new Set(["2026-12-31 10:00"]), now).includes("10:00"));
  assert.deepEqual(slotsOn(s, "2026-12-29", new Set(), now), []);
  assert.deepEqual(slotsOn(s, "2027-02-15", new Set(), now), []); // further than 30 days
  assert.deepEqual(freeDays({ ...s, on: false }, new Set(), now), []);
});
test("uses Indian dates shortly after midnight", () => {
  assert.equal(freeDays(s, new Set(), Date.parse("2026-12-31T00:30:00+05:30"))[0][0], "2026-12-31");
});
test("refuses wrong settings and wrong bookings", () => {
  assert.ok(checkBookingSettings({ ...s, days: [] }).error);
  assert.ok(checkBookingSettings({ ...s, end: "09:00" }).error);
  assert.ok(checkBookingSettings({ ...s, off: ["2026-02-30"] }).error);
  assert.deepEqual(checkBookingSettings(s).value, s);
  const { errors } = checkBooking({ name: "A", mobile: "1", topic: "constructor", day: "2026-02-30", slot: "25:00" });
  for (const k of ["name", "mobile", "topic", "day", "slot"]) assert.ok(errors[k], k);
});
