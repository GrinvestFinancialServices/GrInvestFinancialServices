// Financial Health Check and Financial Planning Report. Both run in the visitor's browser and store nothing.
// The marks compare the figures with common rules of thumb. They are education, not advice.
import { corpusFor, grow, line, pc, rs, sipFor, sipValue, yearly } from "./calculator-parts.js";
import { calculate } from "./calculators.js";
import { money, percent } from "./format.js";

const LAKH = 100_000, CRORE = 100 * LAKH, UNTIL = 85;
const age = (key, label, def, min, max) => ({ key, label, def, min, max, step: 1, unit: "years" });
const people = { key: "family", label: "People who depend on your income", def: 2, min: 0, max: 15, step: 1, unit: "people" };

const you = [age("age", "Your age", 32, 18, 75), age("retire", "Age at which you want to retire", 60, 35, 80), people];
const month = [rs("income", "Monthly income, after tax", 80_000, 1000, 10 * CRORE), rs("expenses", "Monthly expenses, without EMIs", 40_000, 500, 10 * CRORE), rs("emi", "Loan EMIs per month", 0, 0, 10 * CRORE), rs("sip", "Monthly SIP and other regular investments", 5000, 0, 10 * CRORE)];
const owned = [rs("savings", "Savings in bank and FD", 150_000, 0, 1000 * CRORE), rs("investments", "Investments (mutual funds, shares, PF, other)", 300_000, 0, 1000 * CRORE), rs("loans", "Loans still to repay", 0, 0, 1000 * CRORE)];
const cover = [rs("life", "Life insurance cover", 0, 0, 1000 * CRORE), rs("health", "Health insurance cover", 0, 0, 100 * CRORE)];
export const RATES = { inflation: 6, rate: 11, after: 7 };
export const groups = [["About you", you], ["Every month", month], ["What you own and owe", owned], ["Insurance", cover]];
export const planGroups = [...groups, ["Assumptions", [pc("inflation", "Yearly price rise", RATES.inflation, 0, 15), pc("rate", "Yearly return before retirement", RATES.rate, 1, 18), pc("after", "Yearly return after retirement", RATES.after, 1, 12)]]];
export const goalChoices = ["Child’s education", "Child’s marriage", "Buying a home", "Buying a car", "Starting a business", "Travel", "Another goal"];
export const MAX_GOALS = 5;

const check = (v) => (v.retire <= v.age ? "The retirement age must be higher than your age." : null);
const PASS = "ok", WATCH = "watch", ACT = "act";
export const marks = { ok: "On track", watch: "Can improve", act: "Needs attention" };
const grade = (v, good, fair) => (v >= good ? PASS : v >= fair ? WATCH : ACT);

/** Money needed at retirement, so that today's expenses can go on until the age of 85. */
function retirement({ age: now, retire, expenses, investments, sip }, { inflation, rate, after }) {
  const years = retire - now, months = Math.max(1, UNTIL - retire) * 12, first = grow(expenses, inflation, years), corpus = corpusFor(first, inflation, after, months);
  const have = grow(investments, rate, years), byInvestments = Math.max(0, corpus - have);
  return { years, first, corpus, have, bySip: sipValue(sip, rate, years * 12), gap: byInvestments, need: sipFor(byInvestments, rate, years * 12) };
}

