/** Pure educational simulation. All money is fictional integer minor units.
 * No storage, network, rewards or real transactions. */
export interface BusinessScenario {
  price: number;
  unitCost: number;
  unitFee: number;
  fixedCost: number;
  stock: number;
  demand: number;
  openingCash: number;
}
export function simulateBusiness(s: BusinessScenario) {
  for (const value of Object.values(s)) {
    if (!Number.isSafeInteger(value) || value < 0 || value > 1_000_000) {
      throw new RangeError("Expected bounded nonnegative integer");
    }
  }
  const sold = Math.min(s.stock, s.demand);
  const upfrontCost = s.fixedCost + s.stock * s.unitCost;
  const revenue = sold * s.price;
  const fees = sold * s.unitFee;
  const profit = revenue - sold * s.unitCost - fees - s.fixedCost;
  const contribution = s.price - s.unitCost - s.unitFee;
  return {
    sold,
    unsold: s.stock - sold,
    upfrontCost,
    canFundStock: s.openingCash >= upfrontCost,
    revenue,
    fees,
    profit,
    closingCash: s.openingCash - upfrontCost + revenue - fees,
    breakEvenUnits: contribution > 0 ? Math.ceil(s.fixedCost / contribution) : null,
  };
}
