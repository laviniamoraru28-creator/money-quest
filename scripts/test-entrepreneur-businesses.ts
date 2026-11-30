/** Run with: npx tsx scripts/test-entrepreneur-businesses.ts */
import {
  createDefaultBusinessesState,
  createBusiness,
  renameBusiness,
  addProduct,
  setProductPrice,
  buyMaterials,
  recordSale,
  reinvest,
  computeBusinessLevel,
  computeProfitMinorUnits,
  validateBusinessesState,
  getBusinessConstraints,
  BUSINESS_CATEGORIES,
  MAX_SALES_HISTORY,
  type BusinessesState,
} from "../src/lib/entrepreneur-quest/businesses";

let failures = 0;
function check(label: string, condition: boolean) {
  console.log(`${condition ? "✅" : "❌"} ${label}`);
  if (!condition) failures++;
}

function firstBusiness(state: BusinessesState) {
  const business = state.businesses.food;
  if (!business) throw new Error("Expected a 'food' business to exist at this point in the test");
  return business;
}

// --- Five distinct, configurable categories ---
check("There are exactly 5 business categories", BUSINESS_CATEGORIES.length === 5);
check("Category ids are all distinct", new Set(BUSINESS_CATEGORIES.map((c) => c.id)).size === 5);

// --- Creating and naming a business, idempotently ---
{
  const fresh = createDefaultBusinessesState();
  const created = createBusiness(fresh, "food", "Lily's Lemonade Stand");
  check("Creating a business adds it under its category", created.businesses.food?.name === "Lily's Lemonade Stand");
  check("A new business starts with zero lifetime revenue/expenses/reinvestment", firstBusiness(created).totalRevenueMinorUnits === 0 && firstBusiness(created).totalExpensesMinorUnits === 0 && firstBusiness(created).totalReinvestedMinorUnits === 0);
  check("A new business starts at level 1", computeBusinessLevel(firstBusiness(created)) === 1);

  const recreated = createBusiness(created, "food", "A Different Name");
  check("Creating a business in an already-occupied category is a no-op (idempotent, like awardBadge)", recreated === created && recreated.businesses.food?.name === "Lily's Lemonade Stand");

  const renamed = renameBusiness(created, "food", "Lily's Lemonade Empire");
  check("Renaming an existing business works", renamed.businesses.food?.name === "Lily's Lemonade Empire");
  check("Renaming a non-existent business's category is a no-op", renameBusiness(fresh, "food", "Ghost Business") === fresh);
  check("Renaming to an empty/whitespace name is rejected", renameBusiness(created, "food", "   ").businesses.food?.name === "Lily's Lemonade Stand");

  const secondCategory = createBusiness(created, "digital", "Pixel Studio");
  check("A second, independent business can exist in a different category simultaneously", secondCategory.businesses.food?.name === "Lily's Lemonade Stand" && secondCategory.businesses.digital?.name === "Pixel Studio");
}

// --- Products, pricing, material costs, and age-appropriate constraints ---
{
  check("Explorer gets the smallest product limit", getBusinessConstraints("explorer").maxProducts === 2);
  check("Builder gets a mid-size product limit", getBusinessConstraints("builder").maxProducts === 4);
  check("Strategist gets the largest product limit", getBusinessConstraints("strategist").maxProducts === 6);

  let state = createBusiness(createDefaultBusinessesState(), "food", "Lily's Lemonade Stand");
  const added = addProduct(state, "food", "explorer", { name: "Lemonade cup", materialCostMinorUnits: 20, priceMinorUnits: 100 });
  check("Adding a valid product succeeds", added.success);
  state = added.state;
  check("The new product starts with zero stock (adding ≠ buying stock)", state.businesses.food?.products[0]?.stock === 0);

  const secondProduct = addProduct(state, "food", "explorer", { name: "Lemonade jug", materialCostMinorUnits: 80, priceMinorUnits: 350 });
  check("A second product within the Explorer limit (2) succeeds", secondProduct.success);
  state = secondProduct.state;

  const thirdProduct = addProduct(state, "food", "explorer", { name: "Lemonade stall sign", materialCostMinorUnits: 10, priceMinorUnits: 50 });
  check("A third product EXCEEDING the Explorer limit (2) is rejected", !thirdProduct.success && thirdProduct.state === state);

  check("A zero-or-negative price is rejected", !addProduct(state, "food", "explorer", { name: "Free?!", materialCostMinorUnits: 0, priceMinorUnits: 0 }).success);
  check("A negative material cost is rejected", !addProduct(state, "food", "explorer", { name: "Bad data", materialCostMinorUnits: -5, priceMinorUnits: 100 }).success);

  const productId = state.businesses.food!.products[0]!.id;
  const repriced = setProductPrice(state, "food", productId, 150);
  check("Setting a new price works", repriced.businesses.food?.products[0]?.priceMinorUnits === 150);
  check("Setting price to zero is rejected", setProductPrice(state, "food", productId, 0) === state);
}

