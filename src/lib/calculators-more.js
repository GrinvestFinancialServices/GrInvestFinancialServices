// The calculators that GRINVEST asked for in December 2026, next to the first 20 in calculators.js.
import { COSTS, MARKET, corpusFor, grow, growMonthly, line, mo, monthly, pc, pick, range, rs, sipFor, sipValue, xirr, yearly, years, yr } from "./calculator-parts.js";
import { longDate } from "./format.js";

const sum = (list) => list.reduce((a, b) => a + b, 0);
const START = "You invest at the start of every month and returns are added monthly.";
const invested = (value, put) => ({ rows: [["Amount invested", put], ["Estimated growth", value - put]], split: [["Invested", put], ["Growth", value - put]] });
const sipFields = (amount = 10_000, y = 15) => [rs("amount", "Monthly investment", amount, 100, 1_000_000), pc("rate", "Expected yearly return", 12), yr("years", "Time period", y)];

/** Value of `n` payments a year at the start of each period, at the same yearly growth as the monthly SIP. */
const often = (p, r, y, n) => { const i = (1 + monthly(r)) ** (12 / n) - 1; return i ? p * (((1 + i) ** (n * y) - 1) / i) * (1 + i) : p * n * y; };
const frequent = (slug, name, n, label, def, about, note) => ({
  slug, name, group: "SIP", blurb: `See how a small ${name.split(" ")[0].toLowerCase()} investment may grow.`, about,
  fields: [rs("amount", label, def, 10, 200_000, 10), pc("rate", "Expected yearly return", 12), yr("years", "Time period", 10)],
  assumptions: [note, MARKET, COSTS],
  run({ amount, rate, years: y }) {
    const value = often(amount, rate, y, n), base = invested(value, amount * n * y);
    return { main: ["Estimated value", value], ...base, rows: [...base.rows, ["The same money as a monthly SIP", sipValue((amount * n) / 12, rate, y * 12)]], chart: { title: "Estimated value compared with the amount invested", ...years(y), series: [line("Estimated value", yearly(y, (k) => often(amount, rate, k, n))), line("Amount invested", yearly(y, (k) => amount * n * k))] } };
  },
});

/** Follows a balance month by month. `pay(month)` is taken out at the end of each month. Returns the yearly balances. */
function drain(amount, rate, months, pay) {
  let left = amount, taken = 0, last = 0;
  const data = [left];
  for (let k = 1; k <= months; k++) {
    left *= 1 + monthly(rate);
    const w = Math.min(left, pay(k));
    left -= w; taken += w;
    if (w > 0) last = k;
    if (k % 12 === 0) data.push(left);
  }
  return { left, taken, last, data };
}

// Capital gains rules for the tax year 2026-27, for resident individuals. Check them after every Union Budget.
export const TAX = { year: "2026-27", equityShort: 20, long: 12.5, free: 125_000, cess: 4 };
/** kind: 0 equity funds and listed shares, 1 debt funds, 2 everything else. */
function gainsTax(kind, gain, months, slab, used = 0) {
  const long = kind === 0 ? months > 12 : kind === 2 && months > 24, free = kind === 0 && long ? Math.min(Math.max(0, gain), Math.max(0, TAX.free - used)) : 0;
  const rate = long ? TAX.long : kind === 0 ? TAX.equityShort : slab, taxable = Math.max(0, gain - free);
  return { long, free, rate, taxable, tax: (taxable * rate * (1 + TAX.cess / 100)) / 100 };
}
const taxNotes = [`Rates for the tax year ${TAX.year}, for a resident individual: equity ${TAX.equityShort}% up to 12 months, then ${TAX.long}% above ₹1.25 lakh of gains in a year. ${TAX.cess}% cess is included.`, "Surcharge, set-off of losses, the basic exemption and the section 87A rebate are not included.", "Tax rules change. Please confirm your tax with a chartered accountant before you file or sell."];
function taxResult(kind, gain, months, slab, used, received) {
  const t = gainsTax(kind, gain, months, slab, used), at = [6, 12, 18, 24, 30, 36, 48, 60];
  return {
    main: ["Estimated tax", t.tax], rows: [["Gain or loss", gain], ["Tax-free part of the gain", t.free], ["Taxable gain", t.taxable], ["Tax rate before cess", t.rate, "percent"], ["Money left after tax", received - t.tax]],
    note: gain <= 0 ? "There is no gain, so there is no capital gains tax. A loss may be set off against other gains." : kind === 1 ? "Gains on this type of fund are added to your income and taxed at your slab rate." : t.long ? "This counts as a long-term gain." : "This counts as a short-term gain.",
    chart: { heading: "Effect of the holding period", title: "Tax on the same gain, by months held", xLabel: "Months held", x: at, series: [line("Estimated tax", at.map((m) => gainsTax(kind, gain, m, slab, used).tax))] },
  };
}

