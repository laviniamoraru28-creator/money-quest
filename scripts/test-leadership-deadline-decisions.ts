import assert from "node:assert/strict";
import { leadershipDeadlineDecisions } from "../src/content/leadership-quest/age-scenario-drafts";

for (const [band, lesson] of Object.entries(leadershipDeadlineDecisions)) {
  const labels = lesson.choices.map(choice => choice.label);
  assert.equal(new Set(labels).size, labels.length, `${band}: distinct choices`);
  assert.equal(lesson.choices.filter(choice => choice.canContinue).length, 2,
    `${band}: both reasonable plans let the player proceed`);
  assert.equal(lesson.choices.filter(choice => !choice.canContinue).length, 1,
    `${band}: unsafe plan requires reconsideration`);
  assert.ok(lesson.choices.every(choice => choice.feedback.trim().length > 0));
  assert.ok(lesson.transfer.trim().length > 0);
}
