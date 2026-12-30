import test from "node:test";
import assert from "node:assert/strict";
import { calculate, calculators, findCalculator } from "../src/lib/calculators.js";
import { xirr } from "../src/lib/calculator-parts.js";

const run = (slug, v) => { const r = calculate(findCalculator(slug), v); assert.equal(r.error, undefined, `${slug}: ${r.error}`); return r.result; };
const fails = (slug, v) => assert.ok(calculate(findCalculator(slug), v).error, `${slug} accepted ${JSON.stringify(v)}`);
const near = (a, b, tol = 1) => assert.ok(Math.abs(a - b) <= tol, `${a} is not close to ${b}`);
const row = (r, label) => { const x = r.rows.find((y) => y[0].startsWith(label)); assert.ok(x, `no row ${label}`); return x[1]; };
// Reference values, worked out step by step and without the formulas of the website.
const save = (n, r, pay, v = 0) => { for (let k = 0; k < n; k++) v = (v + pay(k)) * (1 + r / 1200); return v; };
const spend = (v, n, r, take, early) => { for (let k = 0; k < n; k++) v = early ? (v - take(k)) * (1 + r / 1200) : v * (1 + r / 1200) - take(k); return v; };

test("thousands of random inputs give finite numbers, or a clear message", () => {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const c of calculators.filter((x) => !x.table)) for (let n = 0; n < 150; n++) {
    const v = Object.fromEntries(c.fields.map((f) => [f.key, +(f.min + (f.max - f.min) * (n % 2 ? rnd() ** 4 : rnd())).toFixed(2)])), { result: r, error } = calculate(c, v);
    if (error) { assert.ok(c.check, `${c.slug}: ${error}`); continue; }
    for (const [l, x] of [r.main, ...r.rows]) assert.ok(Number.isFinite(x), `${c.slug} ${l} ${x} ${JSON.stringify(v)}`);
    for (const s of r.chart.series) { assert.equal(s.data.length, r.chart.x.length, `${c.slug} ${s.name} ${JSON.stringify(v)}`); assert.ok(s.data.every(Number.isFinite), `${c.slug} ${s.name} ${JSON.stringify(v)}`); }
    if (r.split) { assert.ok(["rate", "years"].every((k) => c.fields.some((f) => f.key === k)), `${c.slug} needs a rate and years for the ring`); assert.ok(r.split[0][1] > 0); }
  }
});

test("SIP + lumpsum", () => near(run("sip-lumpsum", { once: 100000, amount: 5000, rate: 12, years: 10 }).main[1], save(120, 12, () => 5000, 100000)));
test("daily and weekly SIP use the same yearly growth as a monthly SIP", () => {
  for (const [slug, n] of [["daily-sip", 250], ["weekly-sip", 52]]) { const i = 1.01 ** (12 / n); let v = 0; for (let k = 0; k < n * 10; k++) v = (v + 1000) * i; near(run(slug, { amount: 1000, rate: 12, years: 10 }).main[1], v); near(run(slug, { amount: 1000, rate: 0, years: 2 }).main[1], 2000 * n); }
});
test("monthly and yearly SIP", () => { const r = run("monthly-vs-yearly-sip", { amount: 1000, rate: 12, years: 5 }); near(row(r, "Value of the monthly"), save(60, 12, () => 1000)); near(row(r, "Value of the yearly"), save(60, 12, (k) => (k % 12 ? 0 : 12000))); });
test("SIP target is reached", () => { const r = run("sip-target", { target: 5000000, rate: 12, years: 15 }); near(save(180, 12, () => r.main[1]), 5000000); near(row(r, "Or one") * 1.01 ** 180, 5000000); });
test("SIP pause", () => { const r = run("sip-pause", { amount: 1000, rate: 12, years: 10, after: 3, pause: 6 }); near(r.main[1], save(120, 12, () => 1000) - save(120, 12, (k) => (k >= 36 && k < 42 ? 0 : 1000))); fails("sip-pause", { years: 5, after: 5 }); });
test("SIP top-up", () => near(run("sip-top-up", { amount: 5000, top: 1000, rate: 12, years: 10 }).main[1], save(120, 12, (k) => 5000 + 1000 * Math.floor(k / 12))));
test("inflation-adjusted SIP", () => { const r = run("inflation-adjusted-sip", { amount: 1000, rate: 12, years: 10, inflation: 6 }); near(r.main[1], save(120, 12, () => 1000) / 1.06 ** 10); near(row(r, "Return above"), (1.01 ** 12 / 1.06 - 1) * 100, 1e-6); });
test("SIP and lumpsum", () => { const r = run("sip-vs-lumpsum", { amount: 1000, rate: 12, years: 5 }); near(r.main[1], 60000 * 1.01 ** 60 - save(60, 12, () => 1000)); });

