// Run with node artifacts/roleplayx/scripts/check-content.mjs from the repository root.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = path => readFileSync(new URL("../src/" + path, import.meta.url), "utf8");
const json = path => JSON.parse(read(path));
const cases = json("messages/cases.json");
const stories = json("components/solution-stories.json").cases;
const replays = json("messages/replays.json");
const decisions = json("messages/decisions.json");
const languages = ["en", "ko", "zh", "ja"];
const paths = new Set();
for (const source of ["practice", "guides"]) {
  const lines = read("messages/" + source + ".ts").split(String.fromCharCode(96))[1].trim().split(/\r?\n/);
  assert.equal(lines.length % 4, 0);
  for (let i = 0; i < lines.length; i += 4) {
    assert(!paths.has(lines[i]), "Duplicate page " + lines[i]);
    paths.add(lines[i]);
  }
}
function checkFields(key, data, n) {
  for (const lang of languages) {
    const row = data?.[lang];
    assert(Array.isArray(row) && row.length === n && row.every(x => typeof x === "string" && x.trim()), key + "/" + lang);
  }
}
assert.equal(new Set(cases.map(c => c.route)).size, cases.length);
assert.deepEqual(Object.keys(replays).sort(), cases.map(c => c.key).sort());
for (const c of cases) {
  assert(paths.has(c.route), c.route);
  checkFields(c.key, c.locales, 3);
  checkFields(c.key, stories[c.key], 3);
  checkFields(c.key, replays[c.key], 3);
}
for (const [route, data] of Object.entries(decisions)) {
  assert(paths.has(route), route);
  checkFields(route, data, 2);
}
for (const lang of languages) {
  assert.equal(new Set(Object.values(replays).map(x => x[lang][1])).size, cases.length, "Repeated answer in " + lang);
}
console.log({ pagesIncludingHome: paths.size + 1, scenarios: cases.length, decisions: Object.keys(decisions).length, languages });
