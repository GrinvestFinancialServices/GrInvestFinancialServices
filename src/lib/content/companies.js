// The original companies in the three logo strips of the home page: [logo in public/images/logos, name, "dark" for a logo that is made for a dark background].
// They are changed under Admin > Website Pages > Home. This list is what "Use Original" brings back.
// The order is also the place in the joined picture, so run scripts/logos.mjs after every change here.
// Fund houses are named as in AMFI's list, insurers as on their own websites (both checked in January 2027).
// Reliance General and Reliance Nippon Life are now IndusInd, ICICI Prudential Life is now ICICI Life, and Zerodha Fund House is now Zerodha CASE.
export const logoGrid = { cols: 8, cell: [300, 116] };
export const companies = {
  funds: [
    ["mf-sbi", "SBI Mutual Fund"], ["mf-hdfc", "HDFC Mutual Fund"], ["mf-icici", "ICICI Prudential Mutual Fund"], ["mf-nippon", "Nippon India Mutual Fund"], ["mf-kotak", "Kotak Mahindra Mutual Fund"], ["mf-axis", "Axis Mutual Fund"],
    ["mf-absl", "Aditya Birla Sun Life Mutual Fund"], ["mf-uti", "UTI Mutual Fund"], ["mf-dsp", "DSP Mutual Fund"], ["mf-tata", "Tata Mutual Fund"], ["mf-mirae", "Mirae Asset Mutual Fund"], ["mf-ppfas", "PPFAS Mutual Fund"],
    ["mf-quant", "quant Mutual Fund"], ["mf-motilal", "Motilal Oswal Mutual Fund"], ["mf-bandhan", "Bandhan Mutual Fund"], ["mf-canara", "Canara Robeco Mutual Fund"], ["mf-edelweiss", "Edelweiss Mutual Fund"], ["mf-franklin", "Franklin Templeton Mutual Fund"],
    ["mf-hsbc", "HSBC Mutual Fund"], ["mf-invesco", "Invesco Mutual Fund"], ["mf-lic", "LIC Mutual Fund"], ["mf-bajaj", "Bajaj Finserv Mutual Fund"], ["mf-mahindra", "Mahindra Manulife Mutual Fund"], ["mf-pgim", "PGIM India Mutual Fund"],
    ["mf-union", "Union Mutual Fund"], ["mf-whiteoak", "WhiteOak Capital Mutual Fund"], ["mf-baroda", "Baroda BNP Paribas Mutual Fund"], ["mf-boi", "Bank of India Mutual Fund"], ["mf-iti", "ITI Mutual Fund"], ["mf-jm", "JM Financial Mutual Fund"],
    ["mf-sundaram", "Sundaram Mutual Fund"], ["mf-navi", "Navi Mutual Fund"], ["mf-groww", "Groww Mutual Fund"], ["mf-360one", "360 ONE Mutual Fund"], ["mf-helios", "Helios Mutual Fund"], ["mf-samco", "Samco Mutual Fund"],
    ["mf-quantum", "Quantum Mutual Fund"], ["mf-shriram", "Shriram Mutual Fund"], ["mf-taurus", "Taurus Mutual Fund"], ["mf-trust", "Trust Mutual Fund"], ["mf-nj", "NJ Mutual Fund"], ["mf-angel", "Angel One Mutual Fund"],
    ["mf-oldbridge", "Old Bridge Mutual Fund"], ["mf-jio", "Jio BlackRock Mutual Fund"], ["mf-zerodha", "Zerodha CASE Mutual Fund"], ["mf-abakkus", "Abakkus Mutual Fund", "dark"], ["mf-capitalmind", "Capitalmind Mutual Fund"], ["mf-wealth", "The Wealth Company Mutual Fund"],
  ],
  life: [
    ["li-lic", "LIC – Life Insurance Corporation of India"], ["li-sbi", "SBI Life Insurance"], ["li-hdfc", "HDFC Life Insurance"], ["li-icici", "ICICI Life Insurance", "dark"], ["li-tata", "Tata AIA Life Insurance"],
    ["li-pnb", "PNB MetLife"], ["li-axis", "Axis Max Life Insurance"], ["li-bajaj", "Bajaj Life Insurance"], ["li-kotak", "Kotak Life Insurance", "dark"], ["li-absl", "Aditya Birla Sun Life Insurance"],
    ["li-indusind", "IndusInd Nippon Life Insurance"], ["li-canara", "Canara HSBC Life Insurance"], ["li-indiafirst", "IndiaFirst Life Insurance"], ["li-shriram", "Shriram Life Insurance"], ["li-sud", "Star Union Dai-ichi Life Insurance"],
  ],
  health: [
    ["hi-star", "Star Health Insurance"], ["hi-niva", "Niva Bupa Health Insurance"], ["hi-care", "Care Health Insurance"], ["hi-abhi", "Aditya Birla Health Insurance"], ["hi-ergo", "HDFC ERGO General Insurance"], ["hi-lombard", "ICICI Lombard General Insurance"],
    ["hi-tata", "Tata AIG General Insurance"], ["hi-bajaj", "Bajaj General Insurance"], ["hi-indusind", "IndusInd General Insurance"], ["hi-manipal", "ManipalCigna Health Insurance"], ["hi-sbi", "SBI General Insurance"], ["hi-digit", "Go Digit General Insurance"],
    ["hi-newindia", "New India Assurance"], ["hi-national", "National Insurance"], ["hi-united", "United India Insurance"], ["hi-oriental", "Oriental Insurance"],
  ],
};

export const logoFolder = "/images/logos/", backgrounds = ["White", "Navy"];
/** The original companies as rows for the admin panel: [logo, name, background, shown]. */
export const companyRows = (key) => companies[key].map(([id, name, dark]) => [`${logoFolder}${id}.webp`, name, backgrounds[dark ? 1 : 0], true]);

const places = new Map(Object.entries(companies).flatMap(([key, list]) => list.map(([id], i) => [`${logoFolder}${id}.webp`, { key, i, rows: Math.ceil(list.length / logoGrid.cols) }])));
/** The shown companies of a strip, each with the style of its logo. Original logos come from a joined picture, uploaded ones are loaded one by one. */
export function stripLogos(rows) {
  const { cols } = logoGrid;
  return rows.filter((r) => r.on && r.logo).map(({ logo, name, back }) => {
    const p = places.get(logo);
    return { name, dark: back === backgrounds[1], src: p ? `${logoFolder}joined/${p.key}.webp` : logo, size: p ? `${cols * 100}% ${p.rows * 100}%` : "contain", at: p ? `${((p.i % cols) / (cols - 1)) * 100}% ${p.rows > 1 ? (Math.floor(p.i / cols) / (p.rows - 1)) * 100 : 0}%` : "center" };
  });
}
