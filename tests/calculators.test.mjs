import test from "node:test";
import assert from "node:assert/strict";
import { calculate, calculators, findCalculator } from "../src/lib/calculators.js";

const run = (slug, v) => { const r = calculate(findCalculator(slug), v); assert.equal(r.error, undefined); return r.result; };
const near = (a, b, tol = 1) => assert.ok(Math.abs(a - b) <= tol, `${a} is not close to ${b}`);
const row = (r, label) => r.rows.find((x) => x[0].startsWith(label))[1];

test("there are 58 calculators with unique links", () => { assert.equal(calculators.length, 58); assert.equal(new Set(calculators.map((c) => c.slug)).size, 58); assert.equal(new Set(calculators.map((c) => c.name)).size, 58); });

test("every default, minimum and maximum gives finite numbers and matching chart lengths", () => {
  for (const c of calculators) for (const pick of ["def", "min", "max"]) {
    const { result, error } = calculate(c, Object.fromEntries(c.fields.map((f) => [f.key, f[pick]])));
    if (error) { assert.notEqual(pick, "def", `${c.slug}: ${error}`); continue; }
    for (const [label, v] of [result.main, ...result.rows]) assert.ok(Number.isFinite(v), `${c.slug} ${pick} ${label}: ${v}`);
    for (const s of result.chart.series) { assert.equal(s.data.length, result.chart.x.length, `${c.slug} ${s.name}`); assert.ok(s.data.every(Number.isFinite), `${c.slug} ${s.name}`); }
  }
});

test("bad inputs are refused", () => {
  const sip = findCalculator("sip");
  for (const amount of ["", "abc", -1, 1e12, Infinity, null]) assert.ok(calculate(sip, { amount }).error);
  assert.ok(calculate(findCalculator("retirement"), { age: 60, retireAge: 60 }).error);
  assert.ok(calculate(findCalculator("investment-delay"), { years: 5, delay: 5 }).error);
});

// Reference values worked out independently, month by month.
const slowSip = (p, r, n) => { let v = 0; for (let k = 0; k < n; k++) v = (v + p) * (1 + r / 1200); return v; };
const slowLoan = (p, r, n, e) => { for (let k = 0; k < n; k++) p = p * (1 + r / 1200) - e; return p; };

test("SIP", () => { near(run("sip", { amount: 5000, rate: 12, years: 10 }).main[1], 1161695, 1); near(run("sip", { amount: 700, rate: 9.3, years: 7 }).main[1], slowSip(700, 9.3, 84), 0.01); near(run("sip", { amount: 1000, rate: 0, years: 1 }).main[1], 12000); });
test("lumpsum", () => near(run("lumpsum", { amount: 100000, rate: 12, years: 10 }).main[1], 310585, 1));
test("STP keeps all the money when returns are zero", () => near(run("stp", { from: 0, to: 0 }).main[1], 600000));
test("SWP", () => { near(run("swp", { amount: 120000, withdraw: 10000, rate: 0, years: 2 }).main[1], 0); assert.equal(row(run("swp", { amount: 120000, withdraw: 10000, rate: 0, years: 2 }), "Withdrawals"), 12); });
test("delay", () => near(run("investment-delay", { amount: 10000, rate: 12, years: 20, delay: 3 }).main[1], slowSip(10000, 12, 240) - slowSip(10000, 12, 204), 0.1));
test("retirement corpus really lasts until the planned age", () => {
  const v = { age: 35, retireAge: 60, lifeAge: 85, expenses: 50000, inflation: 6, before: 11, after: 7, saved: 500000 }, r = run("retirement", v);
  let left = r.main[1], e = 50000 * 1.06 ** 25;
  for (let k = 0; k < 300; k++) { left = (left - e) * (1 + 7 / 1200); e *= 1.06 ** (1 / 12); }
  near(left, 0, 5);
  near(500000 * 1.11 ** 25 + slowSip(row(r, "Monthly investment"), 11, 300), r.main[1], 5);
});
test("life cover pays every year of expenses", () => {
  const r = run("life-insurance", { expenses: 40000, years: 20, inflation: 6, rate: 7, loans: 0, goals: 0, saved: 0, cover: 0 });
  let left = r.main[1], e = 480000;
  for (let k = 0; k < 20; k++) { left = (left - e) * 1.07; e *= 1.06; }
  near(left, 0, 1);
});
for (const slug of ["education-cost", "marriage-expense", "goal-planning"]) test(`${slug} reaches the future cost`, () => {
  const r = run(slug, { cost: 1000000, years: 10, inflation: 8, rate: 11, saved: 50000 });
  near(50000 * 1.11 ** 10 + slowSip(r.main[1], 11, 120), 1000000 * 1.08 ** 10, 1);
});
test("inflation", () => { const r = run("inflation", { amount: 100000, inflation: 6, years: 15 }); near(r.main[1], 239656, 1); near(row(r, "What today"), 41727, 1); });
test("CAGR", () => near(run("cagr", { start: 100000, end: 200000, years: 6 }).main[1], 12.246, 0.001));
test("step-up SIP", () => { let v = 0; for (let k = 0; k < 180; k++) v = (v + 5000 * 1.1 ** Math.floor(k / 12)) * 1.01; near(run("step-up-sip", {}).main[1], v, 0.1); near(run("step-up-sip", { step: 0, years: 10 }).main[1], 1161695, 1); });
for (const [slug, v] of [["emi", { amount: 1000000, rate: 10, years: 5 }], ["home-loan", { amount: 5000000, rate: 8.5, years: 20 }], ["personal-loan", {}], ["car-loan", {}]]) test(`${slug} ends at zero`, () => {
  const c = findCalculator(slug), f = Object.fromEntries(c.fields.map((x) => [x.key, x.def])), a = { ...f, ...v }, e = run(slug, v).main[1];
  near(slowLoan(a.amount, a.rate, a.years * 12, e), 0, 0.5);
});
test("EMI reference values", () => { near(run("emi", { amount: 1000000, rate: 10, years: 5 }).main[1], 21247, 0.5); near(run("home-loan", {}).main[1], 43391, 0.5); });
test("education loan adds interest from the break", () => { const r = run("education-loan", { amount: 1500000, rate: 10, wait: 30, years: 10 }); near(row(r, "Interest during"), 375000); near(slowLoan(1875000, 10, 120, r.main[1]), 0, 0.5); });
test("prepayment", () => { near(run("loan-prepayment", { once: 0, extra: 0 }).main[1], 0, 1); const r = run("loan-prepayment", {}); assert.ok(r.main[1] > 300000 && row(r, "Loan ends") > 12); });
test("eligibility", () => { const r = run("loan-eligibility", {}); near(slowLoan(r.main[1], 9, 240, 26000), 0, 0.5); assert.equal(run("loan-eligibility", { income: 10000, emis: 9000 }).main[1], 0); });
