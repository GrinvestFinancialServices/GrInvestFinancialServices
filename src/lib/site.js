// Business details that rarely change. Phone, WhatsApp, social links and similar values
// can be changed in the admin panel; the values here are only the starting point.
export const site = {
  name: "GRINVEST Financial Services LLP",
  url: (process.env.SITE_URL || "https://example.com").replace(/\/$/, ""), // set SITE_URL to the real domain
  email: "info@grinvest.co.in",
  phone: "+919873599067", // Call buttons
  whatsapp: "+919873599067",
  location: "East Delhi, Delhi NCR",
  social: { instagram: "https://www.instagram.com/grinvest_official/", youtube: "https://www.youtube.com/@GRinvestLLP" },
};

export const bookHref = "/contact"; // the Get in Touch form
export const riskLine = "Mutual fund investments are subject to market risks. Please read all scheme-related documents carefully.";

/** +919876543210 becomes +91 98765 43210; other numbers stay as they are. */
const readable = (n) => n.replace(/^(\+91)(\d{5})(\d{5})$/, "$1 $2 $3");

/** The visitor-facing settings plus ready-made links. Without a number, Call and WhatsApp open an email. */
export function withLinks(s) {
  const mail = (subject) => `mailto:${s.email}?subject=${encodeURIComponent(subject)}`;
  return {
    email: s.email, phone: readable(s.phone), whatsapp: readable(s.whatsapp), location: s.location, address: s.address, arn: s.arn, clients: s.clients, experience: s.experience,
    ga: s.ga, portfolio: s.portfolio, aiOn: s.aiOn, aiWelcome: { en: s.aiWelcome, hi: s.aiWelcomeHi }, officer: s.officer,
    social: { facebook: s.facebook, instagram: s.instagram, youtube: s.youtube, linkedin: s.linkedin, x: s.x },
    mailHref: `mailto:${s.email}`,
    callHref: s.phone ? `tel:${s.phone}` : mail("Call request"),
    whatsappHref: s.whatsapp ? `https://wa.me/${s.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent("Hi GRINVEST, I would like to know more about your services.")}` : mail("WhatsApp request"),
  };
}

/** The top menu. `menu` holds the names from Admin > Website Pages > Menu & Footer, `services` the [name, address] of every service on the website. */
export const navFor = ({ menu: m, services }) => {
  const sip = "/mutual-funds-sip", funds = services.some((s) => s[1] === sip);
  return [
    { label: m.home, href: "/" },
    { label: m.about, href: "/about" },
    { label: m.services, href: "/services", items: services.filter((s) => s[1] !== sip) },
    { label: m["mutual-funds-sip"], href: funds ? sip : "/mutual-funds", items: [...(funds ? [[m["funds-about"], sip]] : []), [m["mutual-funds"], "/mutual-funds"], [m.compare, "/mutual-funds/compare"], [m.amcs, "/mutual-funds/amcs"], [m.market, "/mutual-funds/market"]] },
    ...["calculators", "corporate-solutions", "blog", "faq", "contact"].map((k) => ({ label: m[k], href: `/${k}` })),
  ];
};