const sip = [
  {
    slug: "sip-lumpsum", name: "SIP + Lumpsum", group: "SIP", blurb: "Combine a one-time investment with a monthly SIP.",
    about: "Many people start with a one-time amount and add a SIP every month. This calculator shows what both may grow to together.",
    fields: [rs("once", "One-time investment", 100_000, 500, 100_000_000, 1000), ...sipFields(5000, 10)],
    assumptions: ["The one-time amount is invested on the first day, and the SIP at the start of every month. Returns are added monthly.", MARKET, COSTS],
    run({ once, amount, rate, years: y }) {
      const a = growMonthly(once, rate, y * 12), b = sipValue(amount, rate, y * 12), base = invested(a + b, once + amount * y * 12);
      return { main: ["Estimated value", a + b], ...base, rows: [["From the one-time investment", a], ["From the SIP", b], ...base.rows], chart: { title: "Estimated value compared with the amount invested", ...years(y), series: [line("Estimated value", yearly(y, (k) => growMonthly(once, rate, k * 12) + sipValue(amount, rate, k * 12))), line("Amount invested", yearly(y, (k) => once + amount * 12 * k))] } };
    },
  },
  frequent("daily-sip", "Daily SIP", 250, "Investment every business day", 200, "A daily SIP invests a small amount on every business day. It suits people who earn every day, such as shop owners. The result is usually close to a monthly SIP of the same total.", "There are about 250 business days in a year, and you invest on each of them."),
  frequent("weekly-sip", "Weekly SIP", 52, "Investment every week", 1000, "A weekly SIP invests a fixed amount once a week. The result is usually close to a monthly SIP of the same total, so choose what suits your cash flow.", "You invest at the start of each of the 52 weeks in a year."),
  {
    slug: "monthly-vs-yearly-sip", name: "Monthly vs Yearly SIP", group: "SIP", blurb: "Compare paying every month with paying once a year.",
    about: "Investing the full year’s amount at the start of the year gives it more time to grow. Investing monthly is easier on your budget and spreads the purchase price.",
    fields: sipFields(), assumptions: ["The yearly plan invests 12 monthly amounts at the start of every year. Both plans invest the same total.", MARKET, COSTS],
    run({ amount, rate, years: y }) {
      const m = (k) => sipValue(amount, rate, k * 12), a = (k) => often(amount * 12, rate, k, 1);
      return { main: ["Extra from investing yearly", a(y) - m(y)], rows: [["Value of the monthly SIP", m(y)], ["Value of the yearly SIP", a(y)], ["Amount invested in each", amount * 12 * y]], note: "The yearly plan is ahead only because money is invested earlier. In a falling market it can be behind.", chart: { title: "Monthly SIP compared with a yearly SIP", ...years(y), series: [line("Yearly SIP", yearly(y, a)), line("Monthly SIP", yearly(y, m)), line("Amount invested", yearly(y, (k) => amount * 12 * k))] } };
    },
  },
  {
    slug: "sip-target", name: "SIP Target", group: "SIP", blurb: "Find the SIP you need to reach a fixed amount.",
    about: "Enter the amount you want and the time you have. The calculator works backwards to the monthly SIP that could reach it.",
    fields: [rs("target", "Target amount", 5_000_000, 10_000, 1_000_000_000, 10_000), pc("rate", "Expected yearly return", 12), yr("years", "Time period", 15)],
    assumptions: [START, "The target is not raised for inflation. For a goal with rising costs, use the Goal-Based SIP calculator.", MARKET, COSTS],
    run({ target, rate, years: y }) {
      const p = sipFor(target, rate, y * 12), put = p * y * 12, base = invested(target, put);
      return { main: ["Monthly SIP needed", p], ...base, rows: [...base.rows, ["Or one investment today of", target / growMonthly(1, rate, y * 12)]], chart: { title: "The way to your target", ...years(y), series: [line("Estimated value", yearly(y, (k) => sipValue(p, rate, k * 12))), line("Amount invested", yearly(y, (k) => p * 12 * k))] } };
    },
  },
  {
    slug: "sip-pause", name: "SIP Pause Impact", group: "SIP", blurb: "See what a break in your SIP could cost.",
    about: "Most funds let you pause a SIP for some months. The money you have already invested keeps growing, but the skipped instalments and their growth are missing at the end.",
    fields: [...sipFields(10_000, 20), yr("after", "Pause starts after", 5, 1, 39), mo("pause", "Length of the pause", 12, 1, 60)],
    check: (v) => v.after * 12 + v.pause > v.years * 12 && "The pause must end before the time period is over.",
    assumptions: ["After the pause, the SIP continues with the same amount until the same end date.", MARKET, COSTS],
    run({ amount, rate, years: y, after, pause }) {
      let v = 0;
      const data = [0];
      for (let k = 0; k < y * 12; k++) { v = (v + (k >= after * 12 && k < after * 12 + pause ? 0 : amount)) * (1 + monthly(rate)); if ((k + 1) % 12 === 0) data.push(v); }
      const full = sipValue(amount, rate, y * 12);
      return { main: ["Estimated cost of the pause", full - v], rows: [["Without a pause", full], ["With the pause", v], ["Instalments you skip", amount * pause], ["Growth you miss", full - v - amount * pause]], chart: { title: "SIP with and without the pause", ...years(y), series: [line("Without a pause", yearly(y, (k) => sipValue(amount, rate, k * 12))), line("With the pause", data)] } };
    },
  },
  {
    slug: "sip-top-up", name: "SIP Top-Up", group: "SIP", blurb: "Add a fixed amount to your SIP every year.",
    about: "A top-up raises your SIP by a fixed number of rupees every year, for example ₹1,000. If you prefer a percentage, use the Step-up SIP calculator.",
    fields: [rs("amount", "Starting monthly investment", 5000, 100, 1_000_000), rs("top", "Increase every year", 1000, 0, 200_000, 100), pc("rate", "Expected yearly return", 12), yr("years", "Time period", 15)],
    assumptions: ["You invest at the start of every month and raise the amount once every 12 months.", MARKET, COSTS],
    run({ amount, top, rate, years: y }) {
      let v = 0, put = 0;
      const V = [0], P = [0];
      for (let k = 1; k <= y * 12; k++) { const p = amount + top * Math.floor((k - 1) / 12); v = (v + p) * (1 + monthly(rate)); put += p; if (k % 12 === 0) { V.push(v); P.push(put); } }
      const flat = sipValue(amount, rate, y * 12), base = invested(v, put);
      return { main: ["Estimated value", v], ...base, rows: [...base.rows, ["SIP in the last year", amount + top * (y - 1)], ["Extra from the top-up", v - flat]], chart: { title: "SIP with a top-up compared with a fixed SIP", ...years(y), series: [line("With top-up", V), line("Fixed SIP", yearly(y, (k) => sipValue(amount, rate, k * 12))), line("Amount invested", P)] } };
    },
  },
  {
    slug: "inflation-adjusted-sip", name: "Inflation-Adjusted SIP", group: "SIP", blurb: "See your SIP value in today’s money.",
    about: "₹1 crore after 20 years will not buy what ₹1 crore buys today. This calculator shows the real value of your SIP after inflation.",
    fields: [...sipFields(10_000, 20), pc("inflation", "Expected inflation", 6, 0, 15)],
    assumptions: [START, "Prices rise by the same percentage every year.", MARKET, COSTS],
    run({ amount, rate, years: y, inflation }) {
      const v = (k) => sipValue(amount, rate, k * 12), real = (k) => v(k) / (1 + inflation / 100) ** k;
      return { main: ["Value in today’s money", real(y)], rows: [["Estimated value on that date", v(y)], ["Amount invested", amount * 12 * y], ["Buying power lost to inflation", v(y) - real(y)], ["Return above inflation (yearly)", ((1 + monthly(rate)) ** 12 / (1 + inflation / 100) - 1) * 100, "percent"]], chart: { title: "Estimated value and its worth in today’s money", ...years(y), series: [line("Estimated value", yearly(y, v)), line("In today’s money", yearly(y, real))] } };
    },
  },
  {
    slug: "sip-vs-lumpsum", name: "SIP vs Lumpsum", group: "SIP", blurb: "Compare monthly investing with investing at once.",
    about: "If you already have the full amount, investing it at once gives it more time in the market. A SIP suits regular income and lowers the risk of investing everything on a bad day.",
    fields: sipFields(10_000, 10), assumptions: ["Both plans invest the same total. The lumpsum is invested on the first day.", "Returns are added monthly in both plans.", MARKET, COSTS],
    run({ amount, rate, years: y }) {
      const put = amount * 12 * y, s = (k) => sipValue(amount, rate, k * 12), l = (k) => growMonthly(put, rate, k * 12);
      return { main: ["Extra from the lumpsum", l(y) - s(y)], rows: [["Value of the SIP", s(y)], ["Value of the lumpsum", l(y)], ["Total invested in each", put]], note: "A steady return always favours the lumpsum. Real markets rise and fall, and a SIP can then do better.", chart: { title: "SIP compared with a lumpsum", ...years(y), series: [line("Lumpsum", yearly(y, l)), line("SIP", yearly(y, s))] } };
    },
  },
];

