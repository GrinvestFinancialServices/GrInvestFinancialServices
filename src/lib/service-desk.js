// The Mutual Fund Service Centre: every service with its own fields, checks and checklist.
// Shared by the forms (quick feedback), the server (the real check), the PDF and the admin panel.
import { dayText, isDay } from "./booking.js";
import { checkEnquiry, hasPrivateNumber, manyLines, oneLine } from "./enquiry.js";
import { money } from "./format.js";

const field = (key, label, type, more) => ({ key, label, type, ...more });
const text = (key, label, more) => field(key, label, "text", more), amount = (key, label, more) => field(key, label, "amount", more), pick = (key, label, options, more) => field(key, label, "choice", { options, ...more });
const maybe = { optional: true };
const scheme = (key = "scheme", label = "Scheme name", more) => text(key, label, { hint: "For example: ABC Flexi Cap Fund, Regular, Growth", ...more });
const folio = (more) => field("folio", "Folio number", "folio", { hint: "You find it on your account statement.", ...more });
const often = ["Monthly", "Weekly", "Quarterly"], monthly = { when: ["often", ["Monthly", "Quarterly"]] };
const day = (label = "SIP date", more) => field("day", `${label} (day of the month)`, "day", more);
const nomineeCount = ["1", "2", "3"], relations = ["Spouse", "Son", "Daughter", "Father", "Mother", "Brother", "Sister", "Other"];
const part = ["A fixed amount", "A number of units", "Everything in this scheme"];
const howMuch = (label, amountLabel) => [pick("how", label, part), amount("amount", amountLabel, { when: ["how", [part[0]]] }), field("units", "Number of units", "units", { when: ["how", [part[1]]] })];
/** Financial years, April to March, newest first. */
export function financialYears(now = Date.now()) {
  const d = new Date(now + 5.5 * 3_600_000), start = d.getUTCFullYear() - (d.getUTCMonth() < 3 ? 1 : 0);
  return Array.from({ length: 8 }, (_, i) => `${start - i}-${String(start - i + 1).slice(2)}`);
}
const ID_NOTE = "Identity papers such as PAN and Aadhaar: keep them ready, but give them only on the platform of the AMC, RTA or KYC agency. Please do not send them here.";
const nominee = (n) => { const when = ["count", nomineeCount.slice(n - 1)]; return [text(`name${n}`, `Nominee ${n}: full name`, { when, max: 80 }), pick(`relation${n}`, `Nominee ${n}: relationship`, relations, { when }), field(`share${n}`, `Nominee ${n}: share in %`, "share", { when })]; };