test("retirement income uses up the corpus exactly", () => { const r = run("retirement-income", { corpus: 1e7, rate: 7, inflation: 6, years: 25 }); near(spend(1e7, 300, 7, (k) => r.main[1] * 1.06 ** (k / 12), true), 0, 5); near(spend(1e7, 300, 7, () => row(r, "Income without"), true), 0, 5); });
test("SWP corpus lasts and leaves the chosen amount", () => { const r = run("swp-corpus", { withdraw: 50000, rate: 8, years: 20, leave: 1000000 }); near(spend(r.main[1], 240, 8, () => 50000), 1000000, 1); });
test("SWP sustainability", () => {
  assert.equal(run("swp-sustainability", { amount: 120000, withdraw: 10000, up: 0, rate: 0 }).main[1], 12);
  assert.equal(run("swp-sustainability", { amount: 5000000, withdraw: 10000, up: 0, rate: 8 }).main[1], 720);
  const m = run("swp-sustainability", {}).main[1], take = (k) => 35000 * 1.05 ** Math.floor(k / 12); assert.ok(spend(5000000, m - 1, 8, take) > 0 && spend(5000000, m, 8, take) <= 0);
});
test("monthly income keeps the capital", () => { const r = run("monthly-income", { amount: 3000000, rate: 8 }); near(r.main[1], 20000); near(spend(3000000, 180, 8, () => r.main[1]), 3000000); });
test("SWP and FD", () => {
  const zero = run("swp-vs-fd", { amount: 1000000, withdraw: 5000, swp: 7, fd: 7, slab: 0, gain: 0, years: 10 }); near(zero.main[1], 0, 0.01); near(row(zero, "Left with the FD"), spend(1000000, 120, 7, () => 5000));
  near(row(run("swp-vs-fd", { amount: 1000000, withdraw: 5000, fd: 7, slab: 20, years: 10 }), "Left with the FD"), spend(1000000, 120, 5.6, () => 5000));
  // One month: value 101, cost 100. The tax is 10% of the gain inside the units that are sold.
  const r = run("swp-vs-fd", { amount: 1000000, withdraw: 5000, swp: 12, fd: 0, slab: 0, gain: 10, years: 1 }); assert.ok(row(r, "Tax on the SWP") > 0 && row(r, "Tax on the SWP") < 60000 * 0.12 * 0.1);
});
test("SWP and SIP", () => { const r = run("swp-vs-sip", { amount: 10000, corpus: 2000000, rate: 9, years: 10 }); near(r.main[1], save(120, 9, () => 10000)); near(row(r, "Left in the SWP"), spend(2000000, 120, 9, () => 10000)); });

test("compound interest", () => { near(run("compound-interest", { amount: 100000, rate: 8, years: 10, often: 0 }).main[1], 215892.5); near(run("compound-interest", { amount: 100000, rate: 8, years: 10, often: 2 }).main[1], 220803.97); near(run("compound-interest", { amount: 100000, rate: 8, years: 10, often: 3 }).main[1], 221964.02); });
test("power of compounding", () => { const r = run("power-of-compounding", { amount: 100000, rate: 12, years: 30 }); near(r.main[1], 2995992, 1); near(row(r, "Growth in the first") + row(r, "Growth in the last"), r.main[1] - 100000); near(row(r, "Extra"), 2995992 - 460000, 1); });
test("wealth creation", () => near(run("wealth-creation", { saved: 200000, amount: 10000, step: 10, rate: 12, years: 20 }).main[1], save(240, 12, (k) => 10000 * 1.1 ** Math.floor(k / 12), 200000)));
test("future and present value", () => { let v = 100000; for (let k = 0; k < 10; k++) v = v * 1.1 + 5000; near(run("future-value", { amount: 100000, pay: 5000, rate: 10, years: 10 }).main[1], v); near(run("future-value", { amount: 1000, pay: 1000, rate: 0, years: 5 }).main[1], 6000); near(run("present-value", { amount: 1000000, rate: 8, years: 10 }).main[1], 463193.5); });
test("rule of 72", () => { const r = run("rule-of-72", { rate: 12 }); near(r.main[1], 72, 1e-9); near(row(r, "Exact"), 73.4, 0.05); });
test("three options", () => { const r = run("investment-growth-comparison", { amount: 100000, sip: 1000, a: 4, b: 7, c: 12, years: 5 }); near(row(r, "Option B"), save(60, 7, () => 1000, 100000)); near(r.main[1], row(r, "Option C") - row(r, "Option A")); });

