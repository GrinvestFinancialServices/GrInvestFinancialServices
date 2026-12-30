import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildReport } from "../src/lib/pdf.js";
import { icons } from "../src/components/iconNames.js";
import { checkDraft, checkFeedback, checkRequest, checkService, describe, financialYears, groups, optionsOf, requestReport, services, shownFields } from "../src/lib/service-desk.js";

const sample = { text: "Example Fund", folio: "1234567/89", amount: "5,000", units: "10.5", day: "5", years: "10", months: "3", share: "100", last4: "1234", date: "2026-04-01", mobile: "9876543210", email: "New@Example.com", area: "Please help me." };
/** Fills every shown field; `pick` chooses the option. */
const fill = (s, pick) => { const v = {}; for (let i = 0; i < 4; i++) for (const f of shownFields(s, v)) v[f.key] = f.type === "choice" ? (v[f.key] ?? optionsOf(f)[Math.min(pick, optionsOf(f).length - 1)]) : sample[f.type]; if (v.count > 1) for (let n = 1; n <= v.count; n++) v[`share${n}`] = String(n === 1 ? 100 - 20 * (v.count - 1) : 20); return v; };

test("every service is complete and accepts right answers for each choice", () => {
  assert.equal(new Set(services.map((s) => s.slug)).size, services.length);
  for (const s of services) {
    assert.ok(groups[s.group] && icons.includes(s.icon) && s.docs.length && s.guide && s.blurb, s.slug);
    for (const f of s.fields) if (f.when) assert.ok(s.fields.findIndex((x) => x.key === f.when[0]) < s.fields.indexOf(f) && f.when[1].every((o) => optionsOf(s.fields.find((x) => x.key === f.when[0])).includes(o)), `${s.slug}.${f.key}`);
    for (let p = 0; p < 6; p++) { const { data, errors } = checkService(s.slug, fill(s, p)); assert.deepEqual(errors, {}, `${s.slug} ${p}`); assert.equal(describe(s.slug, data).length, Object.keys(data).length); }
    const { errors } = checkService(s.slug, {});
    for (const f of s.fields) assert.equal(Boolean(errors[f.key]), !f.optional && !f.when, `${s.slug}.${f.key}`);
  }
});
test("drops hidden fields and refuses private numbers", () => {
  const base = { scheme: "Example Fund", folio: "123456", how: "Everything in this scheme", amount: "99", bogus: "x" };
  assert.deepEqual(checkService("redemption", base), { data: { scheme: "Example Fund", folio: "123456", how: "Everything in this scheme" }, errors: {} });
  for (const bad of ["my PAN is ABCDE1234F", "2345 6789 0123", "otp 123456"]) assert.ok(checkService("other-service", { subject: "Help", details: bad }).errors.details, bad);
  assert.ok(checkService("redemption", { ...base, folio: "ABCDE1234F" }).errors.folio);
  assert.ok(checkService("bank-update", { task: "Add another bank account", folio: "123456", bank: "Example Bank", last4: "123456789012", kind: "Savings" }).errors.last4);
  for (const n of ["0", "-5", "1e9", "abc", "99999999999"]) assert.ok(checkService("lumpsum", { scheme: "Example Fund", amount: n }).errors.amount, n);
  assert.ok(checkService("constructor", {}).errors.service);
});
test("checks nominee shares and dates", () => {
  const v = { task: "Add nominees", folio: "123456", count: "2", name1: "Asha", relation1: "Spouse", share1: "60", name2: "Ravi", relation2: "Son", share2: "30", minor: "No" };
  assert.ok(checkService("nominee-update", v).errors.share2);
  assert.deepEqual(checkService("nominee-update", { ...v, share2: "40" }).errors, {});
  assert.ok(checkService("account-statement", { which: "All my folios", period: "Choose the dates", from: "2026-05-01", to: "2026-04-01" }).errors.to);
});
test("financial years change on 1 April in India", () => {
  assert.equal(financialYears(Date.parse("2026-03-31T23:00:00+05:30"))[0], "2025-26");
  assert.equal(financialYears(Date.parse("2026-04-01T00:30:00+05:30"))[0], "2026-27");
});
test("a request needs contact, consent and 1 to 5 different services", () => {
  const good = { contact: { name: "Test Person", mobile: "9876543210", email: "" }, consent: true, items: [{ service: "lumpsum", values: { scheme: "Example Fund", amount: "5000" } }, { service: "capital-gains", values: { year: financialYears()[0], which: "All my folios" } }] };
  assert.deepEqual(checkRequest(good).errors, {}); assert.equal(checkRequest(good).items[0].data.amount, 5000);
  assert.ok(checkRequest({ ...good, consent: "yes" }).errors.consent);
  assert.ok(checkRequest({ ...good, items: [good.items[0], good.items[0]] }).errors.items);
  assert.ok(checkRequest({ ...good, items: services.slice(0, 6).map((s) => ({ service: s.slug })) }).errors.items);
  for (const x of [null, [], { items: [null] }, { items: "x", contact: 5 }]) assert.ok(checkRequest(x).errors.items);
});
test("a saved form keeps only known fields", () => {
  const { value } = checkDraft({ contact: { name: "A" }, services: ["lumpsum", "nope"], values: { lumpsum: { amount: "5", x: "y" }, nope: { a: "b" } } });
  assert.deepEqual(value, { contact: { name: "A", mobile: "" }, services: ["lumpsum"], values: { lumpsum: { amount: "5" } } });
  assert.ok(checkDraft({ services: ["lumpsum"], values: { lumpsum: { scheme: "ABCDE1234F" } } }).error);
});
test("feedback needs the four answers", () => {
  assert.equal(Object.keys(checkFeedback({}).errors).length, 4);
  assert.deepEqual(checkFeedback({ experience: "Good", helpful: "Yes", resolved: "Partly", recommend: "Maybe", comment: "" }).errors, {});
});
test("the acknowledgement is a PDF with every request", async () => {
  const b64 = (p) => readFileSync(p).toString("base64"), files = { regular: b64("public/fonts/report-Regular.ttf"), bold: b64("public/fonts/report-Bold.ttf"), logo: `data:image/png;base64,${b64("public/images/logo-report.png")}` };
  const items = services.slice(0, 5).map((s, i) => ({ service: s.slug, ref: `SRV-261230-AAAA${i + 2}`, data: checkService(s.slug, fill(s, 1)).data }));
  const doc = await buildReport(requestReport({ at: "2026-12-30T10:00:00Z", contact: { name: "Test Person", mobile: "9876543210", email: "" }, items }), { name: "GRINVEST", website: "w", email: "e", phone: "1", whatsappHref: "https://wa.me/1", arn: "ARN" }, files);
  assert.ok(doc.getNumberOfPages() >= 2);
});
