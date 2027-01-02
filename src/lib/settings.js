import { site } from "./site.js";

// Every setting the owner can change in the admin panel, with its starting value.
export const settingGroups = [
  ["Contact details", [
    ["email", "Email", "email"], ["phone", "Phone for the Call buttons", "phone", "With country code, e.g. +919876543210. Leave empty to use email."],
    ["whatsapp", "WhatsApp number", "phone", "With country code, e.g. +919876543210. Leave empty to use email."],
    ["phone2", "Second phone number (optional)", "phone", "Shown below the first one on the Contact and home pages."], ["whatsapp2", "Second WhatsApp number (optional)", "phone", "Shown below the first one on the Contact and home pages."], ["location", "Location (optional)", "text", "Shown at the top of every page and on the name card only when filled in."], ["address", "Office address (optional)", "area", "Shown with a map on the home page, and on the Contact page and in the footer, only when filled in."],
  ]],
  ["Social media", [["facebook", "Facebook link", "url"], ["instagram", "Instagram link", "url"], ["youtube", "YouTube link", "url"], ["linkedin", "LinkedIn link", "url"], ["x", "X link", "url"]]],
  ["Home page", [
    ["clients", "Happy clients", "number", "Use a genuine figure that you can support."], ["experience", "Years of experience", "number"],
    ["featured", "Example funds (scheme codes)", "codes", "Three AMFI scheme codes with commas. The first one is shown as the chart."],
  ]],
  ["Compliance", [
    ["arn", "ARN number", "text", "Shown in the footer when filled in, e.g. ARN-000000."], ["officer", "Grievance contact name", "text"],
    ["portfolio", "Show the Portfolio Management page", "switch", "Turn on only after GRINVEST confirms it is authorised for this service."],
  ]],
  ["Newsletter and videos", [
    ["newsLimit", "Newsletter emails per day", "number", "Stay well below the daily limit of your email service, because enquiries, appointments and codes use the same limit. The rest is sent on the next day."],
    ["channel", "YouTube channel ID", "channel", "Starts with UC. In YouTube Studio: Settings, Channel, Advanced settings."], ["latest", "Show the newest videos of the channel by themselves", "switch"],
  ]],
  ["Google", [["ga", "Google Analytics 4 ID", "ga", "e.g. G-XXXXXXXXXX. It loads only after a visitor accepts."], ["gsc", "Search Console verification code", "text", "Only the content value of the HTML tag."],
    ["gmap", "Google Business Profile link", "url", "The Share link of GRINVEST on Google Maps. It shows the Google reviews section on the home page."], ["place", "Google Place ID", "place", "Starts with ChIJ. Together with GOOGLE_PLACES_API_KEY on the server it shows the real rating and reviews."]]],
];
export const aiSettings = [
  ["aiOn", "AI assistant is on", "switch"], ["aiWelcome", "Welcome message in English", "area"], ["aiWelcomeHi", "Welcome message in Hindi", "area"], ["aiMessages", "Messages allowed per day (whole website)", "number"], ["aiPerChat", "Messages allowed per conversation", "number"],
  ["aiBudget", "Spending limit per day (US dollars)", "decimal", "The assistant stops for the day when the estimated cost reaches this amount."],
];

export const defaults = {
  email: site.email, phone: site.phone, whatsapp: site.whatsapp, phone2: "", whatsapp2: "", location: site.location, address: "",
  facebook: "", instagram: site.social.instagram, youtube: site.social.youtube, linkedin: "", x: "",
  clients: 500, experience: 15, featured: "100822,101525,101349",
  arn: "ARN-159547", officer: "", portfolio: false, ga: "", gsc: "", gmap: "", place: "",
  newsLimit: 200, channel: "UCxj0aNGR63IG2Dy67ODumsg", latest: true,
  aiOn: true, aiMessages: 300, aiPerChat: 20, aiBudget: 3,
  aiWelcome: "Hello! Welcome to GRINVEST Financial Services. I am your AI Financial Assistant. Would you like to know about mutual funds, SIP, insurance, retirement planning, loan calculators or financial planning? I am here to help.",
  aiWelcomeHi: "नमस्ते! GRINVEST Financial Services में आपका स्वागत है। मैं आपका AI फ़ाइनेंशियल असिस्टेंट हूं। क्या आपको म्यूचुअल फंड, SIP, इंश्योरेंस, रिटायरमेंट प्लानिंग, लोन कैलकुलेटर या फ़ाइनेंशियल प्लानिंग के बारे में जानकारी चाहिए? मैं आपकी मदद के लिए यहां हूं।",
};

