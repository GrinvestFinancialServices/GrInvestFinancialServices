import test from "node:test";
import assert from "node:assert/strict";
import { linkPages, namedPages } from "../src/lib/chat-links.js";

test("a bold name becomes a link when the same answer links that page", () => {
  assert.equal(linkPages("Use our **Retirement calculator**. Start here: [Retirement calculator](/calculators/retirement)"), "Use our **[Retirement calculator](/calculators/retirement)**. Start here: [Retirement calculator](/calculators/retirement)");
  assert.equal(linkPages("**SIP calculator:** [SIP calculator](/calculators/sip)."), "**[SIP calculator:](/calculators/sip)** [SIP calculator](/calculators/sip).");
  assert.equal(linkPages("**Risk** matters. [Tools](/tools)"), "**Risk** matters. [Tools](/tools)");
});
test("plain addresses of this website become links", () => {
  assert.equal(linkPages("Open /tools/risk-profiler."), "Open [/tools/risk-profiler](/tools/risk-profiler).");
  assert.equal(linkPages("See https://www.grinvest.co.in/book, please"), "See [https://www.grinvest.co.in/book](/book), please");
});
test("links to this website stay on the page, also without the first slash", () => {
  assert.equal(linkPages("[SIP](https://www.grinvest.co.in/calculators/sip)"), "[SIP](/calculators/sip)");
  assert.equal(linkPages("[SIP](calculators/sip)"), "[SIP](/calculators/sip)");
});
test("everything else stays as it is", () => {
  for (const t of ["₹5,000 /month and/or more", "**[SIP](/calculators/sip)** and **bold**", "[**SIP**](/calculators/sip)", "[SEBI](https://scores.sebi.gov.in)", "https://evil.example/tools/x", "[x](javascript:alert)", "[x](https://grinvest.co.in.evil.example/book)", "[unfinished](/calc", ""]) assert.equal(linkPages(t), t);
});
test("names of tools, calculators and forms become links, in bold or not", () => {
  const all = [["Financial Risk Profiler", "/tools/risk-profiler"], ["SIP calculator", "/calculators/sip"], ["Goal-Based SIP calculator", "/calculators/goal-sip"], ["SIP कैलकुलेटर", "/calculators/sip"], ["Nominee Update form", "/service-centre/nominee"], ["Service Centre", "/service-centre"]];
  const show = (t) => linkPages(t, namedPages(t, all));
  assert.equal(show("* **Financial Risk Profiler** – your risk."), "* **[Financial Risk Profiler](/tools/risk-profiler)** – your risk.");
  assert.equal(show("Use the SIP calculator, then the goal‑based SIP calculator."), "Use the [SIP calculator](/calculators/sip), then the [goal‑based SIP calculator](/calculators/goal-sip).");
  assert.equal(show("**SIP** calculator"), "**[SIP calculator](/calculators/sip)**");
  assert.equal(show("**SIP कैलकुलेटर** खोलें"), "**[SIP कैलकुलेटर](/calculators/sip)** खोलें");
  assert.equal(show("**Use the Nominee Update form**"), "**Use the [Nominee Update form](/service-centre/nominee)**");
  for (const t of ["[SIP calculator](/calculators/sip)", "**SIP** grows", "SIP calculators", "**[Service Centre](/service-centre)**", "[x](/service-centre)"]) assert.equal(show(t), t);
  assert.equal(show("Open /service-centre"), "Open [/service-centre](/service-centre)");
});
