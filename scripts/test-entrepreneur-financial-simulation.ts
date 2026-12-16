import { entrepreneurProfitActivity } from "../src/content/entrepreneur-quest/age-scenario-drafts";
import assert from "node:assert/strict";
import { simulateBusiness } from "../src/content/entrepreneur-quest/financial-simulation";

const { choices: builderChoices, transfer } = entrepreneurProfitActivity.builder;
assert.deepEqual(builderChoices.filter(choice => choice.canContinue).map(choice => choice.value), [8 - 5]);
assert.deepEqual(builderChoices.filter(choice => !choice.canContinue).map(choice => choice.value), [8, 8 + 5]);
assert.ok(builderChoices.every(choice => choice.feedback.trim().length > 0));
assert.ok(transfer.trim().length > 0);

const base = entrepreneurProfitActivity.strategist.inputs;
assert.deepEqual(simulateBusiness(base), {
  sold: 4, unsold: 6, upfrontCost: 2300, canFundStock: true,
  revenue: 2000, fees: 200, profit: 700, closingCash: 1800, breakEvenUnits: 2,
});
assert.equal(simulateBusiness({...base, demand: 20}).sold, 10);
assert.equal(simulateBusiness({...base, openingCash: 100}).canFundStock, false);
assert.equal(simulateBusiness({...base, price: 250}).breakEvenUnits, null);
for (const price of [-1, 0.5, NaN, Infinity]) {
  assert.throws(() => simulateBusiness({...base, price}), RangeError);
}
assert.equal(simulateBusiness({...base, demand: 0}).profit, -300);
console.log("Financial simulation assertions passed");
