import assert from "node:assert/strict";
import { LESSON_STRUCTURES } from "../src/content/curriculum/structures";

const expected = new Map<string, Array<"cash" | "digital">>([
  ["money_basics", ["cash", "digital"]],
  ["needs_wants", []],
  ["saving", ["cash"]],
  ["currencies", ["cash"]],
  ["scams", ["cash", "digital"]],
  ["long_term_thinking", ["digital"]],
  ["giving", ["cash"]],
  ["digital_money", ["digital"]],
  ["investing_basics", []],
  ["junior_isa", ["digital"]],
]);

const explorerMoney = LESSON_STRUCTURES.filter(
  lesson => lesson.ageBand === "explorer" && expected.has(lesson.topicId),
);

assert.equal(
  explorerMoney.length,
  expected.size,
  "Every Money Explorer topic must remain in the cash/digital audit",
);

for (const lesson of explorerMoney) {
  assert.deepEqual(
    lesson.moneyRepresentations ?? [],
    expected.get(lesson.topicId),
    `${lesson.topicId} must declare the representations used by its practical activity`,
  );
}

const exposures = explorerMoney.flatMap(lesson => lesson.moneyRepresentations ?? []);
const cash = exposures.filter(mode => mode === "cash").length;
const digital = exposures.filter(mode => mode === "digital").length;

assert.equal(cash, 5, "Money Explorer must expose cash in five practical activities");
assert.equal(digital, 5, "Money Explorer must expose digital money in five practical activities");
assert.equal(cash, digital, "Money Explorer cash and digital exposure must stay balanced");

console.log(
  "PASS: all 10 Money Explorer topics audited, with 5 cash and 5 digital practical exposures.",
);