const income = [
  {
    slug: "retirement-income", name: "Retirement Income", group: "Income", blurb: "See the monthly income your corpus could pay.",
    about: "Enter the money you have at retirement. The calculator finds a monthly income that rises with inflation and lasts for the years you choose.",
    fields: [rs("corpus", "Retirement corpus", 20_000_000, 100_000, 1_000_000_000, 100_000), pc("rate", "Yearly return after retirement", 7, 0, 15), pc("inflation", "Expected inflation", 6, 0, 15), yr("years", "Years the income must last", 25, 1, 45)],
    assumptions: ["You take the income at the start of every month, and it rises every month with inflation.", "The corpus is used up at the end. Pension and rent are not counted.", MARKET, "Taxes are not included."],
    run({ corpus, rate, inflation, years: y }) {
      const m = y * 12, first = corpus / corpusFor(1, inflation, rate, m), up = (1 + inflation / 100) ** (1 / 12);
      let left = corpus, total = 0;
      const data = [corpus];
      for (let k = 0; k < m; k++) { const w = first * up ** k; left = (left - w) * (1 + monthly(rate)); total += w; if ((k + 1) % 12 === 0) data.push(Math.max(0, left)); }
      return { main: ["Monthly income in the first month", first], rows: [["Monthly income in the last month", first * up ** (m - 1)], ["Total income received", total], ["Income without any yearly rise", corpus / corpusFor(1, 0, rate, m)]], chart: { title: "Corpus left at the end of each year", ...years(y), series: [line("Corpus left", data)] } };
    },
  },
  {
    slug: "swp-corpus", name: "SWP Corpus", group: "Income", blurb: "Find the corpus you need for a monthly withdrawal.",
    about: "Decide how much you want every month and for how long. The calculator shows the investment needed at the start.",
    fields: [rs("withdraw", "Monthly withdrawal", 50_000, 500, 10_000_000), pc("rate", "Expected yearly return", 8), yr("years", "Time period", 20), rs("leave", "Amount to leave at the end", 0, 0, 500_000_000, 10_000)],
    assumptions: ["Returns are added monthly, and you withdraw the same amount at the end of each month.", "Falling markets early in the plan can use up the money much faster than shown.", MARKET, COSTS],
    run({ withdraw, rate, years: y, leave }) {
      const m = y * 12, i = monthly(rate), need = (i ? (withdraw * (1 - (1 + i) ** -m)) / i : withdraw * m) + leave / (1 + i) ** m, d = drain(need, rate, m, () => withdraw);
      return { main: ["Corpus needed at the start", need], rows: [["Total you withdraw", withdraw * m], ["Growth that pays a part of it", withdraw * m + leave - need], ["Left at the end", leave]], chart: { title: "Balance left at the end of each year", ...years(y), series: [line("Balance left", d.data)] } };
    },
  },
  {
    slug: "swp-sustainability", name: "SWP Sustainability", group: "Income", blurb: "Find out how many years your withdrawals can last.",
    about: "This calculator raises your withdrawal every year and finds the month in which the money may run out.",
    fields: [rs("amount", "Total investment", 5_000_000, 10_000, 500_000_000, 10_000), rs("withdraw", "Monthly withdrawal", 35_000, 500, 10_000_000), pc("up", "Yearly rise of the withdrawal", 5, 0, 15), pc("rate", "Expected yearly return", 8)],
    assumptions: ["You withdraw at the end of each month and raise the amount once every 12 months. The calculator looks 60 years ahead.", "Falling markets early in the plan can use up the money much faster than shown.", MARKET, COSTS],
    run({ amount, withdraw, up, rate }) {
      const d = drain(amount, rate, 720, (k) => grow(withdraw, up, Math.floor((k - 1) / 12))), ok = d.left > 1, n = ok ? 60 : Math.max(1, Math.ceil(d.last / 12));
      return { main: [ok ? "The money may last at least" : "The money may last for", d.last, "duration"], rows: [["Total withdrawn", d.taken], ["Withdrawal in the last year", grow(withdraw, up, Math.floor((d.last - 1) / 12))], ["First-year withdrawal, share of the investment", ((withdraw * 12) / amount) * 100, "percent"]], note: ok ? "The money lasts for the full 60 years that we check." : d.last < 180 ? "The money may run out within 15 years. Try a lower withdrawal or a smaller yearly rise." : undefined, chart: { title: "Balance left at the end of each year", ...years(n), series: [line("Balance left", range(n).map((k) => d.data[k]))] } };
    },
  },
  {
    slug: "monthly-income", name: "Monthly Income", group: "Income", blurb: "See the income you can take and keep your capital.",
    about: "If you take out only the returns, your investment stays the same in rupees. This calculator shows that income, and what it will be worth later.",
    fields: [rs("amount", "Total investment", 3_000_000, 10_000, 500_000_000, 10_000), pc("rate", "Expected yearly return", 8), pc("inflation", "Expected inflation", 6, 0, 15), yr("years", "Time period", 15)],
    assumptions: ["You take out exactly the return of each month, so the capital does not grow.", MARKET, COSTS],
    run({ amount, rate, inflation, years: y }) {
      const inc = amount * monthly(rate), worth = (v, k) => v / (1 + inflation / 100) ** k;
      return { main: ["Monthly income", inc], rows: [["Income in a year", inc * 12], ["Total income over the period", inc * 12 * y], [`What this income will be worth after ${y} years`, worth(inc, y)], ["What your capital will be worth", worth(amount, y)]], note: inflation > 0 ? "The income stays the same while prices rise, so it buys less every year." : undefined, chart: { title: "Monthly income and its buying power", ...years(y), series: [line("Monthly income", yearly(y, () => inc)), line("In today’s money", yearly(y, (k) => worth(inc, k)))] } };
    },
  },
  {
    slug: "swp-vs-fd", name: "SWP vs FD", group: "Income", blurb: "Compare income from a fund with income from an FD.",
    about: "Both can pay you every month. FD interest is fixed and fully taxed at your slab rate. An SWP depends on the market, and only the gain inside each withdrawal is taxed.",
    fields: [rs("amount", "Total investment", 5_000_000, 10_000, 500_000_000, 10_000), rs("withdraw", "Monthly income you need", 30_000, 500, 10_000_000), pc("swp", "Expected yearly return of the fund", 9), pc("fd", "FD interest rate", 7, 0, 12), pc("slab", "Your income tax slab", 20, 0, 30, 5), pc("gain", "Tax on fund gains", 12.5, 0, 30, 0.5), yr("years", "Time period", 15)],
    assumptions: ["Tax is taken from the investment every month, and the income you need stays the same.", "The yearly tax-free gain of equity funds, cess, exit load and TDS are not included.", "An FD has a fixed return, and bank deposits are insured up to ₹5 lakh per bank. An SWP has no guarantee and can lose money.", MARKET],
    run({ amount, withdraw, swp, fd, slab, gain, years: y }) {
      let a = amount, cost = amount, b = amount, taxA = 0, taxB = 0;
      const A = [a], B = [b];
      for (let k = 1; k <= y * 12; k++) {
        a *= 1 + monthly(swp);
        // Units sold for the income and for its tax carry their own share of the cost.
        const share = a > 0 ? Math.max(0, 1 - cost / a) : 0, sell = Math.min(a, withdraw / (1 - (share * gain) / 100));
        cost *= a > 0 ? 1 - sell / a : 0; a -= sell; taxA += (sell * share * gain) / 100;
        const interest = b * monthly(fd), t = (interest * slab) / 100;
        b = Math.max(0, b + interest - t - withdraw); taxB += t;
        if (k % 12 === 0) { A.push(a); B.push(b); }
      }
      return { main: ["Extra left with the SWP", a - b], rows: [["Left with the SWP", a], ["Left with the FD", b], ["Tax on the SWP", taxA], ["Tax on the FD interest", taxB]], note: a < 1 || b < 1 ? "At least one of the two runs out before the period ends." : undefined, chart: { title: "Balance left at the end of each year", ...years(y), series: [line("SWP", A), line("FD", B)] } };
    },
  },
  {
    slug: "swp-vs-sip", name: "SWP vs SIP", group: "Income", blurb: "See how a SIP builds money and an SWP pays it out.",
    about: "A SIP puts money in every month, and an SWP takes money out. This calculator shows both side by side, so you can plan the years of saving and the years of income.",
    fields: [rs("amount", "Monthly amount, in or out", 20_000, 500, 1_000_000), rs("corpus", "Investment for the SWP", 3_000_000, 10_000, 500_000_000, 10_000), pc("rate", "Expected yearly return", 10), yr("years", "Time period", 15)],
    assumptions: ["The SIP invests at the start of each month. The SWP withdraws the same amount at the end of each month.", MARKET, COSTS],
    run({ amount, corpus, rate, years: y }) {
      const v = sipValue(amount, rate, y * 12), d = drain(corpus, rate, y * 12, () => amount);
      return { main: ["Value that the SIP may build", v], rows: [["You pay into the SIP", amount * 12 * y], ["You receive from the SWP", d.taken], ["Left in the SWP", d.left], ["SWP pays you for", d.last, "duration"]], note: d.left < 1 ? "The SWP money may run out before the period ends." : undefined, chart: { title: "SIP building up and SWP paying out", ...years(y), series: [line("SIP value", yearly(y, (k) => sipValue(amount, rate, k * 12))), line("SWP balance", d.data)] } };
    },
  },
];

