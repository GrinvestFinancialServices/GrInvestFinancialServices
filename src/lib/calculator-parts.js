// Fields and formulas that the calculators share. Rates are yearly percentages.

export const rs = (key, label, def, min, max, step = 500) => ({ key, label, def, min, max, step, unit: "₹" });
export const pc = (key, label, def, min = 0, max = 30, step = 0.1) => ({ key, label, def, min, max, step, unit: "%" });
export const yr = (key, label, def, min = 1, max = 40) => ({ key, label, def, min, max, step: 1, unit: "years" });
export const mo = (key, label, def, min = 1, max = 120) => ({ key, label, def, min, max, step: 1, unit: "months" });
/** One of a few choices. The value is the number of the choice, starting at 0. */
export const pick = (key, label, options, def = 0) => ({ key, label, def, min: 0, max: options.length - 1, step: 1, unit: "choice", options });

export const monthly = (r) => r / 1200;
export const range = (n) => Array.from({ length: n + 1 }, (_, i) => i);

/** Value of a monthly investment made at the start of each month. */
export const sipValue = (p, r, months) => {
  const i = monthly(r);
  return i ? p * (((1 + i) ** months - 1) / i) * (1 + i) : p * months;
};
/** Monthly investment needed to reach a target. */
export const sipFor = (target, r, months) => (target <= 0 ? 0 : target / sipValue(1, r, months));
/** Growth with returns added once a year. */
export const grow = (p, r, years) => p * (1 + r / 100) ** years;
/** Growth with returns added every month, as in a SIP. Used where a SIP and a one-time amount are compared. */
export const growMonthly = (p, r, months) => p * (1 + monthly(r)) ** months;

export const yearly = (years, fn) => range(years).map(fn);
export const line = (name, data) => ({ name, data });
export const years = (n) => ({ xLabel: "Year", x: range(n) });

export const MARKET = "The return you enter stays the same every year. Real market returns go up and down and are not guaranteed.";
export const COSTS = "Taxes, exit loads and fund expenses are not included.";

/** Money needed at retirement to pay monthly expenses that rise with inflation. `first` is the first month's expense. */
export function corpusFor(first, inflation, rate, months) {
  const q = (1 + inflation / 100) ** (1 / 12) / (1 + monthly(rate));
  return Math.abs(q - 1) < 1e-9 ? first * months : (first * (1 - q ** months)) / (1 - q);
}

const DAY = 86_400_000;
/** Yearly return (XIRR) of dated payments: [isoDate, amount], money paid in is negative. Null when there is no answer. */
export function xirr(flows) {
  const t0 = Math.min(...flows.map(([d]) => Date.parse(d))), list = flows.map(([d, a]) => [(Date.parse(d) - t0) / DAY / 365, a]);
  if (!list.some(([, a]) => a > 0) || !list.some(([, a]) => a < 0) || list.every(([t]) => t === 0)) return null;
  const f = (r) => list.reduce((n, [t, a]) => n + a / (1 + r) ** t, 0);
  // Look for the first change of sign, starting near zero, and then halve the gap.
  const steps = [-0.9999, -0.99, -0.95, -0.9, -0.8, -0.7, -0.6, -0.5, -0.4, -0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3, 0.5, 0.75, 1, 1.5, 2, 3, 5, 10, 25, 100, 1000];
  const gaps = steps.slice(1).map((b, i) => [steps[i], b]).filter(([a, b]) => f(a) * f(b) <= 0).sort((a, b) => Math.abs(a[0] + a[1]) - Math.abs(b[0] + b[1]));
  if (!gaps.length) return null;
  let [a, b] = gaps[0];
  const up = f(a) < f(b);
  for (let k = 0; k < 200; k++) { const m = (a + b) / 2; if (f(m) < 0 === up) a = m; else b = m; }
  return ((a + b) / 2) * 100;
}
