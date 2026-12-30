import test from "node:test";
import assert from "node:assert/strict";
import { careerExperience, careerRoles, checkEnquiry, corporateServices, employeeRanges } from "../src/lib/enquiry.js";

const person = { name: "Asha Verma", mobile: "+91 98765 43210", email: "asha@example.com", consent: true };
const team = { ...person, kind: "career", city: "Delhi", experience: careerExperience[0], service: "Wealth Manager" };

test("join our team: a complete registration is accepted and named clearly", () => {
  for (const role of Object.values(careerRoles)) {
    const { data, errors } = checkEnquiry({ ...team, service: role });
    assert.deepEqual(errors, {});
    assert.deepEqual([data.kind, data.service, data.city, data.experience, data.mobile], ["career", `Join Our Team: ${role}`, "Delhi", "Fresher", "+919876543210"]);
  }
});
test("join our team: every field is checked", () => {
  assert.deepEqual(Object.keys(checkEnquiry({ kind: "career" }).errors).sort(), ["city", "consent", "email", "experience", "mobile", "name", "service"]);
  assert.ok(checkEnquiry({ ...team, service: "Mutual Funds & SIP" }).errors.service);
  assert.ok(checkEnquiry({ ...team, service: "Join Our Team: Wealth Manager" }).errors.service);
  assert.ok(checkEnquiry({ ...team, city: "x".repeat(61) }).errors.city);
  assert.ok(checkEnquiry({ ...team, message: "my pan is ABCDE1234F" }).errors.message);
});
test("companies and people who want to join stay separate", () => {
  const firm = { ...person, kind: "corporate", company: "ABC Pvt Ltd", employees: employeeRanges[1] };
  for (const s of corporateServices) assert.deepEqual(checkEnquiry({ ...firm, service: s }).errors, {});
  assert.ok(checkEnquiry({ ...firm, service: "Wealth Manager" }).errors.service);
  assert.ok(checkEnquiry({ ...team, service: "Group Health Insurance" }).errors.service);
  assert.equal(checkEnquiry({ ...firm, service: corporateServices[0], city: "Delhi" }).data.city, undefined);
});
test("the general form does not accept a role or an unknown kind", () => {
  assert.deepEqual(checkEnquiry({ ...person, service: "Health Insurance" }).errors, {});
  assert.equal(checkEnquiry({ ...person, kind: "admin", service: "Health Insurance" }).data.kind, "general");
  assert.ok(checkEnquiry({ ...person, service: "Wealth Manager" }).errors.service);
});