const times = [1, 2, 4, 12];
const growth = [
  {
    slug: "compound-interest", name: "Compound Interest", group: "Investment", blurb: "Work out interest that earns interest.",
    about: "With compound interest, the interest is added to your money and earns interest too. The more often it is added, the faster the money grows.",
    fields: [rs("amount", "Amount", 100_000, 500, 1_000_000_000, 1000), pc("rate", "Interest rate (yearly)", 8), yr("years", "Time period", 10, 1, 50), pick("often", "Interest is added", ["Yearly", "Half-yearly", "Quarterly", "Monthly"], 2)],
    assumptions: ["The rate stays the same, and nothing is added or withdrawn.", "Taxes are not included."],
    run({ amount, rate, years: y, often: o }) {
      const n = times[o], v = (k) => amount * (1 + rate / 100 / n) ** (n * k), value = v(y);
      return { main: ["Amount at the end", value], rows: [["Amount at the start", amount], ["Compound interest", value - amount], ["With simple interest it would be", amount * (1 + (rate * y) / 100)], ["Effective yearly rate", ((1 + rate / 100 / n) ** n - 1) * 100, "percent"]], split: [["Amount", amount], ["Interest", value - amount]], chart: { title: "Compound interest compared with simple interest", ...years(y), series: [line("Compound interest", yearly(y, v)), line("Simple interest", yearly(y, (k) => amount * (1 + (rate * k) / 100)))] } };
    },
  },
  {
    slug: "power-of-compounding", name: "Power of Compounding", group: "Investment", blurb: "See why time matters more than the amount.",
    about: "Compounding is slow in the first years and strong in the last ones. This calculator splits your period in two halves, so you can see how much the second half adds.",
    fields: [rs("amount", "One-time investment", 100_000, 500, 100_000_000, 1000), pc("rate", "Expected yearly return", 12, 0.5), yr("years", "Time period", 30, 2, 50)],
    assumptions: ["Returns are added once a year.", MARKET, COSTS],
    run({ amount, rate, years: y }) {
      const v = (k) => grow(amount, rate, k), half = Math.floor(y / 2), simple = amount * (1 + (rate * y) / 100);
      return { main: ["Estimated value", v(y)], rows: [[`Growth in the first ${half} years`, v(half) - amount], [`Growth in the last ${y - half} years`, v(y) - v(half)], ["Extra earned by compounding", v(y) - simple], ["Your money becomes", v(y) / amount, "times"]], split: [["Invested", amount], ["Growth", v(y) - amount]], chart: { title: "With and without compounding", ...years(y), series: [line("With compounding", yearly(y, v)), line("Without compounding", yearly(y, (k) => amount * (1 + (rate * k) / 100)))] } };
    },
  },
  {
    slug: "wealth-creation", name: "Wealth Creation", group: "Investment", blurb: "Put savings, a SIP and yearly increases together.",
    about: "This calculator starts with what you have today, adds a monthly investment and raises it every year, to show the wealth you may build.",
    fields: [rs("saved", "Investments you have today", 200_000, 0, 500_000_000, 10_000), rs("amount", "Monthly investment", 10_000, 100, 1_000_000), pc("step", "Yearly increase of the SIP", 10, 0, 50, 1), pc("rate", "Expected yearly return", 12), yr("years", "Time period", 20)],
    assumptions: ["You invest at the start of every month and raise the amount once every 12 months. Returns are added monthly.", MARKET, COSTS],
    run({ saved, amount, step, rate, years: y }) {
      let v = saved, put = saved, p = amount;
      const V = [v], P = [put];
      for (let k = 1; k <= y * 12; k++) { v = (v + p) * (1 + monthly(rate)); put += p; if (k % 12 === 0) { V.push(v); P.push(put); p *= 1 + step / 100; } }
      const base = invested(v, put);
      return { main: ["Estimated wealth", v], ...base, rows: [...base.rows, ["From today’s investments", growMonthly(saved, rate, y * 12)], ["From the monthly investments", v - growMonthly(saved, rate, y * 12)]], chart: { title: "Estimated wealth compared with the amount invested", ...years(y), series: [line("Estimated wealth", V), line("Amount invested", P)] } };
    },
  },
  {
    slug: "future-value", name: "Future Value", group: "Investment", blurb: "Find what money today will become later.",
    about: "Future value is what an amount today, together with regular yearly payments, will be worth on a later date at a given rate.",
    fields: [rs("amount", "Amount today", 100_000, 500, 1_000_000_000, 1000), rs("pay", "Added every year", 0, 0, 50_000_000, 1000), pc("rate", "Yearly rate", 10), yr("years", "Time period", 10, 1, 50)],
    assumptions: ["Returns are added once a year, and yearly payments are made at the end of each year.", MARKET, COSTS],
    run({ amount, pay, rate, years: y }) {
      const r = rate / 100, v = (k) => grow(amount, rate, k) + (r ? (pay * ((1 + r) ** k - 1)) / r : pay * k), base = invested(v(y), amount + pay * y);
      return { main: ["Future value", v(y)], ...base, chart: { title: "Value at the end of each year", ...years(y), series: [line("Value", yearly(y, v)), line("Amount paid in", yearly(y, (k) => amount + pay * k))] } };
    },
  },
  {
    slug: "present-value", name: "Present Value", group: "Investment", blurb: "Find what a future amount is worth today.",
    about: "₹10 lakh after ten years is worth less than ₹10 lakh today. Present value tells you the amount today that would grow to it at your rate.",
    fields: [rs("amount", "Amount in the future", 1_000_000, 500, 1_000_000_000, 1000), pc("rate", "Yearly rate", 8), yr("years", "Years until you receive it", 10, 1, 50)],
    assumptions: ["The rate stays the same and is applied once a year.", "Use your expected return to compare investments, or inflation to see buying power."],
    run({ amount, rate, years: y }) {
      const v = (k) => amount / (1 + rate / 100) ** k;
      return { main: ["Worth today", v(y)], rows: [["Amount in the future", amount], ["Difference", amount - v(y)], ["Today’s worth of each future ₹100", v(y) / amount * 100]], chart: { title: "Worth today, by the years you wait", xLabel: "Years of waiting", x: range(y), series: [line("Worth today", yearly(y, v))] } };
    },
  },
  {
    slug: "rule-of-72", name: "Rule of 72", group: "Investment", blurb: "Estimate how fast your money may double.",
    about: "Divide 72 by the yearly return, and you get the approximate years to double your money. At 12%, that is about 6 years.",
    fields: [pc("rate", "Expected yearly return", 12, 1, 30), rs("amount", "Investment", 100_000, 500, 100_000_000, 1000)],
    assumptions: ["The rule of 72 is a quick estimate. The exact time is shown next to it.", "Returns are added once a year.", MARKET, COSTS],
    run({ rate, amount }) {
      const exact = (x) => (Math.log(x) / Math.log(1 + rate / 100)) * 12, n = Math.ceil(144 / rate);
      return { main: ["Your money may double in", (72 / rate) * 12, "duration"], rows: [["Exact time to double", exact(2), "duration"], ["Time to become 3 times", exact(3), "duration"], ["Time to become 4 times", exact(4), "duration"], ["Your doubled amount", amount * 2]], chart: { title: "Growth until your money doubles twice", ...years(n), series: [line("Estimated value", yearly(n, (k) => grow(amount, rate, k)))] } };
    },
  },
  {
    slug: "investment-growth-comparison", name: "Investment Growth Comparison", group: "Investment", blurb: "Compare three investments at different returns.",
    about: "Enter the return you expect from three options, such as a savings account, an FD and an equity fund. The calculator shows how far apart they may be in the end.",
    fields: [rs("amount", "One-time investment", 100_000, 500, 100_000_000, 1000), rs("sip", "Monthly investment", 5000, 0, 1_000_000), pc("a", "Yearly return of option A", 4), pc("b", "Yearly return of option B", 7), pc("c", "Yearly return of option C", 12), yr("years", "Time period", 15)],
    assumptions: ["Every option gets the same money on the same days. Returns are added monthly.", "A higher expected return usually comes with a higher risk of loss.", MARKET, COSTS],
    run({ amount, sip: p, a, b, c, years: y }) {
      const v = (r, k) => growMonthly(amount, r, k * 12) + sipValue(p, r, k * 12), end = [a, b, c].map((r) => v(r, y));
      return { main: ["Gap between highest and lowest", Math.max(...end) - Math.min(...end)], rows: [["Option A", end[0]], ["Option B", end[1]], ["Option C", end[2]], ["Amount invested in each", amount + p * 12 * y]], chart: { title: "Growth of the three options", ...years(y), series: [line("Option A", yearly(y, (k) => v(a, k))), line("Option B", yearly(y, (k) => v(b, k))), line("Option C", yearly(y, (k) => v(c, k)))] } };
    },
  },
];

