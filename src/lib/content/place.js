// GRINVEST has no office at present, so the website does not name a place. These are the first texts with the place, and what
// is shown instead where they are still saved in the database. A new text that names a place is not changed.
const texts = {
  "GRINVEST Financial Services LLP | Wealth Management in East Delhi": "GRINVEST Financial Services LLP | Wealth Management & Insurance",
  "Mutual funds, SIP, insurance, retirement and corporate financial planning for individuals, families and organizations in East Delhi and Delhi NCR.": "Mutual funds, SIP, insurance, retirement and corporate financial planning for individuals, families and organizations.",
  "Based in {location}, Gaurav helps individuals, families and businesses with investments, insurance and long-term planning. First understand the person, then the goal, and only then the product.": "Gaurav helps individuals, families and businesses with investments, insurance and long-term planning. First understand the person, then the goal, and only then the product.",
  "Meet GRINVEST Financial Services LLP and Wealth Manager Gaurav Thakur in East Delhi: client-first, goal-based and transparent financial guidance.": "Meet GRINVEST Financial Services LLP and Wealth Manager Gaurav Thakur: client-first, goal-based and transparent financial guidance.",
  "Gaurav Thakur is the Wealth Manager at GRINVEST Financial Services LLP, based in {location}. He works with salaried families, professionals and business owners on investments, insurance and long-term planning.": "Gaurav Thakur is the Wealth Manager at GRINVEST Financial Services LLP. He works with salaried families, professionals and business owners on investments, insurance and long-term planning.",
  "Contact GRINVEST in East Delhi": "Contact GRINVEST",
  "Contact GRINVEST Financial Services LLP for mutual funds, insurance and financial planning in East Delhi and Delhi NCR.": "Contact GRINVEST Financial Services LLP for mutual funds, insurance and financial planning.",
  "Financial Services in East Delhi & Delhi NCR": "Financial Services",
  "Mutual Funds & SIP in East Delhi": "Mutual Funds & SIP",
  "Learn how mutual funds and SIPs work and start a SIP with guidance from GRINVEST Financial Services in East Delhi and Delhi NCR.": "Learn how mutual funds and SIPs work and start a SIP with guidance from GRINVEST Financial Services.",
  "Wealth Management in East Delhi & Delhi NCR": "Wealth Management",
  "Bring your investments, insurance and goals together with wealth management support from GRINVEST Financial Services, East Delhi.": "Bring your investments, insurance and goals together with wealth management support from GRINVEST Financial Services.",
  "Financial Planning in East Delhi": "Financial Planning",
  "Goal-based financial planning support for families and professionals in East Delhi and Delhi NCR from GRINVEST Financial Services.": "Goal-based financial planning support for families and professionals from GRINVEST Financial Services.",
  "Retirement Planning in East Delhi": "Retirement Planning",
  "Estimate your retirement corpus and plan a steady income after work with GRINVEST Financial Services, East Delhi and Delhi NCR.": "Estimate your retirement corpus and plan a steady income after work with GRINVEST Financial Services.",
  "Child Education & Future Planning in East Delhi": "Child Education & Future Planning",
  "Life Insurance & Term Plans in East Delhi": "Life Insurance & Term Plans",
  "Understand term insurance, life cover and claims with help from GRINVEST Financial Services in East Delhi and Delhi NCR.": "Understand term insurance, life cover and claims with help from GRINVEST Financial Services.",
  "Health Insurance in East Delhi": "Health Insurance",
  "Car & Bike Insurance in East Delhi": "Car & Bike Insurance",
  "Get help with car and two-wheeler insurance, renewals, add-ons and claims from GRINVEST Financial Services, East Delhi.": "Get help with car and two-wheeler insurance, renewals, add-ons and claims from GRINVEST Financial Services.",
  "Employee financial wellness, group health and term insurance, retirement education and business-owner planning for companies in Delhi NCR.": "Employee financial wellness, group health and term insurance, retirement education and business-owner planning for companies.",
  "Where is GRINVEST located?": "How can I reach GRINVEST?",
  "We are based in East Delhi and serve clients across Delhi NCR. You can also contact us online.": "We work online and by phone. Fill in the contact form, and our team will get in touch with you. You can also call or send a WhatsApp message."
};
const [line, now] = [" It is based in East Delhi and serves Delhi NCR."," It works online and by phone, and has no office to visit at present."];

/** The same value (a text, a list or an object) with the present texts. */
export function withoutPlace(v) {
  if (typeof v === "string") return Object.hasOwn(texts, v) ? texts[v] : v.replace(line, now);
  if (Array.isArray(v)) return v.map(withoutPlace);
  return v && Object.getPrototypeOf(v) === Object.prototype ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, withoutPlace(x)])) : v;
}
