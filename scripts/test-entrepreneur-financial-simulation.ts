import { entrepreneurPricingActivity, entrepreneurProfitActivity } from "../src/content/entrepreneur-quest/age-scenario-drafts";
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
const pricing = entrepreneurPricingActivity;
for (const choice of pricing.builder.choices) {
  assert.equal(choice.canContinue, choice.price - pricing.builder.unitCost >= pricing.builder.minimumSurplus);
  assert.ok(choice.feedback.trim());
}
assert.deepEqual(pricing.builder.choices.filter(choice => choice.canContinue).map(choice => choice.price), [4, 5]);

const forecasts = pricing.strategist.choices.map(({ price, demand, canContinue, feedback }) => {
  const inputs = { ...pricing.strategist.inputs, price, demand };
  const expected = simulateBusiness(inputs);
  const slow = simulateBusiness({ ...inputs, demand: Math.max(0, demand - pricing.strategist.demandDrop) });
  assert.equal(canContinue, expected.closingCash >= pricing.strategist.cashTarget);
  assert.ok(feedback.trim());
  return [price, expected.profit, expected.closingCash, slow.profit, slow.closingCash];
});
assert.deepEqual(forecasts, [
  [5, 2, 32, 0, 24],
  [6, 6, 30, 2, 20],
  [8, 2, 14, -6, 0],
]);
assert.ok(pricing.builder.transfer.trim() && pricing.strategist.transfer.trim());

console.log("Financial simulation assertions passed");