test("returns of one fund", () => { near(run("mutual-fund-returns", { invested: 100000, value: 200000, paid: 0, months: 72 }).main[1], 12.246, 0.001); const r = run("mutual-fund-returns", { invested: 100000, value: 105000, paid: 5000, months: 6 }); assert.equal(r.main[0], "Total return"); near(r.main[1], 10, 1e-9); });
test("XIRR matches the example in the Excel help", () => {
  near(xirr([["2008-01-01", -10000], ["2008-03-01", 2750], ["2008-10-30", 4250], ["2009-02-15", 3250], ["2009-04-01", 2750]]), 37.3362535, 1e-5);
  near(xirr([["2023-01-01", -100], ["2024-01-01", 110]]), 10, 1e-6); near(xirr([["2023-01-01", -100], ["2024-01-01", 50]]), -50, 1e-6);
  assert.equal(xirr([["2023-01-01", -100]]), null); assert.equal(xirr([["2023-01-01", -100], ["2023-01-01", 100]]), null);
});
test("XIRR calculators", () => {
  near(run("xirr", { flows: [["2023-01-01", 100000, 0], ["2024-01-01", 0, 10000]], value: 110000, date: "2025-01-01" }).main[1], xirr([["2023-01-01", -100000], ["2024-01-01", 10000], ["2025-01-01", 110000]]), 1e-6);
  const p = run("portfolio-xirr", { funds: [["2023-01-01", 100000, 121000]], date: "2024-12-31" }); near(p.main[1], 10, 0.001); near(row(p, "Gain"), 21000);
  for (const flows of [[], "x", [["2023-02-30", 1, 0]], [["2023-01-01", -5, 0]], [["2023-01-01", "abc", 0]], [["2027-01-01", 100, 0]], [["2023-01-01", 0, 0]], [null], Array(61).fill(["2023-01-01", 1, 0])]) fails("xirr", { flows });
  fails("xirr", { date: "tomorrow" }); fails("portfolio-xirr", { funds: [["2023-01-01", 0, 100]] }); fails("portfolio-xirr", { funds: [["2023-01-01", 100, 0]] });
});
test("costs of funds", () => { const r = run("fund-comparison", { amount: 1000, years: 10, ra: 12, ca: 2, rb: 12, cb: 1 }); near(row(r, "Value of fund A"), save(120, 10, () => 1000)); near(r.main[1], save(120, 11, () => 1000) - save(120, 10, () => 1000)); near(run("regular-vs-direct", { amount: 1000, years: 10, rate: 12, regular: 2, direct: 1 }).main[1], r.main[1]); });
test("equity, debt and a mix", () => { const r = run("equity-vs-debt", { amount: 100000, equity: 12, debt: 7, share: 60, years: 10 }); near(r.main[1], 100000 * 1.1 ** 10); near(row(r, "Only debt"), 196715); });
test("mutual fund tax, 2026-27", () => {
  const tax = (v) => run("mutual-fund-tax", v).main[1], base = { invested: 500000, value: 800000, slab: 30, used: 0 };
  near(tax({ ...base, type: 0, months: 30 }), 175000 * 0.13); near(tax({ ...base, type: 0, months: 12 }), 300000 * 0.208); near(tax({ ...base, type: 0, months: 30, used: 125000 }), 300000 * 0.13);
  near(tax({ ...base, type: 1, months: 60 }), 300000 * 0.312); near(tax({ ...base, type: 2, months: 24 }), 300000 * 0.312); near(tax({ ...base, type: 2, months: 25 }), 300000 * 0.13); assert.equal(tax({ ...base, value: 400000 }), 0);
});
test("capital gains tax, 2026-27", () => { const tax = (v) => run("capital-gains-tax", { buy: 4000000, sell: 7000000, costs: 200000, slab: 30, ...v }).main[1]; near(tax({ type: 1, months: 60 }), 2800000 * 0.13); near(tax({ type: 1, months: 20 }), 2800000 * 0.312); near(tax({ type: 0, months: 13 }), 2675000 * 0.13); near(tax({ type: 0, months: 6 }), 2800000 * 0.208); });
test("rebalancing", () => { const r = run("portfolio-rebalancing", { equity: 700000, debt: 250000, gold: 50000, te: 60, td: 30 }); near(r.main[1], 100000); near(row(r, "Equity"), -100000); near(row(r, "Debt"), 50000); near(row(r, "Gold"), 50000); fails("portfolio-rebalancing", { te: 80, td: 30 }); fails("portfolio-rebalancing", { equity: 0, debt: 0, gold: 0 }); });

