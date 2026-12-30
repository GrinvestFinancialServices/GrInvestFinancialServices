// Turns the results of the website into the report format of pdf.js.
import { show, longDate } from "./format.js";

const signed = (v, kind) => (v < 0 && (!kind || kind === "money") ? `− ${show(-v, kind)}` : show(v, kind));
const inputText = (f, v) => (f.unit === "choice" ? f.options[v] : f.unit === "date" ? longDate(v) : f.unit === "₹" ? show(v) : f.unit === "%" ? `${v}%` : f.unit === "table" ? "" : `${v} ${f.unit}`);

/** A calculator result. `values` and `result` come from calculate(). */
export function calculatorReport(calc, { values, result: r }, name) {
  const tables = calc.fields.filter((f) => f.unit === "table").map((f) => ({ title: f.label, tag: "Provided by you", table: { head: f.cols.map(([, l]) => l), rows: values[f.key].map((row) => row.map((c, i) => (f.cols[i][2] === "date" ? longDate(c) : show(c)))) } }));
  return {
    file: `${calc.name} Report`, title: `${calc.name} Calculator Report`, subtitle: calc.blurb, person: [["Prepared for", name]], main: [r.main[0], signed(r.main[1], r.main[2])], facts: r.rows.map(([l, v, k]) => [l, signed(v, k)]),
    sections: [
      { title: "Details you entered", tag: "Provided by you", table: { rows: calc.fields.filter((f) => f.unit !== "table").map((f) => [f.label, inputText(f, values[f.key])]) } }, ...tables,
      { title: r.chart.heading || "Year by year", tag: "Calculated estimate", chart: r.chart, table: { head: [r.chart.xLabel || "", ...r.chart.series.map((s) => s.name)], rows: r.chart.x.map((x, i) => [String(x), ...r.chart.series.map((s) => (Number.isFinite(s.data[i]) ? show(s.data[i]) : "–"))]) } },
    ].filter((s) => !s.table || s.table.rows.length),
    assumptions: calc.assumptions, notes: r.note ? [r.note] : [],
  };
}
/** The result in a few lines, for a WhatsApp message. */
export const calculatorText = (calc, { values, result: r }) => [`GRINVEST ${calc.name} Calculator`, ...calc.fields.filter((f) => f.unit !== "table").map((f) => `${f.label}: ${inputText(f, values[f.key])}`), `*${r.main[0]}: ${signed(r.main[1], r.main[2])}*`, "This is an estimate, not a promise."].join("\n");

/** The Markdown of the assistant as plain lines. Links keep their text. */
const plain = (md) => md.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*_`#]+/g, "").replace(/^\s*[-•]\s+/gm, "• ").trim();
/** The questions and answers of a chat. Answers with an error are left out. */
export function chatReport(items) {
  const sections = [];
  items.forEach((m, i) => { if (!m.me && m.text && !m.error) sections.push({ title: plain(items[i - 1]?.text || "Question").replace(/\s+/g, " ").slice(0, 60), text: `${items[i - 1]?.text.length > 60 ? `Question: ${items[i - 1].text}\n\n` : ""}${plain(m.text)}` }); });
  return { file: "AI Assistant Summary", title: "AI Assistant Summary", subtitle: "Your questions and the answers of the GRINVEST AI Assistant", sections, notes: ["These answers were written by an AI program. It can make mistakes, and nobody at GRINVEST has checked them. Please confirm important points with our team."] };
}
