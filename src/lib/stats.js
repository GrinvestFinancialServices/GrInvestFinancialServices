// What the website counts. Only totals per day are kept: no names, no cookies and nothing about a single visitor.
export const pdfKinds = { calculator: "Calculators", scheme: "Fund scheme", compare: "Fund comparison", health: "Financial Health Check", plan: "Financial Planning Report", chat: "AI assistant answers", profile: "Company profile", brochure: "Corporate brochure", service: "Service request", risk: "Risk Profiler", allocation: "Asset Allocation Analyzer", goals: "Goal Planning Studio", dashboard: "Financial Dashboard" };
export const statKinds = ["view", "calculator", "pdf", "whatsapp", "call"];
/** Every scheme and fund house page counts as one page, otherwise the list would have thousands of entries. */
export const pageName = (path) => { const p = String(path).split(/[?#]/)[0].replace(/(.)\/$/, "$1"); return /^\/mutual-funds\/\d+$/.test(p) ? "/mutual-funds/[scheme]" : /^\/mutual-funds\/amcs\/[a-z0-9-]+$/.test(p) ? "/mutual-funds/amcs/[house]" : p; };

/** Sends one count. It never blocks the page and never shows an error. */
export function track(kind, name) {
  try { navigator.sendBeacon("/api/stats", new Blob([JSON.stringify({ kind, name })], { type: "application/json" })); } catch {}
}
