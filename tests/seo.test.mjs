import test from "node:test";
import assert from "node:assert/strict";
import { siteAddress } from "../src/lib/site.js";

test("the site address never points to an example website", () => {
  const own = "https://www.grinvest.co.in";
  for (const v of [undefined, "", " ", "https://example.com", "https://www.example.com/", "example.com", "javascript:alert(1)"]) assert.equal(siteAddress(v), own, String(v));
  assert.equal(siteAddress("https://www.grinvest.co.in/"), own);
  assert.equal(siteAddress("http://localhost:3210"), "http://localhost:3210");
  assert.equal(siteAddress(" https://preview.vercel.app/ "), "https://preview.vercel.app");
});
