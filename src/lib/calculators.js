// All calculators. The pages, the AI assistant and the tests share this list. The first 20 are here and also on the home page,
// the others are in calculators-more.js. Rates are yearly percentages. Every result is an estimate, never a promise.
import { COSTS, MARKET, corpusFor, grow, line, mo, monthly, pc, range, rs, sipFor, sipValue, yearly, years, yr } from "./calculator-parts.js";
import { moreCalculators } from "./calculators-more.js";

export { sipFor, sipValue };

export const emi = (p, r, months) => {
  const i = monthly(r);
  return i ? (p * i * (1 + i) ** months) / ((1 + i) ** months - 1) : p / months;
};
const owed = (p, r, months, k) => {
  const i = monthly(r);
  return Math.max(0, i ? p * (1 + i) ** k - emi(p, r, months) * (((1 + i) ** k - 1) / i) : p - (p / months) * k);
};

const LOAN = ["Interest is charged monthly on the reducing balance, and the rate stays the same for the full tenure.", "Processing fees, insurance and taxes are not included. Your lender’s figures are final."];

function loan({ amount, rate, years: y }) {
  const n = y * 12, e = emi(amount, rate, n), total = e * n;
  return {
    main: ["Monthly EMI", e],
    rows: [["Loan amount", amount], ["Total interest", total - amount], ["Total payment", total]],
    split: [["Principal", amount], ["Interest", total - amount]],
    chart: { title: "Loan balance at the end of each year", ...years(y), series: [line("Balance left", yearly(y, (k) => owed(amount, rate, n, k * 12)))] },
  };
}

// Future cost of a goal and the monthly investment that could fund it.
function goal({ cost, years: y, inflation, rate, saved }) {
  const future = grow(cost, inflation, y), have = grow(saved, rate, y), gap = Math.max(0, future - have), sip = sipFor(gap, rate, y * 12);
  return {
    main: ["Monthly investment needed", sip],
    rows: [["Cost in today’s money", cost], [`Estimated cost after ${y} years`, future], ["Your current savings may grow to", have], ["Remaining amount to build", gap]],
    chart: {
      title: "Your investments compared with the rising cost", ...years(y),
      series: [line("Your investments", yearly(y, (k) => grow(saved, rate, k) + sipValue(sip, rate, k * 12))), line("Cost of the goal", yearly(y, (k) => grow(cost, inflation, k)))],
    },
  };
}
const goalFields = (label, cost, y, inflation) => [rs("cost", label, cost, 10_000, 100_000_000, 10_000), yr("years", "Years until you need it", y, 1, 35), pc("inflation", "Expected yearly price rise", inflation, 0, 20), pc("rate", "Expected yearly return", 11), rs("saved", "Already saved for this", 100_000, 0, 100_000_000, 10_000)];
const goalNotes = ["You invest at the start of every month and existing savings grow at the same return.", MARKET, COSTS];

const loanCalc = (slug, name, blurb, amount, rate, y, maxY, about) => ({
  slug, name, blurb, about, group: "Loan", assumptions: LOAN, run: loan,
  fields: [rs("amount", "Loan amount", amount, 10_000, 200_000_000, 10_000), pc("rate", "Interest rate (yearly)", rate, 1, 36, 0.05), yr("years", "Loan tenure", y, 1, maxY)],
});

