import test from "node:test";
import assert from "node:assert/strict";
import { checkHealth, healthReport, makePlan, planReport } from "../src/lib/planning.js";

const v = { age: 30, retire: 60, family: 2, income: 100_000, expenses: 40_000, emi: 10_000, sip: 20_000, savings: 300_000, investments: 500_000, loans: 400_000, life: 12_400_000, health: 1_000_000 };
const near = (a, b, by = 0.005) => assert.ok(Math.abs(a - b) <= Math.abs(b) * by, `${a} is not near ${b}`);

test("health check: the figures and marks are right", () => {
  const { result: r } = checkHealth(v);
  assert.equal(r.left, 50_000); assert.equal(r.worth, 400_000); assert.equal(r.lifeNeed, 12_400_000);
  const mark = Object.fromEntries(r.areas.map((a) => [a.key, a.status]));
  assert.deepEqual([mark.cashflow, mark.emergency, mark.loans, mark.investments, mark.life, mark.health], ["ok", "ok", "ok", "ok", "ok", "ok"]);
  const low = checkHealth({ ...v, expenses: 95_000, savings: 0, sip: 0, life: 0, health: 0 }).result;
  assert.ok(low.left < 0); assert.deepEqual(low.areas.map((a) => a.status).slice(0, 2), ["act", "act"]); assert.ok(low.steps.length >= 5);
});
test("health check: wrong input is refused", () => {
  assert.ok(checkHealth({ ...v, retire: 30 }).error); assert.equal(checkHealth({ ...v, income: "" }).field, "income"); assert.equal(checkHealth({ ...v, age: 5 }).field, "age");
});
test("plan: goals and retirement match a month-by-month calculation", () => {
  const { result: r } = makePlan({ ...v, inflation: 6, rate: 12, after: 7 }, [{ name: "Child’s education", cost: "1000000", years: "10" }]), g = r.goals[0];
  near(g.future, 1_000_000 * 1.06 ** 10, 1e-9);
  let sum = 0; for (let m = 0; m < 120; m++) sum = (sum + g.need) * 1.01;
  near(sum, g.future, 1e-6);
  let left = r.retirement.corpus, pay = r.retirement.first; for (let m = 0; m < 25 * 12; m++) { left = (left - pay) * (1 + 0.07 / 12); pay *= 1.06 ** (1 / 12); }
  assert.ok(Math.abs(left) < r.retirement.corpus * 1e-6);
  near(r.total, g.need + r.retirement.need, 1e-9); near(r.spare, 50_000 - r.total, 1e-9);
});
test("plan: every goal is checked", () => {
  assert.ok(makePlan(v, [{ name: "x", cost: "5000", years: "3" }]).error); assert.ok(makePlan(v, [{ name: "Travel", cost: "", years: "3" }]).error); assert.ok(makePlan(v, [{ name: "Travel", cost: "50000", years: "2.5" }]).error);
  assert.ok(makePlan(v).result);
});
test("reports have all parts and no broken numbers", () => {
  for (const r of [healthReport(checkHealth(v), "Asha"), planReport(makePlan(v, [{ name: "Travel", cost: "50000", years: "2" }]), "Asha"), planReport(makePlan({ ...v, age: 60, retire: 61 }), "")]) assert.ok(!/NaN|undefined|Infinity|null/.test(JSON.stringify(r)));
  assert.equal(planReport(makePlan(v, [{ name: "Travel", cost: "50000", years: "2" }])).sections.length, 12);
});
