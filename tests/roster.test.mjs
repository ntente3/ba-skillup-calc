/**
 * Roster completeness. A student added by hand or by add_students.py has to land in every
 * file the app joins on sid — a miss shows up as a student with no filters or no costs.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const load = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const students = load("../data/game/students.json");
const schools = load("../data/game/schools.json");
const tags = load("../data/game/tags.json");
const reg = load("../data/student_ids.json");
const costed = new Set(load("../data/game/skill_costs.json").map((r) => r.sid));

const missing = (pred) => students.filter((s) => !pred(s)).map((s) => s.name);

test("every student is registered under its own sid", () => {
  assert.deepEqual(missing((s) => reg.byName[s.name] === s.sid), []);
  assert.ok(reg.next > Math.max(...students.map((s) => s.sid)));
});

test("every student has tags and an official id", () => {
  assert.deepEqual(missing((s) => tags.tags[s.sid]), []);
  assert.deepEqual(missing((s) => reg.officialId[s.sid]), []);
  for (const [field, labels] of Object.entries(tags.labels))
    assert.deepEqual(missing((s) => labels[tags.tags[s.sid][field]]), [], field);
});

test("every student has a listed school and, outside collabs, cost rows", () => {
  assert.deepEqual(missing((s) => schools.includes(s.school)), []);
  assert.deepEqual(missing((s) => s.school === "콜라보" || costed.has(s.sid)), []);
});
