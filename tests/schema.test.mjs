import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { privateTables } from "../src/lib/server/driver.js";
import { schema, tables } from "../src/lib/server/schema.js";

test("every table is on a list, so that row level security is switched on for it", () => {
  const made = schema.map((s) => s.match(/CREATE TABLE IF NOT EXISTS (\w+)/)?.[1]).filter(Boolean);
  assert.ok(made.length > 20);
  assert.deepEqual(made.filter((t) => ![...tables, ...privateTables].includes(t)), []);
});

test("no column is named with a bare date word: SQLite accepts COUNT(*) day, Postgres needs AS", () => {
  const files = readdirSync("src", { recursive: true }).map(String).filter((f) => /\.jsx?$/.test(f));
  assert.ok(files.length > 100);
  assert.deepEqual(files.filter((f) => /\b(?:SELECT|FROM)\b.*\)\s+(?:year|month|day|hour|minute|second)\b\s*(?:,|FROM\b)/.test(readFileSync(`src/${f}`, "utf8"))), []);
});
