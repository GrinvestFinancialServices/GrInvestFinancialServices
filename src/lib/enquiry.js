// Enquiry form rules, shared by the forms (quick feedback), the server (the real check) and the AI assistant.
export const enquiryServices = [
  "Mutual Funds & SIP", "Wealth Management", "Financial Planning", "Portfolio Management", "Retirement Planning", "Child Future Planning",
  "Life Insurance", "Health Insurance", "Motor Insurance", "Corporate Financial Solutions", "Other Enquiries",
];
export const corporateServices = ["Corporate Financial Wellness", "Group Health Insurance", "Group Term Life Insurance", "Employee Insurance Solutions", "Mutual Fund & Investment Awareness", "Employee Investment & Retirement Planning", "Business Owner Financial Planning", "Corporate Risk Protection", "Corporate Presentation", "Other Enquiries"];
/** The choices in a form, without hidden services and with the added ones. `offer` comes from getOffer(). The last `tail` choices stay at the end. */
export function choices(base, { added = [], hidden = [] } = {}, tail = 2) {
  const list = base.filter((x) => !hidden.includes(x));
  list.splice(list.length - tail, 0, ...added.filter((x) => !list.includes(x)));
  return list;
}
/** For people who want to work with GRINVEST. The key is used in links: /join-our-team?role=wealth-manager */
export const careerRoles = { "insurance-advisor": "Insurance Advisor", "financial-consultant": "Financial Consultant", "wealth-manager": "Wealth Manager", "mutual-fund-distributor": "Mutual Fund Distributor" };
export const careerExperience = ["Fresher", "Less than 2 years", "2–5 years", "More than 5 years"];
export const employeeRanges = ["1–10", "11–50", "51–200", "201–500", "501–1000", "More than 1000"];

export const limits = { name: 80, company: 120, city: 60, mobile: 20, email: 120, message: 1000 };

export const oneLine = (v) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ").trim() : "");
export const manyLines = (v) => (typeof v === "string" ? v.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, " ").trim() : "");

// People sometimes type these although we ask them not to. We refuse them instead of storing them.
const secrets = [/\b[A-Z]{5}\d{4}[A-Z]\b/i, /\b[2-9]\d{3}[\s-]?\d{4}[\s-]?\d{4}\b/, /\b(?:\d[ -]?){15,16}\b/, /\b(otp|pin|password|cvv)\b\s*(is|:|=|-)?\s*\d{3,8}\b/i];
export const hasPrivateNumber = (text) => secrets.some((re) => re.test(text));

/** Returns { data, errors }. The data is safe to use only when errors is empty. */
export function checkEnquiry(input, offer) {
  const src = input && typeof input === "object" ? input : {};
  const corporate = src.kind === "corporate", career = src.kind === "career", role = oneLine(src.service);
  const data = {
    kind: corporate ? "corporate" : career ? "career" : "general",
    name: oneLine(src.name),
    mobile: oneLine(src.mobile).replace(/[\s()-]/g, ""),
    email: oneLine(src.email).toLowerCase(),
    service: career ? `Join Our Team: ${role}` : role,
    message: manyLines(src.message),
    ...(corporate && { company: oneLine(src.company), employees: oneLine(src.employees) }),
    ...(career && { city: oneLine(src.city), experience: oneLine(src.experience) }),
  };
  const errors = {};
  if (corporate && (data.company.length < 2 || data.company.length > limits.company)) errors.company = "Please enter the company name.";
  if (data.name.length < 2 || data.name.length > limits.name) errors.name = corporate ? "Please enter the contact person’s name." : "Please enter your name.";
  if (!/^(?:(?:\+?91|0)?[6-9]\d{9}|\+(?!91)[1-9]\d{7,14})$/.test(data.mobile)) errors.mobile = "Please enter a valid mobile number.";
  if ((corporate || career) && !data.email) errors.email = "Please enter an email address.";
  else if (data.email && (data.email.length > limits.email || !/^[^\s@<>",;:]+@[^\s@<>",;:]+\.[a-z]{2,}$/.test(data.email))) errors.email = "Please check this email address.";
  if (corporate && !employeeRanges.includes(data.employees)) errors.employees = "Please choose the number of employees.";
  if (career && (data.city.length < 2 || data.city.length > limits.city)) errors.city = "Please enter your city.";
  if (career && !careerExperience.includes(data.experience)) errors.experience = "Please choose your experience.";
  if (!(corporate ? corporateServices : career ? Object.values(careerRoles) : choices(enquiryServices, offer)).includes(role)) errors.service = career ? "Please choose a role." : "Please choose a service.";
  if (data.message.length > limits.message) errors.message = `Please keep it under ${limits.message} characters.`;
  else if (hasPrivateNumber(data.message)) errors.message = "Please remove PAN, Aadhaar, card, OTP or password details from the message.";
  if (src.consent !== true) errors.consent = "Please tick this box so we can contact you.";
  return { data, errors };
}

/** What the owner has done with an enquiry: saved value and label. */
export const enquiryMarks = { new: "New", contacted: "Contacted", done: "Done" };