test("retirement planning agrees with the corpus calculator", () => {
  const v = { age: 35, retireAge: 60, lifeAge: 85, expenses: 50000, saved: 500000, inflation: 6, before: 11, after: 7 }, r = run("retirement-planning", { ...v, sip: 10000 }), c = run("retirement", v);
  near(row(r, "Corpus you may need"), c.main[1]); near(10000 + row(r, "Extra monthly"), row(c, "Monthly investment"), 0.01); assert.match(run("retirement-planning", { ...v, sip: 5000000 }).main[0], /surplus/);
});
test("home purchase", () => { const r = run("home-purchase", { price: 8000000, rise: 6, down: 25, years: 6, saved: 500000, rate: 10 }); near(500000 * 1.1 ** 6 + save(72, 10, () => r.main[1]), 8000000 * 1.06 ** 6 * 0.25); near(row(r, "Home loan"), 8000000 * 1.06 ** 6 * 0.75); });
test("wealth milestone", () => { const v = { target: 1e7, saved: 300000, amount: 15000, step: 5, rate: 12 }, m = run("wealth-milestone", v).main[1], pay = (k) => 15000 * 1.05 ** Math.floor(k / 12); assert.ok(save(m, 12, pay, 300000) >= 1e7 && save(m - 1, 12, pay, 300000) < 1e7); fails("wealth-milestone", { target: 100000, saved: 100000 }); assert.match(run("wealth-milestone", { target: 1e9, saved: 0, amount: 100, step: 0, rate: 0 }).main[0], /Not reached/); });
test("financial independence", () => { const r = run("financial-independence", {}), m = r.main[1], pay = (k) => 40000 * 1.08 ** Math.floor(k / 12), need = (k) => (600000 / 0.035) * 1.06 ** (k / 12); assert.ok(save(m, 11, pay, 2000000) >= need(m) && save(m - 1, 11, pay, 2000000) < need(m - 1)); assert.equal(run("financial-independence", { expenses: 5000, saved: 1e8 }).main[1], 0); });
test("emergency fund", () => { const r = run("emergency-fund", { expenses: 40000, emis: 15000, cover: 6, saved: 50000, build: 12 }); near(r.main[1], 330000); near(row(r, "Save every"), 280000 / 12, 0.01); });
test("human life value pays every year until retirement", () => { const r = run("human-life-value", { age: 35, retireAge: 60, income: 1200000, own: 30, up: 6, rate: 7, cover: 0 }); let left = r.main[1], pay = 840000; for (let k = 0; k < 25; k++) { left = (left - pay) * 1.07; pay *= 1.06; } near(left, 0, 1); });
test("education cost inflation", () => { const r = run("education-inflation", { fee: 400000, start: 10, length: 4, inflation: 9 }); near(r.main[1], [10, 11, 12, 13].reduce((n, k) => n + 400000 * 1.09 ** k, 0)); near(run("education-inflation", { fee: 1000, start: 0, length: 1 }).main[1], 1000); });
