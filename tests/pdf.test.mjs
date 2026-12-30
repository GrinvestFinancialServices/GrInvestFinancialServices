import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { calculate, calculators } from "../src/lib/calculators.js";
import { buildReport, fileName, printable } from "../src/lib/pdf.js";
import { calculatorReport, calculatorText } from "../src/lib/reports.js";

const b64 = (f) => readFileSync(new URL(`../public/${f}`, import.meta.url)).toString("base64");
const files = { regular: b64("fonts/report-Regular.ttf"), bold: b64("fonts/report-Bold.ttf"), logo: `data:image/png;base64,${b64("images/logo-report.png")}` };
const contact = { name: "GRINVEST Financial Services LLP", website: "www.grinvest.co.in", email: "info@grinvest.co.in", phone: "9711499067", whatsappHref: "https://wa.me/919711499067", arn: "ARN-159547" };

test("every calculator makes a PDF", async () => {
  for (const c of calculators) {
    const out = calculate(c), report = calculatorReport(c, out, "Asha Verma");
    assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify(report) + calculatorText(c, out)), c.slug);
    const doc = await buildReport(report, contact, files), bytes = Buffer.from(doc.output("arraybuffer"));
    assert.equal(bytes.subarray(0, 5).toString(), "%PDF-", c.slug);
    assert.ok(doc.getNumberOfPages() >= 1 && doc.getNumberOfPages() < 12, `${c.slug}: ${doc.getNumberOfPages()} pages`);
    const s = doc.internal.pageSize; assert.deepEqual([Math.round(s.getWidth()), Math.round(s.getHeight())], [210, 297]);
  }
});
test("letters that the font does not have are left out", () => { assert.equal(printable("Asha 😀 ₹5\u0007"), "Asha ₹5"); assert.equal(fileName({ title: "SIP / Report: ✓" }), "GRINVEST-SIP-Report.pdf"); });
