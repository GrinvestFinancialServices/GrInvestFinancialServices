import { site } from "./site";

/** Titles that were replaced for search engines: [page, old title]. Saved copies of an old title then show the new one. */
export const oldTitles = {
  home: "GRINVEST Financial Services LLP | Wealth Management & Insurance", services: "Financial Services", contact: "Contact GRINVEST", "join-our-team": "Join Our Team: Insurance Advisor & Wealth Manager Careers",
  tools: "Financial Tools: Risk Profiler, Goals, Asset Allocation", "learning-centre": "Learning Centre: Financial Glossary, Myths & Facts", videos: "Video Gallery", compare: "Compare Mutual Funds",
  "mutual-funds-sip": "Mutual Funds & SIP", "wealth-management": "Wealth Management", "financial-planning": "Financial Planning", "retirement-planning": "Retirement Planning", "health-insurance": "Health Insurance", "motor-insurance": "Car & Bike Insurance", "sip-investment": "SIP Investment",
};

/** The company, described once on the home page. Other pages point to it with { "@id": company }. */
export const company = `${site.url}/#company`;
export const shareImage = "/images/share.jpg"; // 1200 x 630, for link previews in WhatsApp, Facebook and LinkedIn

/** Link preview. Title and description come from each page. "./" is the address of the page itself. */
export const share = { siteName: "GRINVEST", locale: "en_IN", type: "website", url: "./", images: [{ url: shareImage, width: 1200, height: 630, alt: site.name }] };

/** Structured data of a free calculator or tool. */
export const appData = (name, description, path) => ({
  "@type": "WebApplication", name, description, url: `${site.url}${path}`, applicationCategory: "FinanceApplication", operatingSystem: "Any", browserRequirements: "Needs JavaScript", isAccessibleForFree: true, inLanguage: "en-IN",
  offers: { "@type": "Offer", price: "0", priceCurrency: "INR" }, provider: { "@id": company, "@type": "Organization", name: site.name, url: site.url },
});