function review(v, rates) {
  const left = v.income - v.expenses - v.emi, share = (left / v.income) * 100, out = v.expenses + v.emi, months = v.savings / out, emi = (v.emi / v.income) * 100, invest = (v.sip / v.income) * 100;
  const lifeNeed = v.family ? v.income * 12 * 10 + v.loans : v.loans, r = retirement(v, rates), ready = r.corpus ? ((r.have + r.bySip) / r.corpus) * 100 : 100;
  const areas = [
    { key: "cashflow", title: "Income and expenses", status: grade(share, 20, 5), value: left < 0 ? `${money(-left)} more goes out than comes in` : `${percent(share)} of your income is left`, text: "A common guide is to keep at least 20% of the income for savings and investments.", step: left < 0 ? "List your expenses for one month and find what can be reduced, because more money goes out than comes in." : "Look for expenses that can be reduced, so that more of the income can be saved." },
    { key: "emergency", title: "Emergency savings", status: grade(months, 6, 3), value: `${months.toFixed(1)} months of expenses`, text: "A common guide is to keep about six months of expenses and EMIs where you can reach them quickly.", step: `Build your emergency savings towards ${money(out * 6)}, which is six months of expenses and EMIs.` },
    { key: "loans", title: "Loans", status: emi <= 30 ? PASS : emi <= 40 ? WATCH : ACT, value: v.emi ? `EMIs take ${percent(emi)} of your income` : v.loans ? "No EMI was entered" : "No loans", text: "Many lenders look for total EMIs below about 40% of the income.", step: "Avoid new loans for now, and check whether the costliest loan can be repaid earlier." },
    { key: "investments", title: "Regular investments", status: grade(invest, 15, 5), value: v.sip ? `${percent(invest)} of your income, ${money(v.sip)} a month` : "No regular investment", text: "Regular investing over many years usually matters more than the right moment to start.", step: "Think about a monthly amount that you can invest regularly, and raise it when your income grows." },
    { key: "life", title: "Life insurance", status: lifeNeed <= 0 ? PASS : grade(v.life / lifeNeed, 1, 0.5), value: `${money(v.life)} cover`, text: v.family ? `A common guide is ten times the yearly income plus loans. In your case that is about ${money(lifeNeed)}.` : "Nobody depends on your income, so this is mainly about loans that others would have to repay.", step: `Review your life cover. The common guide gives about ${money(lifeNeed)}.` },
    { key: "health", title: "Health insurance", status: grade(v.health, 10 * LAKH, 5 * LAKH), value: v.health ? `${money(v.health)} cover` : "No cover", text: "Hospital costs differ by city and family size. We mark ₹10 lakh or more as on track, and ₹5 lakh or more as a start.", step: "Review your health cover for yourself and your family, also if your employer covers you." },
    { key: "retirement", title: "Retirement", status: grade(ready, 100, 50), value: `About ${Math.min(999, Math.round(ready))}% of the estimated need`, text: `Your investments and SIPs may grow to about ${money(r.have + r.bySip)} by the age of ${v.retire}. The estimated need is ${money(r.corpus)}.`, step: `Plan for retirement early. ${r.years > 1 ? `You have ${r.years} years left until the age of ${v.retire}.` : "You are close to your retirement age."}` },
  ];
  const worst = [...areas].filter((a) => a.status !== PASS).sort((a, b) => (a.status === ACT ? 0 : 1) - (b.status === ACT ? 0 : 1));
  return { left, share, out, worth: v.savings + v.investments - v.loans, lifeNeed, retirement: r, areas, good: areas.filter((a) => a.status === PASS).length, steps: worst.map((a) => a.step) };
}

/** Returns { values, result } or { error, field }. */
export const checkHealth = (input) => calculate({ fields: groups.flatMap(([, f]) => f), check, run: (v) => review(v, RATES) }, input);

/** goals: [{ name, cost, years }] as typed. */
export function makePlan(input, goals = []) {
  const list = [];
  for (const [i, g] of goals.slice(0, MAX_GOALS).entries()) {
    const cost = Number(g.cost), years = Number(g.years);
    if (!goalChoices.includes(g.name)) return { error: `Goal ${i + 1}: choose a goal.`, field: `goal${i}` };
    if (!g.cost || !(cost >= 1000 && cost <= 100 * CRORE)) return { error: `Goal ${i + 1}: enter today’s cost, from ₹1,000 to ₹100 crore.`, field: `goal${i}` };
    if (!g.years || !(Number.isInteger(years) && years >= 1 && years <= 40)) return { error: `Goal ${i + 1}: enter 1 to 40 years.`, field: `goal${i}` };
    list.push({ name: g.name, cost, years });
  }
  return calculate({
    fields: planGroups.flatMap(([, f]) => f), check,
    run(v) {
      const base = review(v, v), goalRows = list.map((g) => { const future = grow(g.cost, v.inflation, g.years); return { ...g, future, need: sipFor(future, v.rate, g.years * 12) }; });
      const forGoals = goalRows.reduce((n, g) => n + g.need, 0), total = forGoals + base.retirement.need, y = base.retirement.years;
      return {
        ...base, goals: goalRows, forGoals, total, spare: base.left - total,
        chart: { title: "Money for retirement: your present investments and SIPs compared with the planned amount", xLabel: "Age", x: yearly(y, (k) => v.age + k), series: [line("Present path", yearly(y, (k) => grow(v.investments, v.rate, k) + sipValue(v.sip, v.rate, k * 12))), line("With the planned amount", yearly(y, (k) => grow(v.investments, v.rate, k) + sipValue(base.retirement.need, v.rate, k * 12)))] },
      };
    },
  }, input);
}

// Reports
const GIVEN = "Provided by you", SUM = "Calculated estimate", LEARN = "Educational observation";
const textOf = (f, v) => (f.unit === "₹" ? money(v) : f.unit === "%" ? `${v}%` : `${v} ${f.unit}`);
const rowsOf = (fields, v) => fields.map((f) => [f.label, textOf(f, v[f.key])]);
const STEPS_END = "Discuss these points with a qualified professional before you decide.";
const NOTES = ["The marks use common rules of thumb. Your own situation may need something different.", "GRINVEST did not check the figures you entered. They were not stored on the website."];
const areaTable = (areas) => ({ head: ["Area", "Mark", "Your figure"], left: 3, rows: areas.map((a) => [a.title, marks[a.status], a.value]) });

