// Interactive tools: Risk Profiler, Asset Allocation Analyzer, Goal Planning Studio and Financial Dashboard.
// They run in the visitor's browser and store nothing on the server. Results are education, not advice.
import { grow, line, pc, range, rs, sipFor, sipValue, yearly, yr } from "./calculator-parts.js";
import { money, percent } from "./format.js";
import { RATES, checkHealth } from "./planning.js";

const LAKH = 100_000, CRORE = 100 * LAKH;
export const tools = [
  { slug: "risk-profiler", name: "Financial Risk Profiler", icon: "shield", art: "shield", tone: "navy", title: "How much risk", accent: "suits you?", text: "Eight short questions about your time, your income and your comfort with ups and downs." },
  { slug: "asset-allocation", name: "Asset Allocation Analyzer", icon: "layers", art: "pie", tone: "lavender", title: "See how your money", accent: "is divided", text: "Enter what you own. Compare your mix with an example mix, and see what a fall in the market would mean." },
  { slug: "goal-studio", name: "Goal Planning Studio", icon: "target", art: "target", tone: "cream", title: "All your goals", accent: "on one page", text: "Add your goals, put them in order, and see what each one may need every month." },
  { slug: "dashboard", name: "Financial Dashboard", icon: "chart", art: "chart", tone: "gold", title: "Your money", accent: "at a glance", text: "Move the figures and watch your cash flow, savings, insurance and retirement change at once." },
];
export const findTool = (slug) => tools.find((t) => t.slug === slug);
/** Tools that are calculators or pages of their own. */
export const moreTools = [["Financial Health Check", "/financial-health-check", "heart"], ["Planning Report", "/financial-plan", "document"], ["SIP vs Step-up SIP", "/calculators/step-up-sip", "growth"], ["SIP vs Lumpsum", "/calculators/sip-vs-lumpsum", "repeat"], ["Retirement Income", "/calculators/retirement-income", "armchair"], ["Inflation Impact", "/calculators/inflation", "coins"], ["Cost of Waiting", "/calculators/investment-delay", "clock"], ["Fund Comparison", "/mutual-funds/compare", "chart"]];

// Risk Profiler: every answer has 1 to 4 points.
export const questions = [
  ["time", "When will you need most of this money?", ["Within 3 years", "In 3 to 5 years", "In 5 to 10 years", "After more than 10 years"]],
  ["age", "What is your age?", ["Above 60", "46 to 60", "31 to 45", "30 or below"]],
  ["income", "How steady is your income?", ["It is uncertain at the moment", "It changes from month to month", "Mostly steady", "Steady, and likely to grow"]],
  ["reserve", "How many months of expenses do you keep in savings?", ["Less than 1 month", "1 to 3 months", "3 to 6 months", "More than 6 months"]],
  ["know", "How well do you know market investments?", ["I am new to them", "I know the basics", "I have invested for some years", "I have invested through rising and falling markets"]],
  ["fall", "Your investment falls by 20% in a few months. What do you do?", ["Sell everything", "Sell a part", "Wait", "Invest more, if my plan allows it"]],
  ["choice", "Which result in one year could you accept?", ["Never below zero, with small growth", "Between −5% and +10%", "Between −15% and +20%", "Between −30% and +35%"]],
  ["duty", "How much of your income goes into EMIs and fixed duties?", ["More than half", "About a third to a half", "Less than a third", "Almost nothing"]],
];
export const levels = [
  { key: "conservative", name: "Conservative", upTo: 13, mix: [15, 75, 10], text: "Keeping your money steady matters more to you than high growth. Large ups and downs would be hard, by time, by income or by feeling." },
  { key: "careful", name: "Moderately conservative", upTo: 18, mix: [30, 60, 10], text: "You accept small ups and downs for somewhat better growth, but steadiness comes first." },
  { key: "balanced", name: "Balanced", upTo: 23, mix: [50, 40, 10], text: "You can live with ups and downs when the money has several years to recover." },
  { key: "growth", name: "Growth", upTo: 28, mix: [65, 25, 10], text: "You have time and can accept strong ups and downs for the chance of higher long-term growth." },
  { key: "aggressive", name: "Aggressive growth", upTo: 32, mix: [75, 15, 10], text: "You have a long time ahead, a steady base and the calm to sit through large falls." },
];
export const mixNames = ["Equity", "Debt and deposits", "Gold"];