const AS_OF = "2026-12-01";
const day = (iso) => Date.parse(iso) / 86_400_000;
/** Money in and the value over time for the chart of the XIRR calculators. */
function flowChart(flows, end, value, r) {
  const start = Math.min(...flows.map(([d]) => day(d))), n = 12, last = day(end), at = range(n).map((k) => start + ((last - start) * k) / n), rate = (r ?? 0) / 100;
  const on = (f) => at.map((t) => sum(flows.filter(([d]) => day(d) <= t).map(f(t))));
  const V = on((t) => ([d, a]) => a * (1 + rate) ** ((t - day(d)) / 365));
  V[n] = value;
  return { heading: "Over time", title: "Money invested and its value at a steady return", xLabel: "Date", x: at.map((t) => longDate(new Date(Math.round(t) * 86_400_000).toISOString())), series: [line("Value at this return", V), line("Net money invested", on(() => ([, a]) => a))] };
}

const funds = [
  {
    slug: "mutual-fund-returns", name: "Mutual Fund Returns", group: "Funds", blurb: "Work out the return of a fund you already hold.",
    about: "Enter what you invested, what it is worth now and how long you have held it. For a SIP or several investments, use the XIRR calculator.",
    fields: [rs("invested", "Amount invested", 100_000, 500, 1_000_000_000, 1000), rs("value", "Value today", 165_000, 1, 1_000_000_000, 1000), rs("paid", "Dividends received", 0, 0, 100_000_000, 500), mo("months", "Months held", 48, 1, 480)],
    assumptions: ["You invested once and did not withdraw anything.", "Returns for less than one year are shown as a total and are not turned into a yearly rate.", "Taxes are not included. Past returns do not predict future returns."],
    run({ invested: p, value, paid, months }) {
      const all = value + paid, total = (all / p - 1) * 100, year = ((all / p) ** (12 / months) - 1) * 100, short = months < 12, n = Math.min(months, 24), x = range(n).map((k) => Math.round((k * months) / n));
      return { main: short ? ["Total return", total, "percent"] : ["Yearly return (CAGR)", year, "percent"], rows: [["Gain or loss", all - p], ["Total return", total, "percent"], ["Value with dividends", all]], note: short ? "You have held this fund for less than a year, so a yearly return would be misleading." : undefined, chart: { heading: "Month by month", title: "Steady growth at this return", xLabel: "Month", x, series: [line("Value", x.map((k) => p * (all / p) ** (k / months))), line("Amount invested", x.map(() => p))] } };
    },
  },
  {
    slug: "xirr", name: "XIRR", group: "Funds", table: true, blurb: "Find the real yearly return of uneven investments.",
    about: "XIRR is the yearly return when you invest or withdraw different amounts on different dates. It is the right measure for a SIP with changes, top-ups or withdrawals.",
    fields: [
      { key: "flows", label: "Your investments and withdrawals", unit: "table", most: 60, cols: [["date", "Date", "date"], ["in", "Invested (₹)", "₹"], ["out", "Withdrawn (₹)", "₹"]], def: [["2023-04-05", 100_000, 0], ["2024-01-10", 50_000, 0], ["2025-02-15", 0, 30_000], ["2025-09-01", 75_000, 0]] },
      rs("value", "Value today", 265_000, 0, 1_000_000_000, 1000), { key: "date", label: "Date of this value", unit: "date", def: AS_OF },
    ],
    check: (v) => (v.flows.some(([d]) => d > v.date) ? "All dates must be on or before the date of the value." : !v.flows.some(([, a]) => a > 0) ? "Please enter at least one investment." : v.flows.every(([d]) => d === v.date) ? "The value must be from a later date than the first investment." : sum(v.flows.map(([, , b]) => b)) + v.value <= 0 ? "Please enter the value today or a withdrawal." : xirr([...v.flows.map(([d, a, b]) => [d, b - a]), [v.date, v.value]]) === null && "There is no clear yearly return for these numbers. Please check the amounts and dates."),
    assumptions: ["The method is the same as XIRR in Excel and Google Sheets, with 365 days in a year.", "For periods below one year, XIRR can look very high or low. Read it with care.", "Taxes are not included. Past returns do not predict future returns."],
    run({ flows, value, date }) {
      const r = xirr([...flows.map(([d, a, b]) => [d, b - a]), [date, value]]), put = sum(flows.map(([, a]) => a)), out = sum(flows.map(([, , b]) => b));
      return { main: ["XIRR (yearly return)", r, "percent"], rows: [["Total invested", put], ["Total withdrawn", out], ["Value today", value], ["Gain or loss", value + out - put]], chart: flowChart(flows.map(([d, a, b]) => [d, a - b]), date, value, r) };
    },
  },
  {
    slug: "portfolio-xirr", name: "Mutual Fund Portfolio XIRR", group: "Funds", table: true, blurb: "Get one yearly return for all your funds.",
    about: "Add a line for every investment in every fund, with its value today. The calculator gives one yearly return for the whole portfolio, and finds your best and weakest line.",
    fields: [
      { key: "funds", label: "Your funds", unit: "table", most: 30, cols: [["date", "Invested on", "date"], ["amount", "Amount (₹)", "₹"], ["value", "Value today (₹)", "₹"]], def: [["2022-06-15", 200_000, 325_000], ["2023-08-10", 100_000, 128_000], ["2024-11-20", 150_000, 158_000]] },
      { key: "date", label: "Date of these values", unit: "date", def: AS_OF },
    ],
    check: (v) => (v.funds.some(([d]) => d >= v.date) ? "Every investment must be before the date of the values." : v.funds.some(([, a]) => a <= 0) ? "Please enter the amount of every investment." : sum(v.funds.map(([, , b]) => b)) <= 0 ? "Please enter the value of at least one fund." : xirr([...v.funds.map(([d, a]) => [d, -a]), [v.date, sum(v.funds.map(([, , b]) => b))]]) === null && "There is no clear yearly return for these numbers. Please check the amounts and dates."),
    assumptions: ["Each line is one investment. For a SIP, add a line for each instalment, or use the XIRR calculator.", "The method is the same as XIRR in Excel and Google Sheets, with 365 days in a year.", "Taxes are not included. Past returns do not predict future returns."],
    run({ funds: list, date }) {
      const put = sum(list.map(([, a]) => a)), value = sum(list.map(([, , b]) => b)), r = xirr([...list.map(([d, a]) => [d, -a]), [date, value]]);
      const each = list.map(([, a, b]) => (b / a - 1) * 100);
      return { main: ["Portfolio XIRR (yearly return)", r, "percent"], rows: [["Total invested", put], ["Value today", value], ["Gain or loss", value - put], ["Total return of the best line", Math.max(...each), "percent"], ["Total return of the weakest line", Math.min(...each), "percent"]], chart: flowChart(list.map(([d, a]) => [d, a]), date, value, r) };
    },
  },
  {
    slug: "fund-comparison", name: "Mutual Fund Comparison", group: "Funds", blurb: "Compare two funds by return and yearly cost.",
    about: "Two funds with similar returns can end far apart when their costs differ. Enter the return before costs and the expense ratio of each. To compare real schemes, open Mutual Funds > Compare.",
    fields: [rs("amount", "Monthly investment", 10_000, 100, 1_000_000), yr("years", "Time period", 15), pc("ra", "Fund A: yearly return before costs", 12), pc("ca", "Fund A: expense ratio", 1.6, 0, 3, 0.05), pc("rb", "Fund B: yearly return before costs", 12), pc("cb", "Fund B: expense ratio", 0.6, 0, 3, 0.05)],
    assumptions: [START, "The expense ratio is taken off the yearly return. Published NAVs and past returns are already after costs.", MARKET, "Taxes and exit loads are not included."],
    run({ amount, years: y, ra, ca, rb, cb }) {
      const v = (r, c, k) => sipValue(amount, r - c, k * 12), a = v(ra, ca, y), b = v(rb, cb, y);
      return { main: ["Difference at the end", Math.abs(a - b)], rows: [["Value of fund A", a], ["Value of fund B", b], ["Cost effect in fund A", v(ra, 0, y) - a], ["Cost effect in fund B", v(rb, 0, y) - b]], note: Math.abs(a - b) < 1 ? "Both funds end at the same value with these numbers." : `Fund ${a > b ? "A" : "B"} ends higher with these numbers.`, chart: { title: "Growth of the two funds after costs", ...years(y), series: [line("Fund A", yearly(y, (k) => v(ra, ca, k))), line("Fund B", yearly(y, (k) => v(rb, cb, k)))] } };
    },
  },
  {
    slug: "regular-vs-direct", name: "Regular vs Direct Plan", group: "Funds", blurb: "See the effect of the two expense ratios.",
    about: "A Regular plan includes the commission of a distributor, who helps you with selection, paperwork and reviews. A Direct plan costs less, and you do these things yourself.",
    fields: [...sipFields(), pc("regular", "Expense ratio of the Regular plan", 1.7, 0, 3, 0.05), pc("direct", "Expense ratio of the Direct plan", 0.8, 0, 3, 0.05)],
    assumptions: ["The yearly return you enter is before costs, and it is the same for both plans, because both hold the same portfolio.", "GRINVEST is a mutual fund distributor and earns a commission from Regular plans.", MARKET, "Taxes and exit loads are not included."],
    run({ amount, rate, years: y, regular, direct }) {
      const v = (c, k) => sipValue(amount, rate - c, k * 12);
      return { main: ["Difference at the end", v(direct, y) - v(regular, y)], rows: [["Value of the Regular plan", v(regular, y)], ["Value of the Direct plan", v(direct, y)], ["Amount invested in each", amount * 12 * y]], chart: { title: "Growth of the two plans after costs", ...years(y), series: [line("Direct plan", yearly(y, (k) => v(direct, k))), line("Regular plan", yearly(y, (k) => v(regular, k)))] } };
    },
  },
  {
    slug: "equity-vs-debt", name: "Equity vs Debt Returns", group: "Funds", blurb: "Compare equity, debt and a mix of both.",
    about: "Equity can grow more but falls hard in bad years. Debt is steadier and usually grows less. This calculator also shows a mix that you choose.",
    fields: [rs("amount", "One-time investment", 500_000, 500, 100_000_000, 1000), pc("equity", "Yearly return of equity", 12), pc("debt", "Yearly return of debt", 7), pc("share", "Equity share of the mix", 60, 0, 100, 5), yr("years", "Time period", 10)],
    assumptions: ["The mix is brought back to your chosen shares every year.", "The calculator does not show risk. Equity can lose a third of its value or more in a bad year.", MARKET, COSTS],
    run({ amount, equity, debt, share, years: y }) {
      const mix = (equity * share + debt * (100 - share)) / 100;
      return { main: ["Value of your mix", grow(amount, mix, y)], rows: [["Only equity", grow(amount, equity, y)], ["Only debt", grow(amount, debt, y)], ["Yearly return of the mix", mix, "percent"]], chart: { title: "Equity, debt and your mix", ...years(y), series: [line("Equity", yearly(y, (k) => grow(amount, equity, k))), line("Your mix", yearly(y, (k) => grow(amount, mix, k))), line("Debt", yearly(y, (k) => grow(amount, debt, k)))] } };
    },
  },
  {
    slug: "mutual-fund-tax", name: "Mutual Fund Tax", group: "Funds", blurb: "Estimate the tax when you sell a fund.",
    about: "Tax on a fund depends on its type and how long you held it. You pay it only when you sell or switch.",
    fields: [pick("type", "Type of fund", ["Equity", "Debt", "Gold or other"]), rs("invested", "Amount invested", 500_000, 500, 1_000_000_000, 1000), rs("value", "Amount you receive", 800_000, 0, 1_000_000_000, 1000), mo("months", "Months held", 30, 1, 480), pc("slab", "Your income tax slab", 30, 0, 30, 5), rs("used", "Other long-term equity gains this year", 0, 0, 100_000_000, 1000)],
    assumptions: ["Equity means funds with at least 65% in Indian shares. Debt means funds with more than 65% in debt, bought after 31 March 2023, which are taxed at your slab rate.", "Gold and other funds: your slab rate up to 24 months, then 12.5%. Listed gold ETFs follow other holding periods.", ...taxNotes],
    run: ({ type, invested: p, value, months, slab, used }) => taxResult(type, value - p, months, slab, used, value),
  },
  {
    slug: "capital-gains-tax", name: "Capital Gains Tax", group: "Funds", blurb: "Estimate the tax on shares, property or gold.",
    about: "Capital gains tax is charged on the profit when you sell an asset. The rate depends on the asset and on how long you owned it.",
    fields: [pick("type", "What you sell", ["Listed shares", "Property", "Gold", "Unlisted shares"], 1), rs("buy", "Purchase price", 4_000_000, 500, 1_000_000_000, 1000), rs("sell", "Selling price", 7_000_000, 0, 1_000_000_000, 1000), rs("costs", "Costs of buying, improving and selling", 200_000, 0, 500_000_000, 1000), mo("months", "Months held", 60, 1, 600), pc("slab", "Your income tax slab", 30, 0, 30, 5)],
    assumptions: ["Property, physical gold and unlisted shares: your slab rate up to 24 months, then 12.5% without indexation.", "For land or a house bought before 23 July 2024, a resident individual may be able to choose 20% with indexation. This is not calculated here.", "Exemptions for buying another house or bonds are not included.", ...taxNotes],
    run: ({ type, buy, sell, costs, months, slab }) => taxResult(type === 0 ? 0 : 2, sell - buy - costs, months, slab, 0, sell),
  },
  {
    slug: "portfolio-rebalancing", name: "Portfolio Rebalancing", group: "Funds", blurb: "See what to move to get back to your plan.",
    about: "When one part of your portfolio grows faster, your risk changes. Rebalancing brings equity, debt and gold back to the shares you planned.",
    fields: [rs("equity", "Equity today", 700_000, 0, 1_000_000_000, 1000), rs("debt", "Debt today", 250_000, 0, 1_000_000_000, 1000), rs("gold", "Gold today", 50_000, 0, 1_000_000_000, 1000), pc("te", "Planned share of equity", 60, 0, 100, 5), pc("td", "Planned share of debt", 30, 0, 100, 5)],
    check: (v) => (v.te + v.td > 100 ? "The planned shares of equity and debt must not be more than 100% together." : v.equity + v.debt + v.gold <= 0 && "Please enter the value of at least one part."),
    assumptions: ["Gold gets the rest of the plan, after equity and debt.", "Selling can lead to tax and exit loads, which are not included. You can also rebalance with new investments and sell less."],
    run({ equity, debt, gold, te, td }) {
      const all = equity + debt + gold, move = [(all * te) / 100 - equity, (all * td) / 100 - debt, (all * (100 - te - td)) / 100 - gold], x = range(10).map((k) => k * 10);
      return { main: ["Total to move", sum(move.map(Math.abs)) / 2], rows: [["Equity: add or reduce (−)", move[0]], ["Debt: add or reduce (−)", move[1]], ["Gold: add or reduce (−)", move[2]], ["Share of equity today", (equity / all) * 100, "percent"], ["Total portfolio", all]], note: sum(move.map(Math.abs)) / 2 < all * 0.05 ? "You are within 5% of your plan. Many investors wait until the gap is larger." : undefined, chart: { heading: "Other equity shares", title: "Equity to add or reduce for each planned share", xLabel: "Planned share of equity (%)", x, series: [line("Amount to move", x.map((s) => Math.abs((all * s) / 100 - equity)))] } };
    },
  },
];