// --- Material purchases, sales/revenue, expenses, and profit ---
{
  let state = createBusiness(createDefaultBusinessesState(), "food", "Lily's Lemonade Stand");
  state = addProduct(state, "food", "strategist", { name: "Lemonade cup", materialCostMinorUnits: 20, priceMinorUnits: 100 }).state;
  const productId = state.businesses.food!.products[0]!.id;

  const purchase = buyMaterials(state, "food", productId, 10);
  check("Buying materials succeeds and reports the correct total cost (20 × 10)", purchase.success && purchase.totalCostMinorUnits === 200);
  state = purchase.state;
  check("Buying materials increases stock by the quantity bought", state.businesses.food?.products[0]?.stock === 10);
  check("Buying materials increases the business's lifetime expenses", state.businesses.food?.totalExpensesMinorUnits === 200);

  const overBuy = buyMaterials(createDefaultBusinessesState(), "food", productId, 1); // no business exists in this fresh state
  check("Buying materials for a non-existent business/product fails safely", !overBuy.success);
  check("Buying zero or negative quantity is rejected", !buyMaterials(state, "food", productId, 0).success);

  const sale = recordSale(state, "food", productId, 4);
  check("A sale within available stock succeeds and reports the correct revenue (100 × 4)", sale.success && sale.revenueMinorUnits === 400);
  state = sale.state;
  check("A sale reduces stock by the quantity sold", state.businesses.food?.products[0]?.stock === 6);
  check("A sale increases the business's lifetime revenue", state.businesses.food?.totalRevenueMinorUnits === 400);
  check("A sale logs exactly one bounded sale record", state.businesses.food?.sales.length === 1);

  const overSell = recordSale(state, "food", productId, 9999);
  check("Selling more than available stock fails safely, doesn't go negative", !overSell.success && state.businesses.food?.products[0]?.stock === 6);

  check("Profit is revenue minus expenses (400 − 200 = 200)", computeProfitMinorUnits(firstBusiness(state)) === 200);

  // Cap the bounded sales log.
  for (let i = 0; i < MAX_SALES_HISTORY + 5; i++) {
    state = buyMaterials(state, "food", productId, 1).state;
    state = recordSale(state, "food", productId, 1).state;
  }
  check(`The sales log is capped at MAX_SALES_HISTORY (${MAX_SALES_HISTORY})`, (state.businesses.food?.sales.length ?? 0) === MAX_SALES_HISTORY);
  check("Lifetime revenue keeps growing past the sales-log cap (it is NOT derived from the bounded log)", (state.businesses.food?.totalRevenueMinorUnits ?? 0) > 400);
}

// --- Reinvestment and progression ---
{
  let state = createBusiness(createDefaultBusinessesState(), "service", "Dog Walking Co");
  const reinvested = reinvest(state, "service", 500);
  check("Reinvesting increases the business's lifetime reinvested total", reinvested.businesses.service?.totalReinvestedMinorUnits === 500);
  check("Reinvesting does NOT change revenue (it's a separate signal of growth, not a level shortcut)", reinvested.businesses.service?.totalRevenueMinorUnits === 0);
  check("Reinvesting zero or less is a no-op", reinvest(state, "service", 0) === state);

  const bigRevenue = { ...state.businesses.service!, totalRevenueMinorUnits: 50000 };
  check("Enough lifetime revenue raises the business's level", computeBusinessLevel(bigRevenue) > computeBusinessLevel(state.businesses.service!));
}

// --- Safe storage migrations ---
{
  check("A missing/empty save produces the default (no businesses)", Object.keys(validateBusinessesState(null).businesses).length === 0);
  check("Garbage input doesn't crash, produces the default", Object.keys(validateBusinessesState("not an object").businesses).length === 0);

  const valid = createBusiness(createDefaultBusinessesState(), "retail", "Craft Shop");
  const roundTripped = validateBusinessesState(JSON.parse(JSON.stringify(valid)));
  check("A genuinely valid saved shape round-trips through validation unchanged", roundTripped.businesses.retail?.name === "Craft Shop");

  const corrupted = validateBusinessesState({
    businesses: {
      retail: { id: "biz-1", name: "Craft Shop", createdAt: "2026-01-01T00:00:00.000Z", products: [{ id: "p1", name: "Candle", materialCostMinorUnits: -5, priceMinorUnits: 100, stock: 1 }], sales: [], totalRevenueMinorUnits: -999, totalExpensesMinorUnits: "nope", totalReinvestedMinorUnits: 10 },
      "not-a-real-category": { id: "biz-2", name: "Ghost", createdAt: "2026-01-01T00:00:00.000Z", products: [], sales: [], totalRevenueMinorUnits: 0, totalExpensesMinorUnits: 0, totalReinvestedMinorUnits: 0 },
    },
  });
  check("An invalid product (negative material cost) is dropped, not kept", corrupted.businesses.retail?.products.length === 0);
  check("A negative revenue total is clamped to 0", corrupted.businesses.retail?.totalRevenueMinorUnits === 0);
  check("A wrong-type expenses total is clamped to 0", corrupted.businesses.retail?.totalExpensesMinorUnits === 0);
  check("A valid reinvested total survives untouched", corrupted.businesses.retail?.totalReinvestedMinorUnits === 10);
  check("A non-category key is dropped entirely", !("not-a-real-category" in corrupted.businesses));
}

console.log(failures === 0 ? "\n✅ All Explorer business infrastructure checks passed." : `\n❌ ${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