/** answers: { key: 0..3 }. Returns { result } or { error, field }. */
export function riskProfile(answers) {
  const open = questions.find(([k, , o]) => !Number.isInteger(answers[k]) || answers[k] < 0 || answers[k] >= o.length);
  if (open) return { error: "Please answer every question.", field: open[0] };
  const score = questions.reduce((n, [k]) => n + answers[k] + 1, 0);
  let at = levels.findIndex((l) => score <= l.upTo);
  const notes = [];
  // Money that is needed soon cannot wait for a recovery, whatever the other answers say.
  if (answers.time === 0 && at > 0) { at = 0; notes.push("You need the money within three years. We therefore show the lowest level, although your other answers would allow more."); }
  else if (answers.time === 1 && at > 2) { at = 2; notes.push("You need the money in three to five years. We therefore do not show a level above Balanced."); }
  if (answers.reserve <= 1) notes.push("Your savings cover less than three months. An emergency fund usually comes before market investments.");
  if (answers.duty === 0) notes.push("More than half of your income is already committed. Lower EMIs would give you more room for investments.");
  if (answers.fall === 0 && at > 1) notes.push("You would sell everything after a fall. In real life, that can turn a temporary fall into a lasting loss, so a calmer mix may suit you better.");
  return { result: { score, level: levels[at], at, notes } };
}

// Asset Allocation Analyzer
export const assets = [rs("equity", "Shares and equity mutual funds", 0, 0, 1000 * CRORE), rs("debt", "Debt funds, FD, PF, PPF and bonds", 0, 0, 1000 * CRORE), rs("gold", "Gold", 0, 0, 1000 * CRORE), rs("cash", "Savings account and cash", 0, 0, 1000 * CRORE), rs("property", "Property as an investment, not your home", 0, 0, 1000 * CRORE)];
const read = (fields, input) => {
  const values = {};
  for (const f of fields) {
    const raw = String(input[f.key] ?? "").trim(), n = Number(raw || 0);
    if (!Number.isFinite(n) || n < f.min || n > f.max) return { error: `${f.label}: enter a value from ${f.min} to ${f.max}.`, field: f.key };
    values[f.key] = n;
  }
  return { values };
};
export function allocation(input, level = 2) {
  const { values: v, error, field } = read(assets, input), example = levels[level];
  if (error) return { error, field };
  if (!example) return { error: "Please choose an example mix.", field: "level" };
  const total = assets.reduce((n, a) => n + v[a.key], 0);
  if (total <= 0) return { error: "Please enter at least one amount.", field: "equity" };
  const rows = assets.map((a) => ({ key: a.key, name: a.label, value: v[a.key], share: (v[a.key] / total) * 100 })), movable = v.equity + v.debt + v.cash + v.gold;
  // Property cannot be moved in parts, so the example mix covers the rest. Cash counts as debt.
  const now = [v.equity, v.debt + v.cash, v.gold], compare = mixNames.map((name, i) => ({ name, now: movable ? (now[i] / movable) * 100 : 0, example: example.mix[i], move: movable * (example.mix[i] / 100) - now[i] }));
  const big = [...rows].sort((a, b) => b.value - a.value)[0], hints = [];
  if (big.share > 60) hints.push(`${percent(big.share)} of your money is in one group: ${big.name}. One group then decides most of your result.`);
  if ((v.property / total) * 100 > 50) hints.push("More than half is in property. Property can take months to sell, so check how quickly you could reach money when you need it.");
  if ((v.cash / total) * 100 > 25) hints.push("More than a quarter is in savings accounts and cash. Beyond your emergency fund, rising prices slowly reduce its value.");
  if (v.cash === 0) hints.push("You entered no savings and no cash. Money for emergencies should be easy to reach.");
  return { values: v, result: { total, rows, compare, example, hints, fall: [10, 20, 30, 40].map((p) => ({ p, loss: (v.equity * p) / 100, share: ((v.equity * p) / total) })) } };
}