const LONGEST = 720; // months that the "how long" calculators look ahead
const planning = [
  {
    slug: "retirement-planning", name: "Retirement Planning", group: "Planning", blurb: "Check if your savings and SIP are enough to retire.",
    about: "This calculator compares the corpus you may need with the one you are building now, and shows the extra SIP that could close the gap.",
    fields: [yr("age", "Your age", 35, 18, 70), yr("retireAge", "Retirement age", 60, 35, 75), yr("lifeAge", "Plan until age", 85, 60, 100), rs("expenses", "Monthly expenses today", 50_000, 5000, 5_000_000, 1000), rs("saved", "Retirement savings so far", 1_000_000, 0, 500_000_000, 10_000), rs("sip", "Monthly investment now", 15_000, 0, 5_000_000, 500), pc("inflation", "Expected inflation", 6, 0, 15), pc("before", "Yearly return before retirement", 11), pc("after", "Yearly return after retirement", 7)],
    check: (v) => (v.retireAge <= v.age ? "The retirement age must be more than your age." : v.lifeAge <= v.retireAge && "The planning age must be more than your retirement age."),
    assumptions: ["Expenses rise with inflation before and after retirement. The corpus is used up by the age you plan until.", "Pension and other income are not counted. Your monthly investment stays the same.", MARKET, "Taxes are not included."],
    run({ age, retireAge, lifeAge, expenses, saved, sip: p, inflation, before, after }) {
      const y = retireAge - age, need = corpusFor(grow(expenses, inflation, y), inflation, after, (lifeAge - retireAge) * 12), have = (k) => grow(saved, before, k) + sipValue(p, before, k * 12), gap = need - have(y);
      return { main: [gap > 0 ? "Estimated shortfall at retirement" : "Estimated surplus at retirement", Math.abs(gap)], rows: [["Corpus you may need", need], ["Corpus you may have", have(y)], ["Your plan covers", (have(y) / need) * 100, "percent"], ["Extra monthly investment needed", sipFor(gap, before, y * 12)]], note: gap <= 0 ? "By this estimate, you are on track. Review the plan every year." : undefined, chart: { title: "Your savings compared with the corpus needed", xLabel: "Age", x: range(y).map((k) => age + k), series: [line("Your savings", yearly(y, have)), line("Corpus needed", yearly(y, () => need))] } };
    },
  },
  {
    slug: "home-purchase", name: "Home Purchase Goal", group: "Planning", blurb: "Plan the down payment for your home.",
    about: "Banks usually lend up to 75–90% of the price, so you need the rest from savings. This calculator finds the monthly investment for your down payment.",
    fields: [rs("price", "Price of the home today", 8_000_000, 100_000, 1_000_000_000, 100_000), pc("rise", "Yearly rise of the price", 6, 0, 20), pc("down", "Down payment", 25, 10, 100, 5), yr("years", "Years until you buy", 6, 1, 30), rs("saved", "Already saved for this", 500_000, 0, 500_000_000, 10_000), pc("rate", "Expected yearly return", 10)],
    assumptions: ["You invest at the start of every month, and existing savings grow at the same return.", "Stamp duty, registration and interiors often add 8–12% to the price. They are not included.", MARKET, COSTS],
    run({ price, rise, down, years: y, saved, rate }) {
      const later = grow(price, rise, y), need = (later * down) / 100, have = grow(saved, rate, y), p = sipFor(need - have, rate, y * 12);
      return { main: ["Monthly investment needed", p], rows: [[`Price after ${y} year${y > 1 ? "s" : ""}`, later], ["Down payment needed", need], ["Your current savings may grow to", have], ["Home loan needed", later - need]], note: p === 0 ? "Your current savings may already cover the down payment." : undefined, chart: { title: "Your savings compared with the down payment", ...years(y), series: [line("Your savings", yearly(y, (k) => grow(saved, rate, k) + sipValue(p, rate, k * 12))), line("Down payment", yearly(y, (k) => (grow(price, rise, k) * down) / 100))] } };
    },
  },
  {
    slug: "wealth-milestone", name: "Wealth Milestone", group: "Planning", blurb: "See when you may reach ₹1 crore or more.",
    about: "Choose a milestone, such as ₹50 lakh or ₹1 crore. The calculator finds the month in which your savings and SIP may reach it.",
    fields: [rs("target", "Milestone", 10_000_000, 10_000, 1_000_000_000, 100_000), rs("saved", "Investments you have today", 300_000, 0, 500_000_000, 10_000), rs("amount", "Monthly investment", 15_000, 100, 1_000_000), pc("step", "Yearly increase of the SIP", 5, 0, 50, 1), pc("rate", "Expected yearly return", 12)],
    check: (v) => v.saved >= v.target && "You have already reached this milestone. Please enter a higher one.",
    assumptions: ["You invest at the start of every month and raise the amount once every 12 months. The calculator looks 60 years ahead.", "The milestone is not raised for inflation.", MARKET, COSTS],
    run({ target, saved, amount, step, rate }) {
      let v = saved, put = saved, k = 0, half = 0;
      const V = [v];
      while (v < target && k < LONGEST) { const p = grow(amount, step, Math.floor(k / 12)); v = (v + p) * (1 + monthly(rate)); put += p; k++; if (!half && v >= target / 2) half = k; if (k % 12 === 0) V.push(v); }
      const done = v >= target;
      if (k % 12) V.push(v);
      return { main: [done ? "You may reach it in" : "Not reached within", k, "duration"], rows: [["Time for the first half", half || k, "duration"], ["Time for the second half", k - (half || k), "duration"], ["Amount you put in", put], ["Estimated value then", v]], note: done ? undefined : "The milestone is not reached in 60 years. Try a higher SIP or a lower milestone.", chart: { title: "The way to your milestone", ...years(V.length - 1), series: [line("Your investments", V), line("Milestone", V.map(() => target))] } };
    },
  },
  {
    slug: "financial-independence", name: "Financial Independence", group: "Planning", blurb: "Find the corpus that could pay for your life.",
    about: "You are financially independent when your investments can pay your expenses. The calculator finds that amount and when you may reach it.",
    fields: [rs("expenses", "Monthly expenses today", 50_000, 5000, 5_000_000, 1000), pc("draw", "Yearly withdrawal from the corpus", 3.5, 2, 6), rs("saved", "Investments you have today", 2_000_000, 0, 500_000_000, 10_000), rs("amount", "Monthly investment", 40_000, 0, 5_000_000), pc("step", "Yearly increase of the investment", 8, 0, 30, 1), pc("rate", "Expected yearly return", 11), pc("inflation", "Expected inflation", 6, 0, 15)],
    assumptions: ["The corpus needed is one year of expenses divided by the withdrawal rate, and it rises with inflation.", "A withdrawal of 3–4% a year is a common rule of thumb and not a guarantee, especially for long retirements in India.", "The calculator looks 60 years ahead.", MARKET, "Taxes are not included."],
    run({ expenses, draw, saved, amount, step, rate, inflation }) {
      const today = (expenses * 12) / (draw / 100), need = (k) => grow(today, inflation, k / 12);
      let v = saved, k = 0;
      const V = [v], N = [today];
      while (v < need(k) && k < LONGEST) { v = (v + grow(amount, step, Math.floor(k / 12))) * (1 + monthly(rate)); k++; if (k % 12 === 0) { V.push(v); N.push(need(k)); } }
      const done = v >= need(k);
      if (k % 12 || k === 0) { V.push(v); N.push(need(k)); }
      return { main: [k === 0 ? "You are already there. Time needed" : done ? "You may be independent in" : "Not reached within", k, "duration"], rows: [["Corpus needed at today’s prices", today], ["Corpus needed on that date", need(k)], ["Your investments on that date", v], ["Covered by today’s investments", (saved / today) * 100, "percent"]], note: done ? undefined : "The corpus is not reached in 60 years. Try a higher investment or lower expenses.", chart: { title: "Your investments compared with the corpus needed", ...years(V.length - 1), series: [line("Your investments", V), line("Corpus needed", N)] } };
    },
  },
  {
    slug: "emergency-fund", name: "Emergency Fund", group: "Planning", blurb: "Find how much to keep ready for bad days.",
    about: "An emergency fund pays your bills when you lose income or face a sudden cost. Most families keep 3 to 6 months of expenses, and people with irregular income keep more.",
    fields: [rs("expenses", "Monthly household expenses", 40_000, 1000, 5_000_000, 1000), rs("emis", "Monthly EMIs and premiums", 15_000, 0, 5_000_000, 500), mo("cover", "Months to cover", 6, 1, 24), rs("saved", "Already kept aside", 50_000, 0, 100_000_000, 5000), mo("build", "Months to build it", 12, 1, 60)],
    assumptions: ["No return is counted, because this money should be in a safe place that you can reach quickly, such as a savings account, sweep-in FD or liquid fund.", "Health insurance is separate. A large hospital bill can use up the whole fund."],
    run({ expenses, emis, cover, saved, build }) {
      const need = (expenses + emis) * cover, gap = Math.max(0, need - saved);
      return { main: ["Emergency fund needed", need], rows: [["Still to save", gap], ["Save every month", gap / build], ["Your savings today cover", (saved / (expenses + emis)), "months"]], note: gap === 0 ? "Your emergency fund is complete by this estimate." : undefined, chart: { heading: "Month by month", title: "Building your emergency fund", xLabel: "Month", x: range(build), series: [line("Your fund", range(build).map((k) => saved + (gap * k) / build)), line("Fund needed", range(build).map(() => need))] } };
    },
  },
  {
    slug: "human-life-value", name: "Human Life Value", group: "Planning", blurb: "Estimate your life cover from your income.",
    about: "Human Life Value is today’s worth of the income your family would lose. The Life Insurance calculator starts from expenses and loans instead, so it helps to compare both.",
    fields: [yr("age", "Your age", 35, 18, 70), yr("retireAge", "Retirement age", 60, 35, 75), rs("income", "Yearly income after tax", 1_200_000, 50_000, 500_000_000, 10_000), pc("own", "Share you spend on yourself", 30, 0, 80, 5), pc("up", "Yearly rise of income", 6, 0, 20), pc("rate", "Yearly return on the claim money", 7, 0, 15), rs("cover", "Existing life cover", 0, 0, 500_000_000, 100_000)],
    check: (v) => v.retireAge <= v.age && "The retirement age must be more than your age.",
    assumptions: ["The family receives the income at the start of every year until your retirement age.", "Loans, goals and savings are not counted here.", "Your insurer decides the cover you can get, based on income, age and health."],
    run({ age, retireAge, income: pay, own, up, rate, cover }) {
      const n = retireAge - age, first = (pay * (100 - own)) / 100, q = (1 + up / 100) / (1 + rate / 100), v = (k) => (Math.abs(q - 1) < 1e-9 ? first * k : (first * (1 - q ** k)) / (1 - q));
      return { main: ["Human Life Value", v(n)], rows: [["Income your family uses now, yearly", first], ["Existing life cover", cover], ["Additional cover to consider", Math.max(0, v(n) - cover)], ["Compared with your yearly income", v(n) / pay, "times"]], chart: { title: "Human Life Value at each age", xLabel: "Age", x: range(n).map((k) => age + k), series: [line("Human Life Value", range(n).map((k) => v(n - k) * (1 + up / 100) ** k))] } };
    },
  },
  {
    slug: "education-inflation", name: "Education Cost Inflation", group: "Planning", blurb: "See the fees of every year of a future course.",
    about: "Fees rise before the course starts and also during it. This calculator adds up each year’s fee, so that the last year is not a surprise. For the monthly investment, use the Child Education calculator.",
    fields: [rs("fee", "Yearly fee today", 400_000, 1000, 50_000_000, 5000), yr("start", "Years until the course starts", 10, 0, 25), yr("length", "Length of the course", 4, 1, 8), pc("inflation", "Yearly rise of fees", 9, 0, 20)],
    assumptions: ["Fees rise by the same percentage every year and are paid at the start of each year.", "Travel, living costs abroad and exchange rates are not included."],
    run({ fee, start, length, inflation }) {
      const f = (k) => grow(fee, inflation, k), all = sum(range(length - 1).map((k) => f(start + k))), n = start + length - 1;
      return { main: ["Total cost of the course", all], rows: [["The same course today", fee * length], ["Extra because of rising fees", all - fee * length], ["Fee in the first year", f(start)], ["Fee in the last year", f(n)]], chart: { title: "Yearly fee until the end of the course", ...years(Math.max(1, n)), series: [line("Yearly fee", yearly(Math.max(1, n), f))] } };
    },
  },
];

export const moreCalculators = [...sip, ...income, ...growth, ...funds, ...planning];