/** `docs` is the checklist. With `upload`, a client with a verified email can attach files. */
export const services = [
  { slug: "new-sip", group: "invest", name: "New SIP", icon: "repeat", blurb: "Start a regular investment in a mutual fund scheme.", guide: "Tell us the scheme, the amount and the date you have in mind. We then help you to register the SIP on the authorised platform.",
    fields: [scheme(), amount("amount", "SIP amount"), pick("often", "How often", often), day("SIP date", monthly), pick("period", "How long", ["Until I stop it", "A fixed number of years"]), field("years", "Number of years", "years", { when: ["period", ["A fixed number of years"]] }), folio(maybe)],
    docs: ["Completed KYC", "A bank account in your own name", "A bank mandate (e-mandate) for the SIP amount", "Folio number, if you already invest with this fund house"] },
  { slug: "lumpsum", group: "invest", name: "One-Time Investment", icon: "coins", blurb: "Invest one amount in a new or an existing folio.", guide: "Tell us the scheme and the amount. You make the payment yourself on the authorised platform, never to GRINVEST.",
    fields: [scheme(), amount("amount", "Amount to invest"), folio(maybe)], docs: ["Completed KYC", "A bank account in your own name", "Folio number, if you already invest with this fund house"] },
  { slug: "sip-change", group: "sip", name: "SIP Modification", icon: "sliders", blurb: "Change the amount or the date of a running SIP.", guide: "Tell us what your SIP looks like today and what it should become. The change usually needs some days before the next instalment.",
    fields: [scheme(), folio(), amount("oldAmount", "Existing SIP amount"), amount("newAmount", "New SIP amount"), pick("newDay", "Change the SIP date too?", ["No, keep the date", "Yes"]), field("day", "New SIP date (day of the month)", "day", { when: ["newDay", ["Yes"]] })],
    docs: ["Latest account statement with folio and scheme", "A bank mandate that covers the new amount"] },
  { slug: "sip-cancel", group: "sip", name: "SIP Cancellation or Pause", icon: "clock", blurb: "Stop a running SIP, or pause it for some months.", guide: "Money that is already invested stays invested when you stop a SIP. Fund houses need some days of notice before the next instalment.",
    fields: [pick("task", "What would you like to do?", ["Cancel the SIP", "Pause the SIP"]), scheme(), folio(), amount("amount", "SIP amount"), day(), field("months", "Pause for how many months", "months", { when: ["task", ["Pause the SIP"]] }), pick("reason", "Main reason", ["Money is needed elsewhere", "Changing to another scheme", "Not satisfied with the scheme", "Other"], maybe)],
    docs: ["Latest account statement with folio and scheme", "SIP registration number, if you have it"] },
  { slug: "mandate", group: "sip", name: "Bank Mandate", icon: "filecheck", blurb: "Set up, change or check the mandate for your SIPs.", guide: "A mandate allows the fund platform to collect your SIP. You approve it yourself with your bank. We never need your PIN, password or OTP.",
    fields: [pick("task", "What do you need?", ["New mandate", "Change the limit", "Cancel a mandate", "Check the status"]), text("bank", "Bank name", { max: 80 }), amount("limit", "Mandate limit", { when: ["task", ["New mandate", "Change the limit"]] })],
    docs: ["A bank account in your own name", "Net banking or debit card, for your own approval with the bank"] },
  { slug: "redemption", group: "withdraw", name: "Redemption", icon: "piggy", blurb: "Withdraw money from a mutual fund scheme.", guide: "Tell us how much you want to withdraw. Exit load and tax may apply. You authorise the redemption yourself, and the money goes only to your registered bank account.",
    fields: [scheme(), folio(), ...howMuch("How much would you like to redeem?", "Redemption amount")], docs: ["Latest account statement with folio and scheme", "Registered mobile number or email for the approval", "Correct bank account in the folio"] },
  { slug: "switch", group: "withdraw", name: "Switch", icon: "layers", blurb: "Move money from one scheme to another of the same fund house.", guide: "A switch counts as a sale and a new purchase, so exit load and tax may apply.",
    fields: [scheme("scheme", "From this scheme"), scheme("target", "To this scheme"), folio(), ...howMuch("How much would you like to switch?", "Amount to switch")], docs: ["Latest account statement with folio and scheme", "Registered mobile number or email for the approval"] },
  { slug: "swp-stp", group: "withdraw", name: "SWP or STP", icon: "growth", blurb: "Regular withdrawals, or regular transfers between schemes.", guide: "SWP pays you a fixed amount regularly. STP moves a fixed amount regularly to another scheme of the same fund house.",
    fields: [pick("task", "Which one do you need?", ["SWP: regular withdrawal", "STP: regular transfer"]), scheme("scheme", "From this scheme"), scheme("target", "To this scheme", { when: ["task", ["STP: regular transfer"]] }), folio(), amount("amount", "Amount each time"), pick("often", "How often", often), day("Date", monthly)],
    docs: ["Latest account statement with folio and scheme", "Correct bank account in the folio"] },
  { slug: "account-statement", group: "papers", name: "Account Statement", icon: "document", blurb: "Get a statement of your folios and transactions.", guide: "The fund house or RTA sends statements only to your registered email address.",
    fields: [pick("which", "Which folios?", ["All my folios", "One folio"]), folio({ when: ["which", ["One folio"]] }), pick("period", "Which period?", ["Latest statement", "Since the first investment", "Choose the dates"]), field("from", "From", "date", { when: ["period", ["Choose the dates"]] }), field("to", "Until", "date", { when: ["period", ["Choose the dates"]] })],
    docs: ["Registered email address", "Folio number, if you need only one folio"], check: (d) => (d.from && d.to && d.from > d.to ? { to: "The end must be after the start." } : {}) },
  { slug: "capital-gains", group: "papers", name: "Capital Gain Statement", icon: "calculator", blurb: "Get the statement for your income tax return.", guide: "The statement comes from the RTA or the fund house. Please check the tax itself with a tax professional.",
    fields: [field("year", "Financial year", "choice", { options: financialYears }), pick("which", "Which folios?", ["All my folios", "One folio"]), folio({ when: ["which", ["One folio"]] }), text("house", "Fund house", { ...maybe, max: 80 })],
    docs: ["Registered email address", "Folio number, if you need only one folio"] },
  { slug: "kyc-update", group: "details", name: "KYC Update", icon: "shieldcheck", blurb: "Check, complete or correct your KYC.", guide: "We check with you what is missing and guide you to the right KYC platform.", upload: true,
    fields: [pick("task", "What do you need?", ["Check my KYC status", "First KYC", "KYC is on hold or rejected", "Change my address", "Correct my name or date of birth", "Change mobile number or email"]), pick("status", "Do you know your present status?", ["I do not know", "Validated", "Registered or verified", "On hold", "Rejected"], maybe), field("details", "What is the problem or the change?", "area", { ...maybe, max: 600 })],
    docs: [ID_NOTE, "A message or letter about your KYC status, if you received one. Please cover any PAN or Aadhaar number."] },
  { slug: "contact-update", group: "details", name: "Mobile, Email or Address Change", icon: "phone", blurb: "Update the contact details in your folios.", guide: "Tell us what has changed. The fund house or RTA confirms the change with you.",
    fields: [pick("task", "What would you like to change?", ["Mobile number", "Email address", "Postal address"]), folio(), field("newMobile", "New mobile number", "mobile", { when: ["task", ["Mobile number"]] }), field("newEmail", "New email address", "email", { when: ["task", ["Email address"]] })],
    docs: ["Folio number", "Access to the new mobile number or email, for the check by the fund house", "For a new address: updated KYC. Please do not send address papers here."] },
  { slug: "nominee-update", group: "details", name: "Nominee Update", icon: "users", blurb: "Add or change the nominees of a folio, or opt out.", guide: "Nominees are entered for each folio. All holders of the folio have to approve the change.",
    fields: [pick("task", "What would you like to do?", ["Add nominees", "Change nominees", "Opt out of nomination"]), folio(), pick("count", "Number of nominees", nomineeCount, { when: ["task", ["Add nominees", "Change nominees"]] }), ...nominee(1), ...nominee(2), ...nominee(3), pick("minor", "Is a nominee under 18?", ["No", "Yes"], { when: ["count", nomineeCount] })],
    docs: ["Full name, relationship and share of every nominee", "For a nominee under 18: name of the guardian", "Approval of all holders of the folio", ID_NOTE],
    check: (d) => { const s = [d.share1, d.share2, d.share3].filter((x) => x !== undefined); return d.count && s.length === Number(d.count) && s.reduce((a, b) => a + b, 0) !== 100 ? { [`share${d.count}`]: "All shares together must be 100%." } : {}; } },
  { slug: "bank-update", group: "details", name: "Bank Details Update", icon: "lock", blurb: "Add, change or remove a bank account in a folio.", guide: "We need only the bank name and the last four digits. You give the full account number and the proof directly to the fund house or RTA.",
    fields: [pick("task", "What would you like to do?", ["Change the bank account", "Add another bank account", "Remove a bank account"]), folio(), text("bank", "Bank name", { max: 80 }), field("last4", "Last four digits of the account", "last4"), pick("kind", "Type of account", ["Savings", "Current", "NRE", "NRO"])],
    docs: ["Cancelled cheque with your printed name, or a recent bank statement: keep it ready for the fund house. Please do not send it here.", "Proof of the old account, if the fund house asks for it", "Folio number"] },
  { slug: "failed-transaction", group: "special", name: "Failed Transaction", icon: "help", blurb: "Money left your bank, but no units arrived, or a request failed.", guide: "Tell us what happened. Do not pay again before the first payment is clear. We never need your PIN, password or OTP.", upload: true,
    fields: [pick("task", "What failed?", ["SIP instalment", "One-time investment", "Redemption", "Switch", "Other"]), scheme(), folio(maybe), amount("amount", "Amount"), field("on", "Date of the transaction", "date"), pick("paid", "Did the money leave your bank account?", ["Yes", "No", "I do not know"]), field("details", "Tell us more", "area", { ...maybe, max: 800 })],
    docs: ["Date, amount and reference number of the transaction", "A screenshot or bank message about it. Please cover account numbers."] },
  { slug: "consolidation", group: "special", name: "Portfolio Consolidation", icon: "layers", blurb: "Bring several folios of the same fund house together.", guide: "Folios can usually be joined when the holders, the nominees and the bank details are the same.",
    fields: [text("house", "Fund house", { max: 80 }), text("folios", "Folio numbers to join, with commas", { max: 200 }), pick("same", "Are the names of all holders the same?", ["Yes", "No", "I do not know"]), field("details", "Tell us more", "area", { ...maybe, max: 800 })],
    docs: ["Latest statement of each folio", "Signatures of all holders on the form of the fund house"] },
  { slug: "transmission", group: "special", name: "Transmission", icon: "handshake", blurb: "Claim the units of an investor who has passed away.", guide: "We are sorry for your loss. We guide you through the papers step by step. The fund house or RTA decides on the claim.",
    fields: [pick("you", "Who are you?", ["Nominee", "Joint holder", "Legal heir"]), text("house", "Fund house, if you know it", { ...maybe, max: 80 }), folio(maybe), pick("kyc", "Is your own KYC complete?", ["Yes", "No", "I do not know"]), field("details", "Tell us more", "area", { ...maybe, max: 800 })],
    docs: ["Death certificate: keep it ready for the fund house. Please do not send it here.", "KYC and bank proof of the person who claims", "Without a nominee: papers that show the legal heirs"] },
  { slug: "minor-to-major", group: "special", name: "Minor to Major", icon: "graduation", blurb: "Update a folio when the child has turned 18.", guide: "After the 18th birthday, transactions stop until the status is changed. SIPs of the guardian end too.",
    fields: [folio(), scheme("scheme", "Scheme name", maybe), pick("kyc", "Is the KYC of the new adult complete?", ["Yes", "No", "I do not know"]), pick("bank", "Is there a bank account in their own name?", ["Yes", "No"]), field("details", "Tell us more", "area", { ...maybe, max: 800 })],
    docs: ["Own KYC of the new adult", "Bank account in their own name", "Signature, confirmed by the bank"] },
  { slug: "unclaimed", group: "special", name: "Unclaimed Investments", icon: "search", blurb: "Look for old or forgotten mutual fund investments.", guide: "We show you how to search with the fund houses and on the MITRA platform of the RTAs. The search itself needs your own details, so you do it yourself.",
    fields: [pick("whose", "Whose investment is it?", ["Mine", "Of a family member"]), text("house", "Fund house, if you know it", { ...maybe, max: 80 }), text("when", "Year of the investment, if you know it", { ...maybe, max: 40 }), folio(maybe), field("details", "Tell us more", "area", { ...maybe, max: 800 })],
    docs: ["Old statements, letters or bank entries", "Old address, mobile number or email of the investor"] },
  { slug: "nri", group: "special", name: "NRI Assistance", icon: "network", blurb: "Invest from abroad, or change your status to or from NRI.", guide: "Not every fund house accepts investors from every country. We check the steps with you. For tax questions, please ask a tax professional.",
    fields: [pick("task", "What do you need?", ["Start investing as an NRI", "Change my status to NRI", "Change my status to resident", "Other question"]), text("country", "Country where you live", { max: 60 }), pick("account", "Which Indian bank account do you have?", ["NRE", "NRO", "Both", "None yet"]), field("details", "Tell us more", "area", { ...maybe, max: 800 })],
    docs: ["KYC with NRI status", "NRE or NRO account in your own name", "FATCA and CRS declaration"] },
  { slug: "tax-documents", group: "papers", name: "Tax and Investment Documents", icon: "filecheck", blurb: "ELSS proof, TDS papers and other documents for your tax return.", guide: "We help you to get the papers. For the tax return itself, please ask a tax professional.",
    fields: [pick("task", "What do you need?", ["ELSS investment proof", "TDS certificate", "IDCW statement", "FATCA declaration", "Other document"]), field("year", "Financial year", "choice", { options: financialYears }), text("house", "Fund house", { ...maybe, max: 80 }), folio(maybe), field("details", "Tell us more", "area", { ...maybe, max: 800 })],
    docs: ["Registered email address", "Financial year and fund house"] },
  { slug: "portfolio-review", group: "help", name: "Portfolio Review", icon: "eye", blurb: "Go through your existing mutual funds with our team.", guide: "We look at your schemes, goals and SIPs together with you. This is a service for information and is not investment advice for a fee.", upload: true,
    fields: [pick("goal", "Main investment goal", ["Long-term wealth", "Retirement", "Children’s education or marriage", "Buying a home", "Regular income", "Other"]), pick("horizon", "When do you need the money?", ["In less than 3 years", "In 3 to 5 years", "In 5 to 10 years", "After more than 10 years"]), amount("value", "Approximate value of your investments", maybe), amount("sip", "Total of your monthly SIPs", maybe), field("details", "What should we look at?", "area", { max: 800 })],
    docs: ["A recent account statement (CAS). Please cover the PAN before you attach it.", "List of your goals with the year and the amount"] },
  { slug: "other-service", group: "help", name: "Other Service", icon: "help", blurb: "Anything else about your mutual fund investments.", guide: "Describe what you need. We tell you the next step and the papers for it.", upload: true,
    fields: [text("subject", "Subject", { max: 100 }), scheme("scheme", "Scheme name", maybe), folio(maybe), field("details", "What do you need?", "area", { max: 1000 })], docs: ["Folio number and scheme name, if it is about one investment", "Letters or messages about it. Please cover PAN, Aadhaar and account numbers."] },
];
export const groups = { invest: "Start investing", sip: "Manage your SIP", withdraw: "Withdraw or move money", papers: "Statements", details: "Your details", special: "Special cases", help: "Review and help" };
export const findDesk = (slug) => services.find((s) => s.slug === slug);
export const MAX_SERVICES = 5;
export const requestMarks = { new: "New", progress: "In progress", waiting: "Waiting for client", done: "Done", cancelled: "Cancelled" };
export const PROOF_NOTE = "The final list of documents depends on the AMC, RTA or authorised platform.";
export const ACTION_NOTE = "This is a request for assistance. No transaction has been made. SIPs, redemptions, switches, mandates and changes to a folio are completed only on the authorised AMC, RTA or platform, with your own approval.";
export const fileLimits = { size: 4_000_000, each: 4, types: { "application/pdf": "PDF", "image/jpeg": "JPG", "image/png": "PNG" } };

