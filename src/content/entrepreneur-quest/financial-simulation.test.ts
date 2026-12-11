import { simulateBusiness } from "./financial-simulation";
import { describe, expect, it } from "vitest";

const base = { price: 500, unitCost: 200, unitFee: 50, fixedCost: 300, stock: 10, demand: 4, openingCash: 2300 };
describe("fictional business simulation", () => {
  it("distinguishes profit from cash tied up in unsold stock", () => {
    expect(simulateBusiness(base)).toEqual({
      sold: 4, unsold: 6, upfrontCost: 2300, canFundStock: true,
      revenue: 2000, fees: 200, profit: 700, closingCash: 1800, breakEvenUnits: 2,
    });
  });
  it("caps sales at available stock", () => {
    expect(simulateBusiness({...base, demand: 20}).sold).toBe(10);
  });
  it("identifies insufficient starting cash", () => {
    expect(simulateBusiness({...base, openingCash: 100}).canFundStock).toBe(false);
  });
  it("has no break-even volume at nonpositive contribution", () => {
    expect(simulateBusiness({...base, price: 250}).breakEvenUnits).toBeNull();
  });
  it("rejects invalid amounts", () => {
    for (const price of [-1, 0.5, NaN, Infinity]) {
      expect(() => simulateBusiness({...base, price})).toThrow(RangeError);
    }
  });
});
