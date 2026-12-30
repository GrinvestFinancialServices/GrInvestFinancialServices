import "server-only";
import { getContent, getServices, getSettings } from "./settings";

// The company profile and the corporate brochure. Both take their text from the website, so a change in the admin panel is also in the PDF.
const TOPICS = "Topics";
export async function companyProfile() {
  const [a, services, s, work] = await Promise.all([getContent("about"), getServices(), getSettings(), getContent("home")]);
  return {
    file: "Company Profile", title: "Company Profile", subtitle: "GRINVEST Financial Services LLP | Wealth Management, Mutual Funds, Insurance and Corporate Solutions",
    sections: [
      { title: "About GRINVEST", text: [a.hero.text, work.about.text].join("\n\n") }, { title: a.profile.name, text: [a.profile.roles, a.profile.tagline, ...a.profile.text].join("\n\n") },
      { title: "Credentials", table: { rows: a.credentials.items.map((x) => [x.label, x.value]) } }, { title: "At a glance", table: { rows: [["Happy clients", `${s.clients}+`], [work.stats.field, `${s.experience}+ years`]] } },
      { title: "Our services", list: services.map((x) => `${x.title}: ${x.short}.`) }, { title: "Our financial planning approach", list: work.process.steps.map((x) => x.title.replace(/\s*\n\s*/g, " ")) },
      ...(a.philosophy.on ? [{ title: "What we work by", list: a.philosophy.items.map((x) => `${x.title}: ${x.text}`) }] : []), ...(a.aims.on ? a.aims.items.map((x) => ({ title: x.title, text: x.text.join("\n\n") })) : []),
    ],
  };
}
export async function corporateBrochure() {
  const c = await getContent("corporate-solutions");
  return {
    file: "Corporate Brochure", title: "Corporate Financial Solutions", subtitle: c.hero.text,
    sections: [
      { title: "What we offer companies", text: c.solutions.text, list: c.solutions.items.map((x) => `${x.title}: ${x.text}`) }, { title: "Our programs", table: { head: ["Program", TOPICS], left: 2, rows: c.ways.items.map((x) => [x.title, x.points.join(", ")]) } },
      ...(c.faqs.on ? [{ title: "Questions companies ask", list: c.faqs.items.map((x) => `${x.q} ${x.a}`) }] : []), { title: "Next step", text: "Request a presentation or book a corporate meeting on our website under Corporate Solutions and Book a Free Consultation, or contact us directly." },
    ],
  };
}