export const optionsOf = (f) => (typeof f.options === "function" ? f.options() : f.options);
/** The fields that belong to the present answers. */
export const shownFields = (s, v = {}) => { const seen = new Set(); return s.fields.filter((f) => { const on = !f.when || (seen.has(f.when[0]) && f.when[1].includes(v[f.when[0]])); if (on) seen.add(f.key); return on; }); };

const numbers = { amount: [1, 1_000_000_000, "Please enter an amount in rupees."], units: [0.001, 100_000_000, "Please enter the number of units."], day: [1, 28, "Please enter a day from 1 to 28."], years: [1, 40, "Please enter 1 to 40 years."], months: [1, 12, "Please enter 1 to 12 months."], share: [1, 100, "Please enter 1 to 100."] };
const contactOk = (k, v) => !checkEnquiry({ [k]: v }).errors[k];
/** Returns [value, error] for one field. */
function read(f, raw) {
  const v = f.type === "area" ? manyLines(raw) : oneLine(typeof raw === "number" ? String(raw) : raw);
  if (!v) return [undefined, f.optional ? "" : f.type === "choice" ? "Please choose one." : "Please fill in this field."];
  if (numbers[f.type]) {
    const [lo, hi, message] = numbers[f.type], t = v.replace(/[,\s₹]/g, ""), n = Number(t);
    return /^\d+(\.\d{1,4})?$/.test(t) && n >= lo && n <= hi && (["amount", "units"].includes(f.type) || Number.isInteger(n)) ? [n, ""] : [undefined, message];
  }
  if (f.type === "choice") return optionsOf(f).includes(v) ? [v, ""] : [undefined, "Please choose one."];
  if (f.type === "folio") return /^(?=.*\d)[A-Za-z0-9/ -]{4,20}$/.test(v) && !/^[A-Z]{5}\d{4}[A-Z]$/i.test(v) ? [v, ""] : [undefined, "Please check the folio number. It is not your PAN."];
  if (f.type === "last4") return /^\d{4}$/.test(v) ? [v, ""] : [undefined, "Please enter only the last four digits."];
  if (f.type === "date") return isDay(v) && v >= "1990-01-01" && v <= "2100-01-01" ? [v, ""] : [undefined, "Please choose a date."];
  if (f.type === "mobile" || f.type === "email") return contactOk(f.type, v) ? [f.type === "email" ? v.toLowerCase() : v, ""] : [undefined, f.type === "email" ? "Please check this email address." : "Please enter a valid mobile number."];
  const max = f.max || 160;
  if (v.length < 2 || v.length > max) return [undefined, v.length < 2 ? "Please write a little more." : `Please keep it under ${max} characters.`];
  return hasPrivateNumber(v) ? [undefined, "Please remove PAN, Aadhaar, account, card, OTP or password details."] : [v, ""];
}
/** Checks the answers for one service. Fields that are not shown are dropped. */
export function checkService(slug, input) {
  const s = findDesk(slug), src = input && typeof input === "object" ? input : {}, data = {}, errors = {};
  if (!s) return { data, errors: { service: "This service was not found." } };
  // One pass is enough, because a field depends only on fields above it.
  for (const f of s.fields) {
    if (f.when && !f.when[1].includes(data[f.when[0]])) continue;
    const [value, error] = read(f, src[f.key]);
    if (error) errors[f.key] = error; else if (value !== undefined) data[f.key] = value;
  }
  return { data, errors: Object.keys(errors).length ? errors : s.check?.(data) || {} };
}
/** Checks a whole request. Errors use "contact.name" and "new-sip.amount" as keys. */
export function checkRequest(input) {
  const src = input && typeof input === "object" ? input : {}, errors = {}, who = src.contact && typeof src.contact === "object" ? src.contact : {};
  const { data: person, errors: wrong } = checkEnquiry({ name: who.name, mobile: who.mobile, email: who.email, message: "", kind: "general", service: "Other Enquiries", consent: src.consent });
  for (const [k, v] of Object.entries(wrong)) errors[k === "consent" ? "consent" : `contact.${k}`] = v;
  if (hasPrivateNumber(person.name)) errors["contact.name"] = "Please enter only your name.";
  const list = Array.isArray(src.items) ? src.items.slice(0, MAX_SERVICES + 1) : [], slugs = list.map((x) => x?.service);
  if (!list.length || list.length > MAX_SERVICES || new Set(slugs).size !== slugs.length || !slugs.every(findDesk)) errors.items = `Please choose 1 to ${MAX_SERVICES} different services.`;
  const items = errors.items ? [] : list.map((x) => { const r = checkService(x.service, x.values); for (const [k, v] of Object.entries(r.errors)) errors[`${x.service}.${k}`] = v; return { service: x.service, data: r.data }; });
  return { contact: { name: person.name, mobile: person.mobile, email: person.email }, items, errors };
}
/** An unfinished form. Only known fields are kept, as short texts; private numbers are refused. */
export function checkDraft(input) {
  const src = input && typeof input === "object" ? input : {}, slugs = [...new Set(Array.isArray(src.services) ? src.services : [])].filter(findDesk).slice(0, MAX_SERVICES);
  if (!slugs.length) return { error: "Please choose a service first." };
  const contact = { name: oneLine(src.contact?.name).slice(0, 80), mobile: oneLine(src.contact?.mobile).slice(0, 20) }, values = {};
  let secret = hasPrivateNumber(contact.name);
  for (const slug of slugs) {
    values[slug] = {};
    for (const f of findDesk(slug).fields) {
      const raw = src.values?.[slug]?.[f.key], v = f.type === "area" ? manyLines(raw) : oneLine(raw);
      if (!v) continue;
      if (["text", "area"].includes(f.type) && hasPrivateNumber(v) || f.type === "folio" && /[A-Z]{5}\d{4}[A-Z]/i.test(v)) secret = true;
      values[slug][f.key] = v.slice(0, f.max || 160);
    }
  }
  return secret ? { error: "Please remove PAN, Aadhaar, account, card, OTP or password details first." } : { value: { contact, services: slugs, values } };
}