// Goal Planning Studio
export const goalNames = ["Child’s education", "Child’s marriage", "Buying a home", "Buying a car", "Retirement", "Starting a business", "Travel", "Another goal"];
export const MAX_STUDIO = 8;
export const goalFields = [rs("cost", "Cost today", "", 1000, 100 * CRORE), yr("years", "Years left", "", 1, 40), rs("saved", "Saved for it so far", 0, 0, 100 * CRORE)];
export const studioFields = [rs("spare", "What you can invest every month", 10_000, 0, 10 * CRORE), pc("inflation", "Yearly price rise", RATES.inflation, 0, 15), pc("rate", "Yearly return", RATES.rate, 1, 18), pc("raise", "Yearly increase of your SIP", 10, 0, 25, 1)];
/** Value after some years of a SIP of 1 that grows by `raise` percent every year. */
const raised = (rate, raise, years) => range(years - 1).reduce((n, y) => n + grow(sipValue((1 + raise / 100) ** y, rate, 12), rate, 0) * (1 + rate / 1200) ** ((years - 1 - y) * 12), 0);
/** goals: [{ name, cost, years, saved }] in the order of their importance. */
export function goalStudio(input, goals) {
  const { values: v, error, field } = read(studioFields, input);
  if (error) return { error, field };
  if (!goals.length) return { error: "Please add at least one goal.", field: "goal0" };
  const list = [];
  let left = v.spare;
  for (const [i, g] of goals.slice(0, MAX_STUDIO).entries()) {
    const at = { field: `goal${i}` }, { values: x, error: bad } = read(goalFields, g);
    if (!goalNames.includes(g.name)) return { error: `Goal ${i + 1}: choose a goal.`, ...at };
    if (bad || !String(g.cost).trim() || !String(g.years).trim() || !Number.isInteger(x.years)) return { error: `Goal ${i + 1}: ${bad || "enter the cost today and the years left."}`, ...at };
    const future = grow(x.cost, v.inflation, x.years), have = grow(x.saved, v.rate, x.years), gap = Math.max(0, future - have), need = sipFor(gap, v.rate, x.years * 12), given = Math.min(left, need);
    left -= given;
    list.push({ name: g.name, ...x, future, have, gap, need, first: gap / raised(v.rate, v.raise, x.years), once: gap / grow(1, v.rate, x.years), covered: need ? (given / need) * 100 : 100 });
  }
  const total = list.reduce((n, g) => n + g.need, 0), last = Math.max(...list.map((g) => g.years));
  // What all monthly amounts together grow to. Each goal takes its money out in its year.
  const data = yearly(last, (y) => list.reduce((n, g) => n + (y <= g.years ? sipValue(g.need, v.rate, y * 12) + grow(g.saved, v.rate, y) : 0), 0));
  return { values: v, result: { goals: list, total, left: v.spare - total, chart: { title: "Money for your goals over the years", xLabel: "Year", x: range(last), series: [line("Savings for all goals", data)] } } };
}

// Dashboard
export function dashboard(input) {
  const out = checkHealth(input);
  if (!out.result) return out;
  const { values: v, result: r } = out, n = v.retire - v.age, spare = Math.max(0, v.income - v.expenses - v.emi - v.sip);
  return { values: v, result: { ...r, flow: [["Expenses", v.expenses], ["EMIs", v.emi], ["Investments", v.sip], ["Free", spare]], over: v.expenses + v.emi + v.sip > v.income,
    chart: { title: `Investments until the age of ${v.retire}`, xLabel: "Age", x: range(n).map((y) => v.age + y), series: [line("Estimated value", yearly(n, (y) => grow(v.investments, RATES.rate, y) + sipValue(v.sip, RATES.rate, y * 12))), line("Money put in", yearly(n, (y) => v.investments + v.sip * 12 * y))] } } };
}

