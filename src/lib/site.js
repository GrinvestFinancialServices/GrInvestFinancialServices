// Business details that rarely change. Phone, WhatsApp, social links and similar values
// can be changed in the admin panel; the values here are only the starting point.
const own = "https://www.grinvest.co.in";
/** SITE_URL replaces the address, for example on a test server. An empty, broken or example value is ignored: it would tell Google that the pages belong to another website. */
export function siteAddress(value = "") {
  try { const u = new URL(value.trim()); return /^https?:$/.test(u.protocol) && !/(^|\.)example\.(com|org|net)$/i.test(u.hostname) ? u.origin : own; } catch { return own; }
}

export const site = {
  name: "GRINVEST Financial Services LLP",
  url: siteAddress(process.env.SITE_URL),
  website: "www.grinvest.co.in", // as printed on the PDF reports
  email: "info@grinvest.co.in",
  phone: "+919711499067", // Call buttons
  whatsapp: "+919711499067",
  location: "", // GRINVEST has no office at present; the place appears only when it is filled in
  social: { instagram: "https://www.instagram.com/grinvest_official/", youtube: "https://www.youtube.com/@GRinvestLLP" },
};

export const bookHref = "/book"; // choose a date and time
export const riskLine = "Mutual fund investments are subject to market risks. Please read all scheme-related documents carefully.";

/** The regulators and their help pages for investors and policyholders. */
export const officialSites = [["AMFI", "https://www.amfiindia.com"], ["SEBI Investor", "https://investor.sebi.gov.in"], ["SEBI SCORES", "https://scores.sebi.gov.in"], ["IRDAI", "https://irdai.gov.in"], ["Bima Bharosa", "https://bimabharosa.irdai.gov.in"]];

/** +919876543210 becomes +91 98765 43210; other numbers stay as they are. */
const readable = (n) => n.replace(/^(\+91)(\d{5})(\d{5})$/, "$1 $2 $3");

/** The visitor-facing settings plus ready-made links. Without a number, Call and WhatsApp open an email. */
export function withLinks(s) {
  const chat = (n, text = "Hi GRINVEST, I would like to know more about your services.") => `https://wa.me/${n.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
  const mail = (subject) => `mailto:${s.email}?subject=${encodeURIComponent(subject)}`;
  return {
    email: s.email, phone: readable(s.phone), whatsapp: readable(s.whatsapp), location: s.location, address: s.address, arn: s.arn, clients: s.clients, experience: s.experience,
    ga: s.ga, gmap: s.gmap, portfolio: s.portfolio, aiOn: s.aiOn, aiWelcome: { en: s.aiWelcome, hi: s.aiWelcomeHi }, officer: s.officer,
    social: { facebook: s.facebook, instagram: s.instagram, youtube: s.youtube, linkedin: s.linkedin, x: s.x },
    mailHref: `mailto:${s.email}`,
    callHref: s.phone ? `tel:${s.phone}` : mail("Call request"),
    whatsappHref: s.whatsapp ? chat(s.whatsapp) : mail("WhatsApp request"),
    joinHref: s.whatsapp ? chat(s.whatsapp, "Hi GRINVEST, I would like to join your team and start my career with you.") : mail("Join Our Team"),
    // All numbers as [text, link], for the places that show them.
    phones: [s.phone, s.phone2].filter(Boolean).map((n) => [readable(n), `tel:${n}`]), whatsapps: [s.whatsapp, s.whatsapp2].filter(Boolean).map((n) => [readable(n), chat(n)]),
  };
}

/** The top menu. `menu` holds the names from Admin > Website Pages > Menu & Footer, `services` the [name, address] of every service on the website. */
export const navFor = ({ menu: m, services }) => {
  const sip = "/mutual-funds-sip", funds = services.some((s) => s[1] === sip);
  return [
    { label: m.home, href: "/" },
    { label: m.about, href: "/about" },
    { label: m.services, href: "/services", items: services.filter((s) => s[1] !== sip) },
    { label: m["mutual-funds-sip"], href: funds ? sip : "/mutual-funds", items: [...(funds ? [[m["funds-about"], sip]] : []), [m["mutual-funds"], "/mutual-funds"], [m.compare, "/mutual-funds/compare"], [m.amcs, "/mutual-funds/amcs"], [m.market, "/mutual-funds/market"], [m.desk, "/service-centre"]] },
    { label: m.calculators, href: "/calculators", items: [[m.tools, "/tools"], ["Risk Profiler", "/tools/risk-profiler"], ["Goal Planning Studio", "/tools/goal-studio"], ["Asset Allocation", "/tools/asset-allocation"], ["Financial Dashboard", "/tools/dashboard"], [m.health, "/financial-health-check"], [m.plan, "/financial-plan"]] },
    ...["corporate-solutions", "join-our-team"].map((k) => ({ label: m[k], href: `/${k}` })),
    { label: m.blog, href: "/blog", items: [[m.glossary, "/learning-centre"], [m.videos, "/videos"], [m.reviews, "/reviews"], [m.newsletter, "/newsletter"]] },
    ...["faq", "contact"].map((k) => ({ label: m[k], href: `/${k}` })),
  ];
};
