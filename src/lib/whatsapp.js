// Ready-made WhatsApp messages, so the team sees at once what a visitor needs.
const hi = (t) => `Hi GRINVEST, ${t}`;
export const waFor = {
  "mutual-funds-sip": hi("I would like to know more about mutual funds and SIP."), "sip-investment": hi("I would like to start a SIP. Please guide me."), "wealth-management": hi("I would like to know more about wealth management."), "financial-planning": hi("I need help with my financial planning."),
  "retirement-planning": hi("I would like to plan my retirement."), "child-future-planning": hi("I would like to plan for my child’s future."), "goal-planning": hi("I would like to plan for my financial goals."), "life-insurance": hi("I have an enquiry about life insurance."), "health-insurance": hi("I have an enquiry about health insurance."),
  "motor-insurance": hi("I have an enquiry about motor insurance."), "corporate-solutions": hi("I would like to know more about your corporate financial solutions for our company."), "business-owner-planning": hi("I own a business and need help with financial planning."), "employee-wellness": hi("I would like to know more about financial wellness programs for our employees."),
};
/** A chat with GRINVEST that starts with this text. Without a WhatsApp number it becomes an email. */
export const waLink = (site, text) => (site.whatsappHref.startsWith("https://wa.me/") ? `${site.whatsappHref.split("?")[0]}?text=${encodeURIComponent(text)}` : `mailto:${site.email}?subject=${encodeURIComponent("Enquiry from the website")}&body=${encodeURIComponent(text)}`);
/** Lets the visitor choose who gets the text. */
export const waShare = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`;