// PDF reports
const LEARN = "Educational observation", GIVEN = "Provided by you", SUM = "Calculated estimate", END = "Discuss these points with a qualified professional before you decide.";
const NOTES = ["Example mixes are for learning. They are not a recommendation to buy or sell anything.", "GRINVEST did not check the details you entered. They were not stored on the website."];
export const riskReport = (answers, { score, level, notes }, name) => ({
  file: "Risk Profile", title: "Financial Risk Profile", subtitle: "An educational summary of your answers", person: [["Prepared for", name]], main: ["Your risk level", level.name], facts: [["Points", `${score} of 32`]],
  sections: [{ title: "Your answers", tag: GIVEN, table: { rows: questions.map(([k, q, o]) => [q, o[answers[k]]]) } }, { title: "What this level means", tag: LEARN, text: level.text, ...(notes.length && { list: notes }) },
    { title: "Example mix for this level", tag: LEARN, table: { head: ["Group", "Share"], rows: mixNames.map((m, i) => [m, `${level.mix[i]}%`]) } }, { title: "Next steps", tag: LEARN, list: ["Repeat the questions once a year and after big changes in life.", "Compare the riskometer of a scheme with your level before you invest.", END] }],
  assumptions: ["Every answer has 1 to 4 points. The sum of the points gives the level.", "Money that is needed within three years always gives the lowest level."], notes: NOTES,
});
export const allocationReport = ({ result: r }, name) => ({
  file: "Asset Allocation", title: "Asset Allocation Analysis", subtitle: "How your money is divided today", person: [["Prepared for", name]], main: ["Total of what you entered", money(r.total)],
  sections: [{ title: "Your assets", tag: GIVEN, table: { head: ["Group", "Value", "Share"], rows: r.rows.map((x) => [x.name, money(x.value), percent(x.share)]) } },
    { title: `Compared with the example mix “${r.example.name}”`, tag: LEARN, table: { head: ["Group", "Now", "Example", "Difference"], rows: r.compare.map((c) => [c.name, percent(c.now), `${c.example}%`, `${c.move < 0 ? "− " : "+ "}${money(Math.abs(c.move))}`]) }, text: "Property is left out of this comparison, and cash counts as debt." },
    { title: "If share prices fall", tag: SUM, table: { head: ["Fall of the equity part", "Your loss on paper", "Of everything"], rows: r.fall.map((f) => [`${f.p}%`, money(f.loss), percent(f.share)]) } }, { title: "What we noticed", tag: LEARN, list: [...(r.hints.length ? r.hints : ["No single group is unusually large."]), END] }],
  assumptions: ["The values are those of today, as you entered them.", "Taxes, exit loads and the cost of selling are not included."], notes: NOTES,
});
export const goalReport = ({ values: v, result: r }, name) => ({
  file: "Goal Plan", title: "Goal Planning Report", subtitle: "Educational estimates for your goals", person: [["Prepared for", name]], main: ["Estimated monthly investment for all goals", money(r.total)], facts: [["You can invest every month", money(v.spare)], [r.left < 0 ? "Missing every month" : "Left every month", money(Math.abs(r.left))]],
  sections: [{ title: "Your goals in order", tag: GIVEN, table: { head: ["Goal", "Cost today", "Years", "Saved so far"], rows: r.goals.map((g, i) => [`${i + 1}. ${g.name}`, money(g.cost), String(g.years), money(g.saved)]) } },
    { title: "What each goal may need", tag: SUM, table: { head: ["Goal", "Future cost", "Per month", `First year, +${v.raise}% a year`, "Or once today"], rows: r.goals.map((g) => [g.name, money(g.future), money(g.need), money(g.first), money(g.once)]) }, chart: r.chart },
    { title: "What your monthly amount covers", tag: SUM, table: { head: ["Goal", "Covered"], rows: r.goals.map((g) => [g.name, `${Math.round(g.covered)}%`]) }, text: "Your monthly amount is given to the goals in your order." }, { title: "Next steps", tag: LEARN, list: ["Give important goals more time or a lower cost if they are not covered.", "Check the plan once a year.", END] }],
  assumptions: [`Prices rise by ${v.inflation}% a year.`, `Investments return ${v.rate}% a year. Real returns go up and down and are not guaranteed.`, "Taxes, exit loads and fund expenses are not included."], notes: NOTES.slice(1),
});
