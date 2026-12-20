import assert from "node:assert/strict";
import { leadershipAgeScenarioDrafts, leadershipConflictDecisions, leadershipDeadlineDecisions } from "../src/content/leadership-quest/age-scenario-drafts";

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

assert.ok(leadershipAgeScenarioDrafts.some(draft => draft.missionId === leadershipConflictDecisions.missionId));
for (const lesson of [leadershipConflictDecisions.builder, leadershipConflictDecisions.strategist]) {
  assert.equal(new Set(lesson.choices.map(choice => choice.id)).size, 3);
  assert.equal(lesson.choices.filter(choice => choice.canContinue).length, 2);
  assert.ok(lesson.choices.every(choice => choice.consequence.trim() && choice.feedback.trim()));
  assert.ok(lesson.transfer.trim());
}
assert.equal(leadershipConflictDecisions.builder.choices.find(choice => choice.id === "pick-a-side")?.canContinue, false);
assert.equal(leadershipConflictDecisions.strategist.choices.find(choice => choice.id === "vote-away-access")?.canContinue, false);
