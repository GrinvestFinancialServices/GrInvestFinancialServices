const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const plain = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

export const money = (n) => inr.format(Math.round(n) || 0);

/** ₹12.5 L, ₹3.2 Cr: for chart axes and tight places. */
export function shortMoney(n) {
  const a = Math.abs(n);
  if (a >= 1e7) return `₹${plain.format(+(n / 1e7).toFixed(a >= 1e9 ? 0 : 2))} Cr`;
  if (a >= 1e5) return `₹${plain.format(+(n / 1e5).toFixed(1))} L`;
  if (a >= 1e3) return `₹${plain.format(+(n / 1e3).toFixed(1))}K`;
  return `₹${plain.format(Math.round(n))}`;
}

export const number = (n) => plain.format(n);
export const percent = (n, sign) => `${sign && n > 0 ? "+" : ""}${n.toFixed(2)}%`;

export function duration(months) {
  const y = Math.floor(months / 12), m = Math.round(months % 12);
  return [y && `${y} year${y > 1 ? "s" : ""}`, m && `${m} month${m > 1 ? "s" : ""}`].filter(Boolean).join(" ") || "0 months";
}

const times = (n) => `${n.toFixed(1)} times`, months = (n) => `${n.toFixed(1)} months`;

export const show = (value, kind) => ({ money, percent, duration, number, times, months }[kind || "money"])(value);

export const longDate = (iso) => new Date(`${String(iso).slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