export function healthReport({ values: v, result: r }, name) {
  return {
    file: "Financial Health Check", title: "Financial Health Check", subtitle: "An educational summary of the details you entered", person: [["Prepared for", name]], main: ["Areas on track", `${r.good} of ${r.areas.length}`],
    facts: [["Left every month after expenses and EMIs", money(r.left).replace("-", "−")], ["What you own minus loans", money(r.worth).replace("-", "−")]],
    sections: [
      ...groups.map(([title, fields]) => ({ title, tag: GIVEN, table: { rows: rowsOf(fields, v) } })), { title: "Your summary", tag: SUM, table: areaTable(r.areas) },
      { title: "What the marks mean", tag: LEARN, list: r.areas.map((a) => `${a.title}: ${a.text}`) }, { title: "Suggested next steps", tag: LEARN, list: [...(r.steps.length ? r.steps : ["Your figures meet all the common guides. Review them once a year and after big changes in life."]), STEPS_END] },
    ],
    assumptions: assumed(RATES), notes: NOTES,
  };
}
const assumed = ({ inflation, rate, after }) => [`Prices rise by ${inflation}% a year.`, `Investments return ${rate}% a year before retirement and ${after}% a year after it. Real returns go up and down and are not guaranteed.`, `Retirement money has to last until the age of ${UNTIL}, or for one year if you retire later. Pension and other income after retirement are not included.`, "Taxes, exit loads and fund expenses are not included."];

export function planReport({ values: v, result: r }, name) {
  const p = r.retirement, [, ...rest] = planGroups[0][1];
  return {
    file: "Financial Planning Report", title: "Personalized Financial Planning Report", subtitle: "Educational estimates based on the details you entered", person: [["Prepared for", name]], main: ["Estimated monthly investment for retirement and all goals", money(r.total)],
    sections: [
      { title: "1. Client information", tag: GIVEN, table: { rows: [...(name ? [["Name", name]] : []), ["Age", `${v.age} years`], ...rowsOf(rest, v)] } },
      { title: "2. Present financial position", tag: SUM, table: { rows: [["Savings and investments", money(v.savings + v.investments)], ["Loans", money(v.loans)], ["What you own minus loans", money(r.worth).replace("-", "−")]] } },
      { title: "3. Income and expenses", tag: GIVEN, table: { rows: [...rowsOf(month.slice(0, 3), v), ["Left every month", money(r.left).replace("-", "−")]] } },
      { title: "4. Savings and investments", tag: GIVEN, table: { rows: rowsOf([...owned.slice(0, 2), month[3]], v) } },
      { title: "5. Your goals", tag: GIVEN, ...(r.goals.length ? { table: { head: ["Goal", "Cost today", "Years left"], rows: r.goals.map((g) => [g.name, money(g.cost), String(g.years)]) } } : { text: "You did not add a goal besides retirement." }) },
      ...(r.goals.length ? [
        { title: "6. Future cost of each goal", tag: SUM, table: { head: ["Goal", "Cost today", `Estimated cost, prices +${v.inflation}% a year`], rows: r.goals.map((g) => [g.name, money(g.cost), money(g.future)]) } },
        { title: "7. Effect of rising prices", tag: SUM, text: `At ${v.inflation}% a year, your goals cost ${money(r.goals.reduce((n, g) => n + g.cost, 0))} in today’s money and about ${money(r.goals.reduce((n, g) => n + g.future, 0))} when you need them. Some costs, such as education, may rise faster.` },
      ] : [{ title: "6 and 7. Effect of rising prices", tag: SUM, text: `Your monthly expenses of ${money(v.expenses)} may become about ${money(p.first)} by the age of ${v.retire}, if prices rise by ${v.inflation}% a year.` }]),
      { title: "8. Estimated monthly investment", tag: SUM, table: { head: ["For", "Per month"], rows: [...r.goals.map((g) => [g.name, money(g.need)]), ["Retirement", money(p.need)], ["Total", money(r.total)], [r.spare < 0 ? "Missing compared with what is left every month" : "Still left after this amount", money(Math.abs(r.spare))]] }, text: "The goals start from zero. Your present investments are counted for retirement only." },
      { title: "9. Retirement estimate", tag: SUM, table: { rows: [["Years until retirement", String(p.years)], ["Monthly expenses at that time", money(p.first)], ["Money needed at retirement", money(p.corpus)], ["Present investments may grow to", money(p.have)], ["Present monthly investments may grow to", money(p.bySip)]] }, chart: r.chart },
      { title: "10. Insurance", tag: LEARN, table: { rows: rowsOf(cover, v) }, list: r.areas.filter((a) => a.key === "life" || a.key === "health").map((a) => `${a.title}: ${a.text}`) },
      { title: "11. Areas to look at", tag: LEARN, table: areaTable(r.areas) },
      { title: "12. Suggested next steps", tag: LEARN, list: [...(r.spare < 0 ? ["The estimated amount is higher than what is left every month. You could give a goal more time, reduce its cost, or start with the most important one."] : []), ...r.steps, STEPS_END] },
    ],
    assumptions: assumed(v), notes: NOTES,
  };
}
