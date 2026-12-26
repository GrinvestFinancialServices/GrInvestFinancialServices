import test from "node:test";
import assert from "node:assert/strict";
import { groupOf, isoDate, navOn, parseDirectory, parseHistoryFile, returnsFrom } from "../src/lib/nav.js";

const file = `Scheme Code;ISIN Div Payout/ ISIN Growth;ISIN Div Reinvestment;Scheme Name;Plan;Option;Net Asset Value;Date

Open Ended Schemes(Equity Schemes - Flexi Cap Fund)

Alpha Mutual Fund

100001;INF000A01011;-;Alpha Flexi Cap Fund;Direct Plan;Growth Option;31.4089;24-Dec-2026
100002;INF000A01012;-;Alpha Flexi Cap Fund;Regular Plan;IDCW Option;N.A.;24-Dec-2026
100003;INF000A01013;-;Alpha Flexi Cap Fund;Regular Plan;IDCW Option;28.93;24-Dec-2026
100009;INF000A01019;-;Alpha Old Fund;Regular Plan;Growth;10;02-Jul-2018

Open Ended Schemes(Debt Scheme - Liquid Fund)

Beta Mutual Fund
100004;INF000B01011;-;Beta Liquid Fund;Regular Plan;Growth;1,234.5;27-Dec-2026`;

test("directory: reads schemes, skips N.A. and closed ones", () => {
  const d = parseDirectory(file);
  assert.equal(d.date, "2026-12-24");
  assert.deepEqual(d.schemes.map((s) => s.code).sort(), [100001, 100003, 100004]);
  const a = d.schemes.find((s) => s.code === 100001), b = d.schemes.find((s) => s.code === 100004), i = d.schemes.find((s) => s.code === 100003);
  assert.deepEqual([a.plan, a.option, a.group, a.category, a.amcSlug], ["Direct", "Growth", "Equity", "Flexi Cap Fund", "alpha"]);
  assert.deepEqual([b.nav, b.group, b.amc, i.option], [1234.5, "Liquid", "Beta Mutual Fund", "IDCW"]);
});
test("groups", () => {
  for (const [c, g] of [["Equity Schemes - ELSS- Tax Saver Fund", "ELSS"], ["Equity Schemes - Sectoral Fund", "Sectoral & Thematic"], ["Exchange Traded Funds (ETFs) - Debt ETF", "ETF"], ["Index Funds - Equity Funds", "Index"], ["Other Scheme - FoF Overseas", "International"], ["Exchange Traded Funds (ETFs) - ETFs investing overseas", "International"], ["Hybrid Schemes - Arbitrage Fund", "Hybrid"], ["Income/Debt Oriented Schemes - Overnight Fund", "Overnight"], ["Income/Debt Oriented Schemes - Sectoral Fund", "Debt"], ["Income/Debt Oriented Schemes - Gilt Fund", "Debt"], ["Children’s Fund - Childrens' Fund", "Solution-Oriented"], ["Fund of Funds Scheme (Domestic) - Fund of Funds Scheme (Domestic)", "Fund of Funds"], ["Hybrid Schemes - Equity Savings Fund", "Hybrid"], ["Growth", "Equity"]]) assert.equal(groupOf(c), g, c);
});
test("dates", () => { assert.equal(isoDate("4-Jan-2020"), "2020-01-04"); assert.equal(isoDate("N.A."), null); assert.equal(isoDate("01-anf-2020"), null); });
test("one-day report", () => assert.equal(parseHistoryFile("148921;X;Direct;GROWTH;INF;;23.44;23-Dec-2026\nbad;row").get(148921), 23.44));
test("returns", () => {
  const p = []; for (let t = Date.parse("2020-12-24"); t <= Date.parse("2026-12-24"); t += 86_400_000) p.push([new Date(t).toISOString().slice(0, 10), 10 * 1.1 ** ((t - Date.parse("2020-12-24")) / (365.25 * 86_400_000))]);
  const r = Object.fromEntries(returnsFrom(p).map((x) => [x.key, x]));
  assert.ok(Math.abs(r["1Y"].value - 10) < 0.05 && Math.abs(r["3Y"].value - 10) < 0.05 && Math.abs(r["5Y"].value - 10) < 0.05 && Math.abs(r.All.value - 10) < 0.05);
  assert.equal(r["10Y"].value, null); assert.equal(r["1Y"].from, "2025-12-24"); assert.equal(r["1M"].from, "2026-11-24");
});
test("a holiday uses the previous NAV, a long gap gives nothing", () => { const p = [["2026-01-01", 10], ["2026-01-05", 11]]; assert.equal(navOn(p, "2026-01-04")[1], 10); assert.equal(navOn(p, "2025-12-31"), null); assert.equal(navOn(p, "2026-03-01"), null); });
test("month end is handled", () => { const p = [["2026-02-28", 10], ["2026-03-31", 11]]; assert.equal(returnsFrom(p)[0].from, "2026-02-28"); });
