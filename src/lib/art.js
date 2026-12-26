// 3D pictures in public/images/art. Every page has its own main picture; small ones sit on the cards.
export const pageArt = {
  "mutual-funds-sip": "funds", "wealth-management": "wealth", "financial-planning": "planning", "retirement-planning": "retirement", "child-future-planning": "child", "life-insurance": "life", "health-insurance": "health", "motor-insurance": "motor",
  "portfolio-management": "wealth", "corporate-solutions": "corporate",
};
export const cardArt = {
  "mutual-funds-sip": ["layers", "calendar", "target", "document"], "wealth-management": ["search", "pie", "calendar", "family"], "financial-planning": ["coins", "piggy", "shield", "target"], "retirement-planning": ["pie", "coins", "shield", "calendar"],
  "child-future-planning": ["document", "target", "shield", "calendar"], "life-insurance": ["family", "shield", "piggy", "handshake"], "health-insurance": ["family", "search", "layers", "document"], "motor-insurance": ["shield", "layers", "calendar", "handshake"],
  "portfolio-management": ["search", "shield", "layers", "pie"],
};

// Calculator pages. The ones that are not listed use the coins.
export const calcArt = {
  sip: "funds", "step-up-sip": "chart", lumpsum: "coins", stp: "layers", swp: "clock", "investment-delay": "clock", retirement: "retirement", "life-insurance": "family", "education-cost": "child", "marriage-expense": "piggy", "goal-planning": "target", inflation: "chart", cagr: "chart",
  "home-loan": "life", "car-loan": "motor", "education-loan": "book", "loan-prepayment": "pie", "loan-eligibility": "document",
};
// Service pages: background, and the side of the text.
const serviceLook = {
  "mutual-funds-sip": { tone: "navy" }, "wealth-management": { tone: "cream", flip: true }, "financial-planning": { tone: "lavender" }, "retirement-planning": { tone: "gold" }, "child-future-planning": { tone: "lavender", flip: true },
  "life-insurance": { tone: "navy", flip: true }, "health-insurance": { tone: "cream" }, "motor-insurance": { tone: "light", flip: true }, "portfolio-management": { tone: "navy" },
};
const otherLooks = [{ tone: "lavender" }, { tone: "cream", flip: true }, { tone: "gold" }, { tone: "light", flip: true }];
/** Added services take one of the other looks, always the same for one address. */
export const lookOf = (slug) => serviceLook[slug] || otherLooks[[...slug].reduce((n, c) => n + c.charCodeAt(0), 0) % otherLooks.length];
