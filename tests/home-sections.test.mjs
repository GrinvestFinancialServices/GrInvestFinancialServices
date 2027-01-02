import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import sharp from "sharp";
import { checkSection } from "../src/lib/content/check.js";
import { companies, companyRows, logoGrid, stripLogos } from "../src/lib/content/companies.js";
import { readPlace } from "../src/lib/google.js";
import { chooseNews, readListing } from "../src/lib/news.js";
import { checkSetting, defaults, settingGroups } from "../src/lib/settings.js";

test("every company has its own logo, and the joined pictures have a place for each", async () => {
  const files = readdirSync(new URL("../public/images/logos/", import.meta.url)).filter((f) => f.endsWith(".webp")).sort(), list = Object.values(companies).flat();
  assert.deepEqual(list.map(([f]) => `${f}.webp`).sort(), files);
  assert.equal(new Set(list.map(([, name]) => name)).size, list.length);
  assert.deepEqual(Object.values(companies).map((x) => x.length), [48, 15, 16]);
  for (const [key, x] of Object.entries(companies)) { const m = await sharp(readFileSync(new URL(`../public/images/logos/joined/${key}.webp`, import.meta.url))).metadata(); assert.deepEqual([m.width, m.height], [logoGrid.cell[0] * logoGrid.cols, logoGrid.cell[1] * Math.ceil(x.length / logoGrid.cols)]); }
});

const rowsOf = (key) => companyRows(key).map(([logo, name, back, on]) => ({ logo, name, back, on }));
test("logo strips: hidden companies are left out, each logo keeps its own place in any order", () => {
  const rows = rowsOf("funds"), all = stripLogos(rows), turned = stripLogos(rows.toReversed());
  assert.equal(all.length, 48);
  assert.deepEqual(turned.toReversed(), all);
  assert.equal(new Set(all.map((x) => x.at)).size, 48);
  assert.ok(all.every((x) => x.src === "/images/logos/joined/funds.webp"));
  assert.equal(stripLogos(rows.map((r, i) => ({ ...r, on: i > 1 }))).length, 46);
  assert.deepEqual(stripLogos(rows.map((r) => ({ ...r, on: false }))), []);
  const own = `/api/media/${"a".repeat(32)}`;
  assert.deepEqual(stripLogos([{ logo: own, name: "New", back: "Navy", on: true }]), [{ name: "New", dark: true, src: own, size: "contain", at: "center" }]);
  assert.equal(stripLogos([rowsOf("life")[0]])[0].src, "/images/logos/joined/life.webp");
});
test("logo strips: only known or uploaded logos are saved", () => {
  const part = { fields: [{ key: "list", label: "Companies", type: "many", one: "company", least: 1, most: 80, of: [{ key: "logo", label: "Logo", type: "pic" }, { key: "name", label: "Name", type: "line", max: 60 }, { key: "back", label: "Background", type: "pick", options: ["White", "Navy"] }, { key: "on", label: "Company", type: "switch" }] }] };
  const rows = rowsOf("life"), options = { known: new Set(rows.map((r) => r.logo)), icons: new Set() }, save = (more) => checkSection(part, { list: [{ ...rows[0], ...more }] }, options);
  assert.deepEqual(checkSection(part, { list: rows }, options).values.list, rows);
  assert.ok(save({ logo: `/api/media/${"a".repeat(32)}` }).values);
  for (const logo of ["", "https://evil.example/x.png", "/images/logos/../x.webp", "x) url(//evil.example", `/api/media/${"a".repeat(32)})`]) assert.ok(save({ logo }).error, logo);
  assert.ok(save({ name: "" }).error && save({ back: "red" }).error);
});

const row = (date, href, title) => `<tr role="row"><td>${date}</td><td>1/2027</td><td><a href="${href}" target="_blank" title="x" class="points"> ${title}</a></td></tr>`;
test("official updates: only SEBI links with a date, in plain text", () => {
  const html = `<table>${row("Jan 01, 2027", "https://www.sebi.gov.in/a_1.html", "Rules for <b>Mutual Funds</b> &amp; &#8220;SIPs&#8221;")}${row("Jan 01, 2027", "https://evil.example/a", "Other")}${row("Jan 01, 2027", "javascript:alert(1)", "Bad")}${row("no date", "https://www.sebi.gov.in/b", "No date")}</table>`;
  assert.deepEqual(readListing(html, "SEBI circular"), [{ title: "Rules for Mutual Funds & “SIPs”", href: "https://www.sebi.gov.in/a_1.html", at: "2027-01-01", kind: "SEBI circular" }]);
  assert.deepEqual(readListing("<html>Access denied</html>", "x"), []);
  assert.equal(readListing(row("Jan 01, 2027", "https://www.sebi.gov.in/a", "&#99999999; A"), "x").length, 1);
});
test("useful updates come before others, old and double ones are left out", () => {
  const n = (title, at, href = title) => ({ title, at, href }), list = chooseNews([n("Clearing corporations", "2027-01-01"), n("Mutual fund rules", "2026-12-01"), n("Mutual fund rules", "2026-12-01"), n("Investor alert", "2026-12-20"), n("Mutual fund, old", "2026-01-01")], "2027-01-02", 2);
  assert.deepEqual(list.map((x) => x.title), ["Investor alert", "Mutual fund rules"]);
});

test("Google reviews: nothing is invented, hidden or linked elsewhere", () => {
  for (const bad of [null, {}, { rating: 5 }, { rating: 9, userRatingCount: 3 }, { rating: 4, userRatingCount: 0 }]) assert.equal(readPlace(bad), null);
  const p = readPlace({ rating: 4.6, userRatingCount: 12, googleMapsUri: "https://maps.google.com/?cid=1", reviews: [{ name: "r1", rating: 1, text: { text: "Bad" }, relativePublishTimeDescription: "a week ago", authorAttribution: { displayName: "A", uri: "javascript:alert(1)", photoUri: "https://evil.example/x.png" } }] });
  assert.equal(p.href, "https://maps.google.com/?cid=1");
  assert.deepEqual(p.reviews, [{ id: "r1", name: "A", href: "", photo: "", rating: 1, text: "Bad", when: "a week ago" }]);
});

test("the Google settings take only Google links and a Place ID", () => {
  for (const v of ["https://maps.app.goo.gl/abc", "https://www.google.com/maps/place/x", "https://g.page/grinvest", "https://share.google/abc"]) assert.ok(checkSetting("gmap", "url", v).value, v);
  for (const v of ["http://maps.app.goo.gl/abc", "https://google.com.evil.example/", "https://evilgoogle.com/"]) assert.ok(checkSetting("gmap", "url", v).error, v);
  assert.equal(checkSetting("place", "place", "ChIJN1t_tDeuEmsRUsoyG83frY4").value, "ChIJN1t_tDeuEmsRUsoyG83frY4");
  assert.ok(checkSetting("place", "place", "../../x?key=1").error);
  for (const [, fields] of settingGroups) for (const [key] of fields) assert.ok(key in defaults, key);
});
