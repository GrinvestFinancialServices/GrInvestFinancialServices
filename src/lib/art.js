// 3D pictures in public/images/art. Every page has its own main picture; small ones sit on the cards.
export const pageArt = {
  "mutual-funds-sip": "funds", "wealth-management": "wealth", "financial-planning": "planning", "retirement-planning": "retirement", "child-future-planning": "child", "life-insurance": "life", "health-insurance": "health", "motor-insurance": "motor",
  "sip-investment": "calendar", "goal-planning": "target", "business-owner-planning": "handshake", "employee-wellness": "family",
  "portfolio-management": "wealth", "corporate-solutions": "corporate",
};
export const cardArt = {
  "mutual-funds-sip": ["layers", "calendar", "target", "document"], "wealth-management": ["search", "pie", "calendar", "family"], "financial-planning": ["coins", "piggy", "shield", "target"], "retirement-planning": ["pie", "coins", "shield", "calendar"],
  "child-future-planning": ["document", "target", "shield", "calendar"], "life-insurance": ["family", "shield", "piggy", "handshake"], "health-insurance": ["family", "search", "layers", "document"], "motor-insurance": ["shield", "layers", "calendar", "handshake"],
  "portfolio-management": ["search", "shield", "layers", "pie"],
  "sip-investment": ["coins", "chart", "calendar", "document"], "goal-planning": ["target", "coins", "pie", "calendar"], "business-owner-planning": ["pie", "shield", "handshake", "retirement"], "employee-wellness": ["book", "piggy", "shield", "calendar"],
};

// Calculator pages. The ones that are not listed use the coins.
export const calcArt = {
  sip: "funds", "step-up-sip": "chart", lumpsum: "coins", stp: "layers", swp: "clock", "investment-delay": "clock", retirement: "retirement", "life-insurance": "family", "education-cost": "child", "marriage-expense": "piggy", "goal-planning": "target", inflation: "chart", cagr: "chart",
  "home-loan": "life", "car-loan": "motor", "education-loan": "book", "loan-prepayment": "pie", "loan-eligibility": "document",
  "sip-lumpsum": "funds", "daily-sip": "calendar", "weekly-sip": "calendar", "monthly-vs-yearly-sip": "calendar", "sip-target": "target", "sip-pause": "clock", "sip-top-up": "chart", "inflation-adjusted-sip": "shield", "sip-vs-lumpsum": "compare",
  "retirement-income": "retirement", "swp-corpus": "piggy", "swp-sustainability": "clock", "swp-vs-fd": "compare", "swp-vs-sip": "compare", "power-of-compounding": "wealth", "wealth-creation": "wealth", "future-value": "chart", "present-value": "clock", "investment-growth-comparison": "compare",
  "mutual-fund-returns": "funds", xirr: "chart", "portfolio-xirr": "pie", "fund-comparison": "compare", "regular-vs-direct": "compare", "equity-vs-debt": "pie", "mutual-fund-tax": "document", "capital-gains-tax": "document", "portfolio-rebalancing": "pie",
  "retirement-planning": "retirement", "home-purchase": "life", "wealth-milestone": "target", "financial-independence": "wealth", "emergency-fund": "shield", "human-life-value": "family", "education-inflation": "child",
};
// Service pages: background, and the side of the text.
const serviceLook = {
  "mutual-funds-sip": { tone: "navy" }, "wealth-management": { tone: "cream", flip: true }, "financial-planning": { tone: "lavender" }, "retirement-planning": { tone: "gold" }, "child-future-planning": { tone: "lavender", flip: true },
  "life-insurance": { tone: "navy", flip: true }, "health-insurance": { tone: "cream" }, "motor-insurance": { tone: "light", flip: true }, "portfolio-management": { tone: "navy" },
};
const otherLooks = [{ tone: "lavender" }, { tone: "cream", flip: true }, { tone: "gold" }, { tone: "light", flip: true }];
/** Added services take one of the other looks, always the same for one address. */
export const lookOf = (slug) => serviceLook[slug] || otherLooks[[...slug].reduce((n, c) => n + c.charCodeAt(0), 0) % otherLooks.length];
