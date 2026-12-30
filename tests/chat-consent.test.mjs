import test from "node:test";
import assert from "node:assert/strict";
import { visitorAgreed } from "../src/lib/chat-consent.js";

const ask = { role: "assistant", text: "Name: Test User, mobile 98765 43210, service: Health Insurance. May our team contact you about this?" };
const say = (text) => [ask, { role: "user", text: `${text}\n\n(Open page: /. Chat language: English. Write the reply in English.)` }];

test("an enquiry needs a clear yes after the details were repeated", () => {
  for (const t of ["Yes, please send it.", "haan bhej do", "ok", "हाँ, भेज दीजिए", "ji"]) assert.equal(visitorAgreed(say(t), "9876543210"), true, t);
  for (const t of ["No", "don’t send it", "nahi abhi mat bhejo", "नहीं", "What is a SIP?", "yes, but wait", "Ishaan"]) assert.equal(visitorAgreed(say(t), "9876543210"), false, t);
});

test("a yes without the question, or for another number, does not count", () => {
  assert.equal(visitorAgreed([{ role: "user", text: "Yes, call me on 9876543210" }], "9876543210"), false);
  assert.equal(visitorAgreed([{ role: "assistant", text: "Would you like to see the SIP calculator?" }, { role: "user", text: "yes" }], "9876543210"), false);
  assert.equal(visitorAgreed([{ role: "assistant", text: "May I confirm that you would like us to contact you about health insurance?" }, { role: "user", text: "haan bhej do" }], "9876543210"), true);
  assert.equal(visitorAgreed([{ role: "assistant", text: "Hello! How can I help?" }, { role: "user", text: "yes 9876543210" }], "9876543210"), false);
  assert.equal(visitorAgreed(undefined, "9876543210"), false);
});