export const calculators = [
  {
    slug: "sip", name: "SIP", group: "SIP", blurb: "See how a monthly investment may grow over time.",
    about: "A Systematic Investment Plan (SIP) puts a fixed amount into a mutual fund every month. This calculator estimates its value when the amount, the period and the return stay constant.",
    fields: [rs("amount", "Monthly investment", 5000, 100, 1_000_000), pc("rate", "Expected yearly return", 12), yr("years", "Time period", 10)],
    assumptions: ["You invest at the start of every month and returns are added monthly.", MARKET, COSTS],
    run({ amount, rate, years: y }) {
      const value = sipValue(amount, rate, y * 12), put = amount * y * 12;
      return {
        main: ["Estimated value", value], rows: [["Amount invested", put], ["Estimated growth", value - put]], split: [["Invested", put], ["Growth", value - put]],
        chart: { title: "Estimated value compared with the amount invested", ...years(y), series: [line("Estimated value", yearly(y, (k) => sipValue(amount, rate, k * 12))), line("Amount invested", yearly(y, (k) => amount * 12 * k))] },
      };
    },
  },
  {
    slug: "lumpsum", name: "Lumpsum", group: "Investment", blurb: "Estimate the growth of a one-time investment.",
    about: "A lumpsum is money invested once and left to grow. This calculator compounds it every year at the return you expect.",
    fields: [rs("amount", "One-time investment", 100_000, 500, 100_000_000, 1000), pc("rate", "Expected yearly return", 12), yr("years", "Time period", 10)],
    assumptions: ["Returns are added once a year.", MARKET, COSTS],
    run({ amount, rate, years: y }) {
      const value = grow(amount, rate, y);
      return {
        main: ["Estimated value", value], rows: [["Amount invested", amount], ["Estimated growth", value - amount]], split: [["Invested", amount], ["Growth", value - amount]],
        chart: { title: "Estimated value compared with the amount invested", ...years(y), series: [line("Estimated value", yearly(y, (k) => grow(amount, rate, k))), line("Amount invested", yearly(y, () => amount))] },
      };
    },
  },
  {
    slug: "stp", name: "STP", group: "Investment", blurb: "Plan a monthly transfer from one fund to another.",
    about: "A Systematic Transfer Plan (STP) keeps your money in one fund, often a liquid or debt fund, and moves a fixed amount to another fund every month.",
    fields: [rs("amount", "Amount in the first fund", 600_000, 1000, 100_000_000, 1000), rs("transfer", "Monthly transfer", 50_000, 500, 10_000_000), pc("from", "Yearly return of the first fund", 6), pc("to", "Yearly return of the second fund", 12), mo("months", "Transfer period", 12, 1, 60)],
    assumptions: ["Both funds grow monthly, and each transfer happens at the end of the month.", "Transfers stop when the first fund is empty. A transfer counts as a redemption for tax, which is not included.", MARKET],
    run({ amount, transfer, from, to, months }) {
      let a = amount, b = 0, moved = 0;
      const A = [a], B = [b];
      for (let k = 0; k < months; k++) {
        a *= 1 + monthly(from); b *= 1 + monthly(to);
        const t = Math.min(a, transfer);
        a -= t; b += t; moved += t; A.push(a); B.push(b);
      }
      return {
        main: ["Estimated total value", a + b], rows: [["Left in the first fund", a], ["Value of the second fund", b], ["Total transferred", moved], ["Estimated growth", a + b - amount]],
        chart: { title: "Value of each fund by month", xLabel: "Month", x: range(months), series: [line("Second fund", B), line("First fund", A)] },
      };
    },
  },
  {
    slug: "swp", name: "SWP", group: "Income", blurb: "Check how long your money may last with monthly withdrawals.",
    about: "A Systematic Withdrawal Plan (SWP) pays you a fixed amount from your investment every month while the rest stays invested.",
    fields: [rs("amount", "Total investment", 5_000_000, 10_000, 500_000_000, 10_000), rs("withdraw", "Monthly withdrawal", 30_000, 500, 10_000_000), pc("rate", "Expected yearly return", 8), yr("years", "Time period", 20)],
    assumptions: ["Returns are added monthly, and you withdraw at the end of each month.", "Falling markets early in the plan can use up the money much faster than shown.", MARKET, COSTS],
    run({ amount, withdraw, rate, years: y }) {
      let left = amount, taken = 0, last = 0;
      const data = [left];
      for (let k = 1; k <= y * 12; k++) {
        left *= 1 + monthly(rate);
        const w = Math.min(left, withdraw);
        left -= w; taken += w;
        if (w > 0) last = k;
        if (k % 12 === 0) data.push(left);
      }
      return {
        main: ["Estimated balance left", left], rows: [["Total withdrawn", taken], ["Withdrawals continue for", last, "duration"]],
        note: left < 1 ? "At this rate, the money may run out before the period ends. Try a lower withdrawal or a shorter period." : undefined,
        chart: { title: "Balance left at the end of each year", ...years(y), series: [line("Balance left", data)] },
      };
    },
  },
  {
    slug: "investment-delay", name: "SIP Delay Cost", group: "SIP", blurb: "See what waiting to start a SIP could cost you.",
    about: "Starting later leaves fewer months for your money to compound. This calculator compares starting a SIP today with starting it after a delay, both ending on the same date.",
    fields: [rs("amount", "Monthly investment", 10_000, 100, 1_000_000), pc("rate", "Expected yearly return", 12), yr("years", "Time until your goal", 20, 2), yr("delay", "Delay before starting", 3, 1, 39)],
    check: (v) => v.delay >= v.years && "The delay must be shorter than the time until your goal.",
    assumptions: ["Both plans end on the same date, so the delayed plan has fewer instalments.", MARKET, COSTS],
    run({ amount, rate, years: y, delay }) {
      const now = sipValue(amount, rate, y * 12), later = sipValue(amount, rate, (y - delay) * 12);
      return {
        main: ["Estimated cost of waiting", now - later], rows: [["If you start today", now], [`If you start after ${delay} year${delay > 1 ? "s" : ""}`, later], ["Instalments you would skip", amount * 12 * delay], ["SIP needed later to catch up", sipFor(now, rate, (y - delay) * 12)]],
        chart: { title: "Starting today compared with starting later", ...years(y), series: [line("Start today", yearly(y, (k) => sipValue(amount, rate, k * 12))), line("Start later", yearly(y, (k) => sipValue(amount, rate, Math.max(0, k - delay) * 12)))] },
      };
    },
  },
  {
    slug: "retirement", name: "Retirement Corpus", group: "Planning", blurb: "Estimate the corpus you may need to retire.",
    about: "This calculator raises your present monthly expenses by inflation until you retire, and then estimates the money needed to pay for the years after that.",
    fields: [{ ...yr("age", "Your age", 35, 18, 70) }, { ...yr("retireAge", "Retirement age", 60, 35, 75) }, { ...yr("lifeAge", "Plan until age", 85, 60, 100) }, rs("expenses", "Monthly expenses today", 50_000, 5000, 5_000_000, 1000), pc("inflation", "Expected inflation", 6, 0, 15), pc("before", "Yearly return before retirement", 11), pc("after", "Yearly return after retirement", 7), rs("saved", "Retirement savings so far", 500_000, 0, 500_000_000, 10_000)],
    check: (v) => (v.retireAge <= v.age ? "The retirement age must be more than your age." : v.lifeAge <= v.retireAge && "The planning age must be more than your retirement age."),
    assumptions: ["Expenses rise every month with inflation, before and after retirement, and are withdrawn at the start of the month.", "The corpus is used up by the age you plan until. Pension and other income are not counted.", MARKET, "Taxes are not included."],
    run({ age, retireAge, lifeAge, expenses, inflation, before, after, saved }) {
      const y = retireAge - age, m = (lifeAge - retireAge) * 12, first = grow(expenses, inflation, y);
      const corpus = corpusFor(first, inflation, after, m);
      const have = grow(saved, before, y), gap = Math.max(0, corpus - have), sip = sipFor(gap, before, y * 12);
      return {
        main: ["Estimated corpus needed", corpus], rows: [["Monthly expenses at retirement", first], ["Your savings may grow to", have], ["Remaining amount to build", gap], ["Monthly investment needed", sip]],
        chart: { title: "Building the corpus until retirement", xLabel: "Age", x: range(y).map((k) => age + k), series: [line("Your investments", yearly(y, (k) => grow(saved, before, k) + sipValue(sip, before, k * 12))), line("Amount you put in", yearly(y, (k) => saved + sip * 12 * k))] },
      };
    },
  },
  {
    slug: "life-insurance", name: "Life Insurance", group: "Planning", blurb: "Estimate the life cover your family may need.",
    about: "This needs-based estimate adds your family’s future expenses, loans and goals, and then subtracts the savings and cover you already have.",
    fields: [rs("expenses", "Family’s monthly expenses", 40_000, 1000, 5_000_000, 1000), yr("years", "Years they need support", 20, 1, 45), pc("inflation", "Expected inflation", 6, 0, 15), pc("rate", "Yearly return on the claim money", 7, 0, 15), rs("loans", "Loans to be repaid", 2_000_000, 0, 500_000_000, 10_000), rs("goals", "Future goals (education, marriage)", 2_500_000, 0, 500_000_000, 10_000), rs("saved", "Savings and investments", 1_000_000, 0, 500_000_000, 10_000), rs("cover", "Existing life cover", 0, 0, 500_000_000, 100_000)],
    assumptions: ["The claim money is invested, and the family withdraws rising expenses from it every year.", "Goals are counted in today’s money.", "Your insurer decides the cover you can get, based on income, age and health."],
    run({ expenses, years: y, inflation, rate, loans, goals, saved, cover }) {
      const q = (1 + inflation / 100) / (1 + rate / 100), a = expenses * 12, living = Math.abs(q - 1) < 1e-9 ? a * y : (a * (1 - q ** y)) / (1 - q);
      const total = living + loans + goals, need = Math.max(0, total - saved - cover);
      return {
        main: ["Suggested additional cover", need], rows: [["For living expenses", living], ["For loans", loans], ["For future goals", goals], ["Less savings and existing cover", -(saved + cover)]],
        note: need === 0 ? "By this estimate, your savings and existing cover meet the need. Review it when your life changes." : undefined,
        chart: { title: "Money needed today for each number of support years", ...years(y), series: [line("Total need", yearly(y, (k) => loans + goals + (Math.abs(q - 1) < 1e-9 ? a * k : (a * (1 - q ** k)) / (1 - q))))] },
      };
    },
  },
  { slug: "education-cost", name: "Child Education", group: "Planning", blurb: "Plan for the future cost of your child’s education.", about: "Education costs usually rise faster than general prices. This calculator estimates the future cost of a course and the monthly investment that could pay for it.", fields: goalFields("Cost of the course today", 1_500_000, 12, 9), assumptions: goalNotes, run: goal },
  { slug: "marriage-expense", name: "Child Marriage Planning", group: "Planning", blurb: "Estimate wedding costs and start saving early.", about: "Enter what the wedding would cost today. The calculator estimates the cost on the future date and the monthly investment that could pay for it.", fields: goalFields("Cost of the wedding today", 2_000_000, 15, 7), assumptions: goalNotes, run: goal },
  { slug: "goal-planning", name: "Goal-Based SIP", group: "Planning", blurb: "Turn any goal into a monthly investment.", about: "Use this for a home down payment, a car, a holiday or an emergency fund. Enter today’s cost and the calculator does the rest.", fields: goalFields("Cost of the goal today", 1_000_000, 7, 6), assumptions: goalNotes, run: goal },
  {
    slug: "inflation", name: "Inflation", group: "Planning", blurb: "See how rising prices change the value of money.",
    about: "Inflation means the same things cost more every year. This calculator shows the future cost of today’s expenses and what today’s money will be worth.",
    fields: [rs("amount", "Amount today", 100_000, 100, 500_000_000, 1000), pc("inflation", "Expected inflation", 6, 0, 20), yr("years", "Time period", 15, 1, 50)],
    assumptions: ["Prices rise by the same percentage every year. Actual inflation changes from year to year and differs by item."],
    run({ amount, inflation, years: y }) {
      return {
        main: ["Future cost of the same things", grow(amount, inflation, y)], rows: [["Extra money needed", grow(amount, inflation, y) - amount], ["What today’s amount will be worth", amount / (1 + inflation / 100) ** y]],
        chart: { title: "Future cost and buying power", ...years(y), series: [line("Future cost", yearly(y, (k) => grow(amount, inflation, k))), line("Buying power", yearly(y, (k) => amount / (1 + inflation / 100) ** k))] },
      };
    },
  },
  {
    slug: "cagr", name: "CAGR", group: "Investment", blurb: "Find the yearly growth rate of an investment.",
    about: "Compound Annual Growth Rate (CAGR) is the steady yearly rate that would take an investment from its starting value to its final value.",
    fields: [rs("start", "Starting value", 100_000, 1, 1_000_000_000, 1000), rs("end", "Final value", 200_000, 1, 1_000_000_000, 1000), yr("years", "Time period", 6, 1, 50)],
    assumptions: ["No money was added or withdrawn in between. For a SIP, use XIRR instead of CAGR.", "Past growth does not predict future growth."],
    run({ start, end, years: y }) {
      const r = ((end / start) ** (1 / y) - 1) * 100;
      return {
        main: ["CAGR", r, "percent"], rows: [["Total gain or loss", end - start], ["Total growth", (end / start - 1) * 100, "percent"]],
        chart: { title: "Steady growth at this CAGR", ...years(y), series: [line("Value", yearly(y, (k) => grow(start, r, k)))] },
      };
    },
  },
  {
    slug: "step-up-sip", name: "Step-up SIP", group: "SIP", blurb: "Raise your SIP every year as your income grows.",
    about: "A step-up SIP raises your monthly investment by a fixed percentage every year. Even a small yearly increase can make a large difference over a long period.",
    fields: [rs("amount", "Starting monthly investment", 5000, 100, 1_000_000), pc("step", "Increase every year", 10, 0, 50, 1), pc("rate", "Expected yearly return", 12), yr("years", "Time period", 15)],
    assumptions: ["You invest at the start of every month and raise the amount once every 12 months.", MARKET, COSTS],
    run({ amount, step, rate, years: y }) {
      let value = 0, put = 0, p = amount;
      const V = [0], P = [0];
      for (let k = 1; k <= y * 12; k++) {
        value = (value + p) * (1 + monthly(rate)); put += p;
        if (k % 12 === 0) { V.push(value); P.push(put); p *= 1 + step / 100; }
      }
      const flat = sipValue(amount, rate, y * 12);
      return {
        main: ["Estimated value", value], rows: [["Amount invested", put], ["Estimated growth", value - put], ["Without any step-up", flat], ["Extra from the step-up", value - flat]], split: [["Invested", put], ["Growth", value - put]],
        chart: { title: "Step-up SIP compared with a fixed SIP", ...years(y), series: [line("Step-up SIP", V), line("Fixed SIP", yearly(y, (k) => sipValue(amount, rate, k * 12))), line("Amount invested", P)] },
      };
    },
  },
  loanCalc("emi", "EMI", "Work out the monthly instalment of any loan.", 1_000_000, 10, 5, 30, "An Equated Monthly Instalment (EMI) repays a loan in equal parts. Early EMIs contain more interest, and later EMIs contain more principal."),
  loanCalc("home-loan", "Home Loan", "Estimate the EMI and interest on a home loan.", 5_000_000, 8.5, 20, 30, "Home loans run for many years, so a small change in the rate or tenure changes the total interest a lot. Try a shorter tenure and compare."),
  loanCalc("personal-loan", "Personal Loan", "Check the real cost of a personal loan.", 300_000, 13, 3, 7, "Personal loans need no security, so they usually have higher interest rates. Check the total interest before you borrow."),
  loanCalc("car-loan", "Car Loan", "Plan the EMI for your next car.", 800_000, 9.5, 5, 8, "Enter the loan amount after your down payment. A larger down payment lowers both the EMI and the total interest."),
  {
    slug: "education-loan", name: "Education Loan", group: "Loan", blurb: "Include the study period before EMIs begin.",
    about: "Most education loans give a break during the course and a few months after it. Interest usually builds up in that time and is added to the loan.",
    fields: [rs("amount", "Loan amount", 1_500_000, 10_000, 50_000_000, 10_000), pc("rate", "Interest rate (yearly)", 10, 1, 24, 0.05), mo("wait", "Months before EMIs begin", 30, 0, 84), yr("years", "Repayment period", 10, 1, 15)],
    assumptions: ["The full loan is paid out on the first day, and simple interest builds up until EMIs begin.", "Interest subsidies and tax benefits are not included.", LOAN[1]],
    run({ amount, rate, wait, years: y }) {
      const extra = (amount * rate * wait) / 1200, start = amount + extra, r = loan({ amount: start, rate, years: y }), paid = r.main[1] * y * 12;
      return { ...r, rows: [["Interest during the break", extra], ["Loan balance when EMIs begin", start], ["Total interest", paid - amount], ["Total payment", paid]], split: [["Principal", amount], ["Interest", paid - amount]], chart: { ...r.chart, title: "Balance after EMIs begin" } };
    },
  },
  {
    slug: "loan-prepayment", name: "Loan Prepayment", group: "Loan", blurb: "See how much interest a prepayment can save.",
    about: "A prepayment directly reduces your principal. If you keep the same EMI, the loan ends earlier and you pay less interest.",
    fields: [rs("amount", "Outstanding loan", 3_000_000, 10_000, 200_000_000, 10_000), pc("rate", "Interest rate (yearly)", 8.5, 1, 36, 0.05), yr("years", "Remaining tenure", 15, 1, 30), rs("once", "One-time prepayment now", 300_000, 0, 200_000_000, 10_000), rs("extra", "Extra payment every month", 0, 0, 5_000_000, 500)],
    check: (v) => v.once >= v.amount && "The prepayment must be less than the outstanding loan.",
    assumptions: ["Your EMI stays the same and the tenure becomes shorter.", "Prepayment charges are not included. Please check them with your lender.", LOAN[0]],
    run({ amount, rate, years: y, once, extra }) {
      const n = y * 12, e = emi(amount, rate, n), i = monthly(rate);
      let left = amount - once, k = 0, interest = 0;
      const data = [left];
      while (left > 0.5 && k < n) {
        const part = left * i;
        interest += part; left = Math.max(0, left + part - e - extra); k++;
        if (k % 12 === 0) data.push(left);
      }
      while (data.length <= y) data.push(0);
      const before = e * n - amount;
      return {
        main: ["Interest saved", before - interest], rows: [["Loan ends earlier by", n - k, "duration"], ["Current EMI", e], ["Interest without prepayment", before], ["Interest with prepayment", interest]],
        chart: { title: "Loan balance with and without prepayment", ...years(y), series: [line("With prepayment", data), line("Without prepayment", yearly(y, (t) => owed(amount, rate, n, t * 12)))] },
      };
    },
  },
  {
    slug: "loan-eligibility", name: "Loan Eligibility", group: "Loan", blurb: "Estimate the loan amount your income may support.",
    about: "Lenders usually allow only a part of your income to go towards EMIs. This calculator turns that limit into an approximate loan amount.",
    fields: [rs("income", "Monthly take-home income", 80_000, 5000, 10_000_000, 1000), rs("emis", "Current monthly EMIs", 10_000, 0, 5_000_000, 500), pc("share", "Income allowed for EMIs", 45, 10, 70, 1), pc("rate", "Interest rate (yearly)", 9, 1, 36, 0.05), yr("years", "Loan tenure", 20, 1, 30)],
    assumptions: ["Lenders set their own income limits and also check your credit score, age, job and documents.", LOAN[0]],
    run({ income, emis, share, rate, years: y }) {
      const room = Math.max(0, (income * share) / 100 - emis), n = y * 12, amount = room / emi(1, rate, n);
      return {
        main: ["Estimated loan amount", amount], rows: [["EMI you may afford", room], ["Total interest over the tenure", room * n - amount]],
        note: room === 0 ? "Your current EMIs already use the full limit. Repaying a loan first may help." : undefined,
        chart: { title: "Estimated loan amount by tenure", xLabel: "Tenure (years)", x: range(y).slice(1), series: [line("Loan amount", range(y).slice(1).map((k) => room / emi(1, rate, k * 12)))] },
      };
    },
  },
  ...moreCalculators,
];
/** The ones on the home page. */
export const mainCalculators = calculators.slice(0, 20);

