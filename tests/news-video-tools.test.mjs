import { test } from "node:test";
import assert from "node:assert/strict";
import { checkLetter, checkSubscribe, fromIndia, nextTime, toIndia } from "../src/lib/newsletter.js";
import { checkVideo, readFeed, tidyTitle, videoId } from "../src/lib/videos.js";
import { allocation, goalStudio, levels, questions, riskProfile } from "../src/lib/tools.js";

test("video links: every usual form gives the ID, everything else is refused", () => {
  for (const l of ["GuIUCjZ1RoM", "https://www.youtube.com/watch?v=GuIUCjZ1RoM&t=5", "https://youtu.be/GuIUCjZ1RoM?si=x", "youtube.com/shorts/GuIUCjZ1RoM", "https://m.youtube.com/live/GuIUCjZ1RoM", "https://www.youtube-nocookie.com/embed/GuIUCjZ1RoM"]) assert.equal(videoId(l), "GuIUCjZ1RoM", l);
  for (const l of ["", "abc", "https://evil.com/watch?v=GuIUCjZ1RoM", "https://youtube.com.evil.com/shorts/GuIUCjZ1RoM", "javascript:alert(1)", "https://www.youtube.com/watch?v=<script>"]) assert.equal(videoId(l), "", l);
  assert.ok(checkVideo({ link: "GuIUCjZ1RoM", category: "nope" }).error);
});
test("channel feed: titles without hashtags and with real signs", () => {
  const [v] = readFeed("<feed><entry><yt:videoId>GuIUCjZ1RoM</yt:videoId><title>SIP &amp; Mutual Funds &#39;26 #shorts #sip</title><published>2026-04-30T14:19:44+00:00</published></entry></feed>");
  assert.deepEqual([v.yt, v.title], ["GuIUCjZ1RoM", "SIP & Mutual Funds '26"]);
  assert.equal(tidyTitle("#shorts"), "#shorts");
  assert.deepEqual(readFeed("not xml"), []);
});
test("subscription needs an email, a topic and consent", () => {
  assert.deepEqual(Object.keys(checkSubscribe({ email: "x", topics: ["zzz"] }).errors), ["email", "topics", "consent"]);
  const { data, errors } = checkSubscribe({ email: " A@Example.COM ", topics: ["funds", "x"], consent: true });
  assert.deepEqual([errors, data], [{}, { email: "a@example.com", topics: ["funds"] }]);
});
test("newsletter times are Indian times, and months keep their day", () => {
  assert.equal(fromIndia("2027-01-31T10:00"), "2027-01-31T04:30:00.000Z");
  assert.equal(toIndia("2027-01-31T04:30:00.000Z"), "2027-01-31T10:00");
  assert.equal(fromIndia("2027-02-30T10:00"), "");
  const at = fromIndia("2027-01-31T10:00"), now = Date.parse(at);
  assert.equal(toIndia(nextTime(at, "monthly:31", now)), "2027-02-28T10:00");
  assert.equal(toIndia(nextTime(fromIndia("2027-02-28T10:00"), "monthly:31", Date.parse("2027-03-01"))), "2027-03-31T10:00");
  assert.equal(toIndia(nextTime(at, "weekly", now)), "2027-02-07T10:00");
  assert.equal(toIndia(nextTime(at, "days:10", now + 25 * 86_400_000)), "2027-03-02T10:00"); // missed issues are not sent later
});
test("newsletter plans: past dates and repeating without a date are refused", () => {
  const l = { subject: "Hello", topics: ["news"], body: "x" }, now = Date.parse("2027-01-01");
  assert.ok(checkLetter({ ...l, plan: "later", send_at: "2026-12-01T10:00" }, now).error);
  assert.ok(checkLetter({ ...l, plan: "now", every: "weekly" }, now).error);
  assert.ok(checkLetter({ ...l, plan: "later", send_at: "2027-02-01T10:00", every: "days", days: "1" }, now).error);
  const ok = checkLetter({ ...l, plan: "later", send_at: "2027-02-05T10:00", every: "monthly" }, now);
  assert.deepEqual([ok.data.every, ok.data.news, ok.plan], ["monthly:5", 1, "later"]);
});
test("risk profile: money that is needed soon always gives the lowest level", () => {
  const all = (n) => Object.fromEntries(questions.map(([k]) => [k, n]));
  assert.equal(riskProfile({}).field, questions[0][0]);
  assert.equal(riskProfile(all(0)).result.level.key, "conservative");
  assert.equal(riskProfile(all(3)).result.level.key, "aggressive");
  assert.equal(riskProfile({ ...all(3), time: 0 }).result.at, 0);
  assert.equal(riskProfile({ ...all(3), time: 1 }).result.at, 2);
  for (const l of levels) assert.equal(l.mix.reduce((a, b) => a + b), 100);
});
test("asset allocation: shares add up, and moves cancel out", () => {
  const { result: r } = allocation({ equity: "600000", debt: "200000", gold: "100000", cash: "100000", property: "1000000" }, 2);
  assert.equal(r.total, 2_000_000);
  assert.ok(Math.abs(r.rows.reduce((n, x) => n + x.share, 0) - 100) < 1e-9 && Math.abs(r.compare.reduce((n, x) => n + x.move, 0)) < 1e-6);
  assert.equal(r.compare[0].now, 60); assert.equal(r.fall[1].loss, 120_000);
  assert.ok(allocation({}).error && allocation({ equity: "-5" }).error && allocation({ equity: "abc" }).error);
});
test("goal studio: the monthly amount really reaches the goal, and the order decides who is covered", () => {
  const v = { spare: "5000", inflation: "6", rate: "12", raise: "10" }, g = (name, cost, years, saved = "") => ({ name, cost, years, saved });
  const { result: r } = goalStudio(v, [g("Travel", "300000", "5"), g("Retirement", "5000000", "20", "100000")]);
  const [a, b] = r.goals;
  let sum = 0, up = 0;
  for (let m = 0; m < 60; m++) { sum = (sum + a.need) * 1.01; up = (up + a.first * 1.1 ** Math.floor(m / 12)) * 1.01; }
  assert.ok(Math.abs(sum - 300000 * 1.06 ** 5) < 1, "level SIP"); assert.ok(Math.abs(up - a.future) < 1, "SIP that grows");
  assert.equal(Math.round(a.covered), 100); assert.ok(b.covered < 100);
  assert.ok(goalStudio(v, []).error && goalStudio(v, [g("Travel", "", "5")]).error && goalStudio(v, [g("Travel", "5000", "1.5")]).error);
});
