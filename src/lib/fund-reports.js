// Reports for one scheme and for a comparison. They hold only values from the public NAV data, never invented ones.
import { longDate, percent } from "./format.js";

const SOURCE = "NAV data: AMFI (Association of Mutual Funds in India). Past NAVs: api.mfapi.in, a free service that republishes AMFI data.";
const METHOD = "Returns compare the latest NAV with the NAV on the start date, or on the last business day before it. Up to one year they show the total growth, for longer periods the compounded yearly growth (CAGR). Taxes and exit loads are not included.";
const MISSING = "Riskometer, objective, benchmark, fund manager, expense ratio, exit load, minimum investment, fund size and portfolio are not part of this data. Please read them in the factsheet and the Scheme Information Document of the fund house.";

/** About 120 points are enough for a printed line. */
export function thin(points, most = 120) { const step = Math.max(1, Math.ceil(points.length / most)); return points.filter((_, i) => (points.length - 1 - i) % step === 0); }

export function schemeReport({ s, h, facts, title }) {
  const line = thin(h.points), growth = s.option === "Growth";
  return {
    file: `${s.name} Scheme Report`, title, subtitle: `${s.amc} | ${s.category}`, main: [`Latest NAV, ${longDate(s.date)}`, `₹${s.nav.toFixed(4)}`], facts: s.prev ? [[`Previous NAV, ${longDate(s.prevDate)}`, `₹${s.prev.toFixed(4)}`], ["Change", s.change == null ? "–" : percent(s.change, true)]] : [],
    sections: [
      { title: "Scheme details", table: { rows: facts.map(([k, v]) => [k, String(v)]) } }, ...(line.length > 1 ? [{ title: "NAV history", chart: { title: `NAV from ${longDate(line[0][0])} to ${longDate(line.at(-1)[0])}`, x: line.map(([d]) => longDate(d)), series: [{ name: "NAV", data: line.map(([, v]) => v) }], zero: false, plainAxis: true } }] : []),
      ...(growth && h.returns.length ? [{ title: "Past returns", table: { head: ["Period", "Return", "Type", "Start date"], rows: h.returns.map((r) => [r.label, r.value == null ? "Not enough history" : percent(r.value, true), r.value == null ? "–" : r.yearly ? "Per year" : "Total", r.from ? longDate(r.from) : "–"]) } }] : [{ title: "Past returns", text: "Returns are shown only for the Growth option, because payouts lower the NAV of the other options." }]),
    ],
    notes: [SOURCE, METHOD, MISSING],
  };
}
export function compareReport({ list, rows, chart, note }) {
  const at = chart && thin(chart.x.map((d, i) => [d, i]));
  return {
    file: "Mutual Fund Comparison", title: "Mutual Fund Comparison", subtitle: list.map((x) => x.s.name).join(" | "),
    sections: [...(chart ? [{ title: "Growth of ₹100", chart: { title: `Since ${longDate(chart.x[0])}`, x: at.map(([d]) => longDate(d)), series: chart.series.map((s) => ({ name: s.name, data: at.map(([, i]) => s.data[i]) })), zero: false, plainAxis: true } }] : []), { title: "Comparison", table: { head: ["Details", ...list.map((x) => x.s.name)], rows: rows.map(([l, v]) => [l, ...v]) } }],
    notes: [note, SOURCE, METHOD],
  };
}