export const findCalculator = (slug) => calculators.find((c) => c.slug === slug);

const isDate = (v) => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && v >= "1990-01-01" && v < "2100-01-01" && new Date(`${v}T00:00:00Z`).toJSON()?.slice(0, 10) === v;
/** Checks the lines of a table field: dates and amounts from 0 to 100 crore. Returns { rows } or { error }. */
function checkTable(f, raw) {
  if (!Array.isArray(raw) || !raw.length || raw.length > f.most) return { error: `${f.label}: enter 1 to ${f.most} lines.` };
  const rows = raw.map((r) => f.cols.map(([, , type], i) => (type === "date" ? r?.[i] : r?.[i] === "" ? 0 : Number(r?.[i] ?? NaN))));
  for (const [n, r] of rows.entries()) for (const [i, [, label, type]] of f.cols.entries())
    if (type === "date" ? !isDate(r[i]) : !(r[i] >= 0 && r[i] <= 1_000_000_000)) return { error: `Line ${n + 1}, ${label}: ${type === "date" ? "choose a date" : "enter an amount from 0 to 1,00,00,00,000"}.` };
  return { rows };
}

/** Checks the inputs and returns { values, result } or { error }. Missing inputs use the defaults. */
export function calculate(calc, input = {}) {
  const values = {};
  for (const f of calc.fields) {
    if (f.unit === "table") {
      const { rows, error } = checkTable(f, input[f.key] ?? f.def);
      if (error) return { field: f.key, error };
      values[f.key] = rows; continue;
    }
    if (f.unit === "date") {
      values[f.key] = input[f.key] ?? f.def;
      if (!isDate(values[f.key])) return { field: f.key, error: `${f.label}: choose a date.` };
      continue;
    }
    const raw = input[f.key], v = raw === undefined ? f.def : raw === "" || raw === null ? NaN : Number(raw);
    if (!Number.isFinite(v) || v < f.min || v > f.max) return { field: f.key, error: `${f.label}: enter a number from ${f.min.toLocaleString("en-IN")} to ${f.max.toLocaleString("en-IN")}.` };
    values[f.key] = ["years", "months", "choice"].includes(f.unit) ? Math.round(v) : v;
  }
  const error = calc.check?.(values);
  return error ? { error } : { values, result: calc.run(values) };
}