const shown = { amount: money, day: (v) => `Day ${v} of the month`, share: (v) => `${v}%`, years: (v) => `${v} years`, months: (v) => `${v} months`, date: dayText, last4: (v) => `•••• ${v}` };
/** The answers as [label, text], for the PDF, the emails and the admin panel. */
export const describe = (slug, data) => (findDesk(slug)?.fields || []).filter((f) => data[f.key] !== undefined).map((f) => [f.label, String((shown[f.type] || String)(data[f.key]))]);

/** The acknowledgement as a report for pdf.js. */
export function requestReport({ at, contact, items }) {
  const when = new Date(at).toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Kolkata" });
  return {
    file: `Service Request ${items[0].ref}`, title: "Service Request Acknowledgement", subtitle: "Mutual Fund Service Centre", person: [["Client", contact.name]], main: items.length === 1 ? ["Service Request ID", items[0].ref] : ["Service requests received", String(items.length)],
    facts: [["Submitted on", `${when} (Indian time)`], ["Mobile number", contact.mobile], ["Email", contact.email || "Not given"], ["Status", "Received"]],
    sections: items.map((x) => ({ title: findDesk(x.service).name, tag: x.ref, table: { rows: [["Service Request ID", x.ref], ...describe(x.service, x.data)] } })),
    notes: ["The GRINVEST team will contact you about the next step. Please keep the Service Request ID for questions.", PROOF_NOTE, "GRINVEST never asks for passwords, PINs or OTPs."],
    legal: `${ACTION_NOTE} Mutual fund investments are subject to market risks. Please read all scheme-related documents carefully.`,
  };
}

// Feedback after a request is done
export const feedbackQuestions = [
  ["experience", "How was your service experience?", ["Excellent", "Good", "Average", "Poor"]], ["helpful", "Was the information provided helpful?", ["Yes", "Partly", "No"]],
  ["resolved", "Was your query resolved?", ["Yes", "Partly", "No"]], ["recommend", "Would you recommend GRINVEST’s service?", ["Yes", "Maybe", "No"]],
];
export function checkFeedback(input) {
  const src = input && typeof input === "object" ? input : {}, data = {}, errors = {};
  for (const [k, , options] of feedbackQuestions) if (options.includes(src[k])) data[k] = src[k]; else errors[k] = "Please choose one answer.";
  const comment = manyLines(src.comment);
  if (comment.length > 600) errors.comment = "Please keep it under 600 characters."; else if (hasPrivateNumber(comment)) errors.comment = "Please remove PAN, Aadhaar, card, OTP or password details."; else if (comment) data.comment = comment;
  return { data, errors };
}