// The first welcome message mixed two languages. Where it is still saved, the English one takes its place.
const oldWelcome = "Namaste! Welcome to GRINVEST Financial Services. Main aapka AI Financial Assistant hoon. Aapko Mutual Funds, SIP, Insurance, Retirement Planning, Loan Calculators ya Financial Planning ke baare mein jaankari chahiye? Main aapki help kar sakta hoon.";

// Values that GRINVEST has replaced. Where they are still saved, the present starting value takes their place.
// When an owner saves one of them again on purpose, a "keep-" row next to it says so.
export const replaced = { phone: "+919873599067", whatsapp: "+919873599067", experience: "8", location: "East Delhi, Delhi NCR", arn: "" };

/** The settings from the rows of the settings table. Missing ones have their starting value. */
export function readSettings(rows) {
  const all = Object.fromEntries(rows.map((r) => [r.key, r.value])), s = { ...defaults };
  for (const [k, v] of Object.entries(defaults)) if (k in all && (all[k] !== replaced[k] || all[`keep-${k}`])) s[k] = typeof v === "boolean" ? all[k] === "1" : typeof v === "number" ? Number(all[k]) : all[k];
  if (s.aiWelcome === oldWelcome) s.aiWelcome = defaults.aiWelcome;
  return s;
}

const ranges = { newsLimit: [1, 100_000], clients: [1, 1_000_000], experience: [1, 100], aiMessages: [0, 100_000], aiPerChat: [1, 100], aiBudget: [0, 1000] };
const hosts = { facebook: /(^|\.)(facebook\.com|fb\.com)$/, instagram: /(^|\.)instagram\.com$/, youtube: /(^|\.)(youtube\.com|youtu\.be)$/, linkedin: /(^|\.)linkedin\.com$/, x: /(^|\.)(x\.com|twitter\.com)$/, gmap: /^((www|maps|search|business)\.)?google\.(com|co\.in)$|^(maps\.app\.goo\.gl|g\.page|g\.co|share\.google)$/ };

/** Returns { value } ready to store, or { error }. */
export function checkSetting(key, type, raw) {
  if (type === "switch") return { value: raw === "on" ? "1" : "0" };
  const v = String(raw ?? "").replace(/\r/g, "").trim();
  const bad = (error) => ({ error });
  if (type === "area") return v.length > 1000 ? bad("Use 1000 characters or fewer.") : key.startsWith("aiWelcome") && !v ? bad("Please write a welcome message.") : { value: v };
  if (/[\n\u0000-\u001f]/.test(v) || v.length > 200) return bad("Please check this value.");
  if (type === "number" || type === "decimal") {
    const n = Number(v), [lo, hi] = ranges[key];
    return !v || !Number.isFinite(n) || n < lo || n > hi || (type === "number" && !Number.isInteger(n)) ? bad(`Enter a number from ${lo} to ${hi}.`) : { value: String(n) };
  }
  if (type === "email") return /^[^\s@<>",;:]+@[^\s@<>",;:]+\.[a-z]{2,}$/i.test(v) ? { value: v.toLowerCase() } : bad("Please enter a valid email.");
  if (!v) return { value: "" };
  if (type === "phone") { const p = v.replace(/[\s()-]/g, ""); return /^\+[1-9]\d{8,14}$/.test(p) ? { value: p } : bad("Start with + and the country code, e.g. +919876543210."); }
  if (type === "url") { try { const u = new URL(v); if (u.protocol === "https:" && hosts[key].test(u.hostname)) return { value: u.href }; } catch {} return bad("Please paste the full https:// link of this account."); }
  if (type === "channel") return /^UC[\w-]{22}$/.test(v) ? { value: v } : bad("The channel ID starts with UC and has 24 characters.");
  if (type === "place") return /^[\w-]{20,255}$/.test(v) ? { value: v } : bad("The Place ID usually starts with ChIJ and has no spaces.");
  if (type === "ga") return /^G-[A-Z0-9]{6,14}$/.test(v) ? { value: v } : bad("The ID looks like G-XXXXXXXXXX.");
  if (type === "codes") { const c = v.split(/[\s,]+/).filter(Boolean); return c.length === 3 && c.every((x) => /^\d{5,7}$/.test(x)) ? { value: c.join(",") } : bad("Enter three scheme codes with commas."); }
  return { value: v };
}
