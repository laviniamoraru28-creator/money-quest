/** Run with: npx tsx scripts/test-entrepreneur-businesses.ts */
import {
  createDefaultBusinessesState,
  createBusiness,
  renameBusiness,
  addProduct,
  setProductPrice,
  setProductDesign,
  setBusinessColorway,
  addBusinessDecoration,
  removeBusinessDecoration,
  setShopConfiguration,
  buyMaterials,
  recordSale,
  reinvest,
  computeBusinessLevel,
  computeProfitMinorUnits,
  availableReinvestmentMinorUnits,
  validateBusinessesState,
  getBusinessConstraints,
  hasRecentAction,
  isBusinessStuck,
  previewMaterialCost,
  previewSaleRevenue,
  BUSINESS_CATEGORIES,
  MAX_SALES_HISTORY,
  MAX_DECORATIONS,
  MAX_RECENT_ACTION_IDS,
  type BusinessesState,
} from "../src/lib/entrepreneur-quest/businesses";

let failures = 0;
function check(label: string, condition: boolean) {
  console.log(`${condition ? "✅" : "❌"} ${label}`);
  if (!condition) failures++;
}

function firstBusiness(state: BusinessesState) {
  const business = state.businesses.lemonade;
  if (!business) throw new Error("Expected a 'lemonade' business to exist at this point in the test");
  return business;
}

// --- Five distinct, owner-approved business identities ---
check("There are exactly 5 business categories", BUSINESS_CATEGORIES.length === 5);
check("Category ids are all distinct", new Set(BUSINESS_CATEGORIES.map((c) => c.id)).size === 5);
check(
  "The 5 categories are the owner-approved shop identities (lemonade, bakery, flowers, bracelets, produce)",
  JSON.stringify(BUSINESS_CATEGORIES.map((c) => c.id)) === JSON.stringify(["lemonade", "bakery", "flowers", "bracelets", "produce"])
);

// --- Creating and naming a business, idempotently ---
{
  const fresh = createDefaultBusinessesState();
  const created = createBusiness(fresh, "lemonade", "Lily's Lemonade Stand");
  check("Creating a business adds it under its category", created.businesses.lemonade?.name === "Lily's Lemonade Stand");
  check("A new business starts with zero lifetime revenue/expenses/reinvestment", firstBusiness(created).totalRevenueMinorUnits === 0 && firstBusiness(created).totalExpensesMinorUnits === 0 && firstBusiness(created).totalReinvestedMinorUnits === 0);
  check("A new business starts at level 1", computeBusinessLevel(firstBusiness(created)) === 1);
  check("A new business starts with default (empty) visual customisation", firstBusiness(created).visual.colorwayId === null && firstBusiness(created).visual.decorationIds.length === 0 && Object.keys(firstBusiness(created).visual.shopConfiguration).length === 0);

  const recreated = createBusiness(created, "lemonade", "A Different Name");
  check("Creating a business in an already-occupied category is a no-op (idempotent, like awardBadge)", recreated === created && recreated.businesses.lemonade?.name === "Lily's Lemonade Stand");

  const renamed = renameBusiness(created, "lemonade", "Lily's Lemonade Empire");
  check("Renaming an existing business works", renamed.businesses.lemonade?.name === "Lily's Lemonade Empire");
  check("Renaming a non-existent business's category is a no-op", renameBusiness(fresh, "lemonade", "Ghost Business") === fresh);
  check("Renaming to an empty/whitespace name is rejected", renameBusiness(created, "lemonade", "   ").businesses.lemonade?.name === "Lily's Lemonade Stand");

  const secondCategory = createBusiness(created, "bracelets", "Pixel Studio");
  check("A second, independent business can exist in a different category simultaneously", secondCategory.businesses.lemonade?.name === "Lily's Lemonade Stand" && secondCategory.businesses.bracelets?.name === "Pixel Studio");
}

// --- Products, pricing, material costs, and age-appropriate constraints ---
{
  check("Explorer gets the smallest product limit", getBusinessConstraints("explorer").maxProducts === 2);
  check("Builder gets a mid-size product limit", getBusinessConstraints("builder").maxProducts === 4);
  check("Strategist gets the largest product limit", getBusinessConstraints("strategist").maxProducts === 6);

  let state = createBusiness(createDefaultBusinessesState(), "lemonade", "Lily's Lemonade Stand");
  const added = addProduct(state, "lemonade", "explorer", { name: "Lemonade cup", materialCostMinorUnits: 20, priceMinorUnits: 100 });
  check("Adding a valid product succeeds", added.success);
  state = added.state;
  check("The new product starts with zero stock (adding ≠ buying stock)", state.businesses.lemonade?.products[0]?.stock === 0);
  check("The new product starts with no visual design chosen", state.businesses.lemonade?.products[0]?.designId === null);

  const secondProduct = addProduct(state, "lemonade", "explorer", { name: "Lemonade jug", materialCostMinorUnits: 80, priceMinorUnits: 350 });
  check("A second product within the Explorer limit (2) succeeds", secondProduct.success);
  state = secondProduct.state;

  const thirdProduct = addProduct(state, "lemonade", "explorer", { name: "Lemonade stall sign", materialCostMinorUnits: 10, priceMinorUnits: 50 });
  check("A third product EXCEEDING the Explorer limit (2) is rejected", !thirdProduct.success && thirdProduct.state === state);

  check("A zero-or-negative price is rejected", !addProduct(state, "lemonade", "explorer", { name: "Free?!", materialCostMinorUnits: 0, priceMinorUnits: 0 }).success);
  check("A negative material cost is rejected", !addProduct(state, "lemonade", "explorer", { name: "Bad data", materialCostMinorUnits: -5, priceMinorUnits: 100 }).success);

  const productId = state.businesses.lemonade!.products[0]!.id;
  const repriced = setProductPrice(state, "lemonade", productId, 150);
  check("Setting a new price works", repriced.businesses.lemonade?.products[0]?.priceMinorUnits === 150);
  check("Setting price to zero is rejected", setProductPrice(state, "lemonade", productId, 0) === state);
}

// --- Visual customisation: colorway, decorations, shop configuration, product design ---
{
  let state = createBusiness(createDefaultBusinessesState(), "flowers", "Rosie's Flowers");
  state = addProduct(state, "flowers", "explorer", { name: "Small bouquet", materialCostMinorUnits: 20, priceMinorUnits: 40 }).state;
  const productId = state.businesses.flowers!.products[0]!.id;

  state = setBusinessColorway(state, "flowers", "sunshine-yellow");
  check("Setting a colorway works", state.businesses.flowers?.visual.colorwayId === "sunshine-yellow");
  state = setBusinessColorway(state, "flowers", null);
  check("Clearing a colorway (null) works", state.businesses.flowers?.visual.colorwayId === null);
  check("Setting an empty-string colorway is rejected (not a valid id)", setBusinessColorway(state, "flowers", "").businesses.flowers?.visual.colorwayId === null);

  state = addBusinessDecoration(state, "flowers", "striped-awning");
  state = addBusinessDecoration(state, "flowers", "flower-pots");
  check("Adding two distinct decorations works", state.businesses.flowers?.visual.decorationIds.length === 2);
  const afterDuplicate = addBusinessDecoration(state, "flowers", "striped-awning");
  check("Adding an already-chosen decoration again is a no-op, not a duplicate", afterDuplicate === state);
  state = removeBusinessDecoration(state, "flowers", "flower-pots");
  check("Removing a decoration works", state.businesses.flowers?.visual.decorationIds.length === 1 && state.businesses.flowers?.visual.decorationIds[0] === "striped-awning");

  let capped = state;
  for (let i = 0; i < MAX_DECORATIONS + 5; i++) capped = addBusinessDecoration(capped, "flowers", `deco-${i}`);
  check(`Decorations are capped at MAX_DECORATIONS (${MAX_DECORATIONS})`, (capped.businesses.flowers?.visual.decorationIds.length ?? 0) === MAX_DECORATIONS);

  state = setShopConfiguration(state, "flowers", "sign", "wooden-sign");
  check("Setting a shop-configuration slot works", state.businesses.flowers?.visual.shopConfiguration.sign === "wooden-sign");
  state = setShopConfiguration(state, "flowers", "counter", "blue-counter");
  check("A second, independent shop-configuration slot can be set at the same time", state.businesses.flowers?.visual.shopConfiguration.sign === "wooden-sign" && state.businesses.flowers?.visual.shopConfiguration.counter === "blue-counter");
  state = setShopConfiguration(state, "flowers", "sign", null);
  check("Clearing a shop-configuration slot (null) removes just that slot", !("sign" in (state.businesses.flowers?.visual.shopConfiguration ?? {})) && state.businesses.flowers?.visual.shopConfiguration.counter === "blue-counter");

  state = setProductDesign(state, "flowers", productId, "pink-ribbon");
  check("Setting a product's visual design works", state.businesses.flowers?.products[0]?.designId === "pink-ribbon");
  check("A product's visual design has no effect on its price", state.businesses.flowers?.products[0]?.priceMinorUnits === 40);
  state = setProductDesign(state, "flowers", productId, null);
  check("Clearing a product's visual design (null) works", state.businesses.flowers?.products[0]?.designId === null);

  const emptyState = createDefaultBusinessesState();
  check("Customisation setters are no-ops for a non-existent business", setBusinessColorway(emptyState, "flowers", "x") === emptyState);
}

// --- Material purchases, sales/revenue, expenses, and profit ---
{
  let state = createBusiness(createDefaultBusinessesState(), "lemonade", "Lily's Lemonade Stand");
  state = addProduct(state, "lemonade", "strategist", { name: "Lemonade cup", materialCostMinorUnits: 20, priceMinorUnits: 100 }).state;
  const productId = state.businesses.lemonade!.products[0]!.id;

  const purchase = buyMaterials(state, "lemonade", productId, 10);
  check("Buying materials succeeds and reports the correct total cost (20 × 10)", purchase.success && purchase.totalCostMinorUnits === 200);
  state = purchase.state;
  check("Buying materials increases stock by the quantity bought", state.businesses.lemonade?.products[0]?.stock === 10);
  check("Buying materials increases the business's lifetime expenses", state.businesses.lemonade?.totalExpensesMinorUnits === 200);

  const overBuy = buyMaterials(createDefaultBusinessesState(), "lemonade", productId, 1); // no business exists in this fresh state
  check("Buying materials for a non-existent business/product fails safely", !overBuy.success);
  check("Buying zero or negative quantity is rejected", !buyMaterials(state, "lemonade", productId, 0).success);

  const sale = recordSale(state, "lemonade", productId, 4);
  check("A sale within available stock succeeds and reports the correct revenue (100 × 4)", sale.success && sale.revenueMinorUnits === 400);
  state = sale.state;
  check("A sale reduces stock by the quantity sold", state.businesses.lemonade?.products[0]?.stock === 6);
  check("A sale increases the business's lifetime revenue", state.businesses.lemonade?.totalRevenueMinorUnits === 400);
  check("A sale logs exactly one bounded sale record", state.businesses.lemonade?.sales.length === 1);

  const overSell = recordSale(state, "lemonade", productId, 9999);
  check("Selling more than available stock fails safely, doesn't go negative", !overSell.success && state.businesses.lemonade?.products[0]?.stock === 6);

  check("Profit is revenue minus expenses (400 − 200 = 200)", computeProfitMinorUnits(firstBusiness(state)) === 200);

  // Cap the bounded sales log.
  for (let i = 0; i < MAX_SALES_HISTORY + 5; i++) {
    state = buyMaterials(state, "lemonade", productId, 1).state;
    state = recordSale(state, "lemonade", productId, 1).state;
  }
  check(`The sales log is capped at MAX_SALES_HISTORY (${MAX_SALES_HISTORY})`, (state.businesses.lemonade?.sales.length ?? 0) === MAX_SALES_HISTORY);
  check("Lifetime revenue keeps growing past the sales-log cap (it is NOT derived from the bounded log)", (state.businesses.lemonade?.totalRevenueMinorUnits ?? 0) > 400);
}

// --- Duplicate-transaction protection (rapid-tap idempotency) ---
{
  let state = createBusiness(createDefaultBusinessesState(), "lemonade", "Lily's Lemonade Stand");
  state = addProduct(state, "lemonade", "strategist", { name: "Lemonade cup", materialCostMinorUnits: 20, priceMinorUnits: 100 }).state;
  const productId = state.businesses.lemonade!.products[0]!.id;
  state = buyMaterials(state, "lemonade", productId, 10).state;

  const firstSale = recordSale(state, "lemonade", productId, 2, new Date(), "tap-1");
  check("A sale with a fresh actionId succeeds normally", firstSale.success && !firstSale.duplicate && firstSale.revenueMinorUnits === 200);
  state = firstSale.state;
  check("hasRecentAction recognises the id right after it's recorded", hasRecentAction(state.businesses.lemonade!, "tap-1"));

  const repeatSale = recordSale(state, "lemonade", productId, 2, new Date(), "tap-1");
  check("Resubmitting the SAME actionId (a double-tap) is a safe no-op: success true, revenue zero, flagged duplicate", repeatSale.success && repeatSale.duplicate === true && repeatSale.revenueMinorUnits === 0);
  check("A duplicate-flagged call does not change state at all", repeatSale.state === state);

  const secondRealSale = recordSale(state, "lemonade", productId, 1, new Date(), "tap-2");
  check("A DIFFERENT actionId is treated as a genuinely new sale, not blocked by the earlier dedup", secondRealSale.success && !secondRealSale.duplicate && secondRealSale.revenueMinorUnits === 100);
  state = secondRealSale.state;

  const saleWithoutActionId1 = recordSale(state, "lemonade", productId, 1);
  const saleWithoutActionId2 = recordSale(saleWithoutActionId1.state, "lemonade", productId, 1);
  check("Omitting actionId entirely keeps the old, non-deduplicated behaviour (both calls apply)", saleWithoutActionId1.success && saleWithoutActionId2.success && !saleWithoutActionId1.duplicate && !saleWithoutActionId2.duplicate);

  let purchaseState = createBusiness(createDefaultBusinessesState(), "bakery", "Buns");
  purchaseState = addProduct(purchaseState, "bakery", "strategist", { name: "Bun", materialCostMinorUnits: 15, priceMinorUnits: 60 }).state;
  const bunId = purchaseState.businesses.bakery!.products[0]!.id;
  const firstBuy = buyMaterials(purchaseState, "bakery", bunId, 5, "buy-1");
  check("buyMaterials with a fresh actionId succeeds normally", firstBuy.success && !firstBuy.duplicate && firstBuy.totalCostMinorUnits === 75);
  purchaseState = firstBuy.state;
  const repeatBuy = buyMaterials(purchaseState, "bakery", bunId, 5, "buy-1");
  check("Resubmitting the same buyMaterials actionId is a safe no-op (no double charge)", repeatBuy.success && repeatBuy.duplicate === true && repeatBuy.totalCostMinorUnits === 0 && repeatBuy.state === purchaseState);

  let bounded = purchaseState;
  for (let i = 0; i < MAX_RECENT_ACTION_IDS + 3; i++) bounded = buyMaterials(bounded, "bakery", bunId, 1, `buy-bound-${i}`).state;
  check(`Recent action ids are bounded at MAX_RECENT_ACTION_IDS (${MAX_RECENT_ACTION_IDS})`, (bounded.businesses.bakery?.recentActionIds.length ?? 0) === MAX_RECENT_ACTION_IDS);

  const migratedActionIds = validateBusinessesState(JSON.parse(JSON.stringify(bounded)));
  check("recentActionIds round-trips through storage validation unchanged", migratedActionIds.businesses.bakery?.recentActionIds.length === MAX_RECENT_ACTION_IDS);
  const preFieldSave = validateBusinessesState({
    businesses: { flowers: { id: "biz-x", name: "Old", createdAt: "2026-01-01T00:00:00.000Z", products: [], sales: [], totalRevenueMinorUnits: 0, totalExpensesMinorUnits: 0, totalReinvestedMinorUnits: 0 } },
  });
  check("A business saved before recentActionIds existed gets an empty (safe) history, not dropped or crashed on", Array.isArray(preFieldSave.businesses.flowers?.recentActionIds) && preFieldSave.businesses.flowers?.recentActionIds.length === 0);
}

// --- Zero-wallet deadlock prevention: free practice previews + stuck detection ---
{
  check("previewMaterialCost computes cost without touching any state (pure arithmetic)", previewMaterialCost({ materialCostMinorUnits: 25 }, 4) === 100);
  check("previewSaleRevenue computes revenue without touching any state (pure arithmetic)", previewSaleRevenue({ priceMinorUnits: 150 }, 3) === 450);
  check("Preview helpers reject zero/negative quantities instead of returning a negative number", previewMaterialCost({ materialCostMinorUnits: 25 }, 0) === 0 && previewSaleRevenue({ priceMinorUnits: 150 }, -1) === 0);

  let state = createBusiness(createDefaultBusinessesState(), "produce", "Fruit Stand");
  check("A business with no products defined yet is never reported as 'stuck' (nothing to restock)", !isBusinessStuck(state.businesses.produce!, 0));

  state = addProduct(state, "produce", "strategist", { name: "Apple basket", materialCostMinorUnits: 300, priceMinorUnits: 500 }).state;
  check("A freshly-defined, unstocked product with an AFFORDABLE wallet balance is not stuck", !isBusinessStuck(state.businesses.produce!, 1000));
  check("A freshly-defined, unstocked product with an INSUFFICIENT wallet balance IS stuck", isBusinessStuck(state.businesses.produce!, 0));

  const stocked = buyMaterials(state, "produce", state.businesses.produce!.products[0]!.id, 1, "stock-1").state;
  check("A business with existing stock to sell is never 'stuck', even at zero wallet balance", !isBusinessStuck(stocked.businesses.produce!, 0));
}

// --- Reinvestment and progression ---
{
  const empty = createBusiness(createDefaultBusinessesState(), "bakery", "Cake shop");
  check("A shop without profit cannot reinvest", reinvest(empty, "bakery", 200) === empty);
  const stockedProduct = addProduct(empty, "bakery", "explorer", { name: "Cupcake", materialCostMinorUnits: 200, priceMinorUnits: 400 });
  const productId = stockedProduct.state.businesses.bakery!.products[0]!.id;
  const stocked = buyMaterials(stockedProduct.state, "bakery", productId, 1).state;
  const state = recordSale(stocked, "bakery", productId, 1).state;
  const reinvested = reinvest(state, "bakery", 200);
  check("One sale funds one investment", reinvested.businesses.bakery?.totalReinvestedMinorUnits === 200);
  check("Reinvestment preserves historical profit", computeProfitMinorUnits(reinvested.businesses.bakery!) === 200);
  check("Used profit cannot be reinvested twice", availableReinvestmentMinorUnits(reinvested.businesses.bakery!) === 0 && reinvest(reinvested, "bakery", 200) === reinvested);
  const restocked = buyMaterials(reinvested, "bakery", productId, 1).state;
  const soldAgain = recordSale(restocked, "bakery", productId, 1).state;
  check("A new profitable sale restores the option to reinvest", reinvest(soldAgain, "bakery", 200).businesses.bakery?.totalReinvestedMinorUnits === 400);
  check("Legacy overspending leaves zero available profit", availableReinvestmentMinorUnits({...reinvested.businesses.bakery!, totalReinvestedMinorUnits: 400}) === 0);
  check("Invalid amounts are rejected", reinvest(state, "bakery", Number.NaN) === state && reinvest(state, "bakery", 0.5) === state && reinvest(state, "bakery", 201) === state);
  check("Reinvesting zero or less is a no-op", reinvest(state, "bakery", 0) === state);

  const bigRevenue = { ...state.businesses.bakery!, totalRevenueMinorUnits: 50000 };
  check("Enough lifetime revenue raises the business's level", computeBusinessLevel(bigRevenue) > computeBusinessLevel(state.businesses.bakery!));
}

// --- Safe storage migrations ---
{
  check("A missing/empty save produces the default (no businesses)", Object.keys(validateBusinessesState(null).businesses).length === 0);
  check("Garbage input doesn't crash, produces the default", Object.keys(validateBusinessesState("not an object").businesses).length === 0);

  const valid = createBusiness(createDefaultBusinessesState(), "flowers", "Craft Shop");
  const roundTripped = validateBusinessesState(JSON.parse(JSON.stringify(valid)));
  check("A genuinely valid saved shape round-trips through validation unchanged", roundTripped.businesses.flowers?.name === "Craft Shop");

  const roundTrippedVisual = validateBusinessesState(JSON.parse(JSON.stringify(setShopConfiguration(addBusinessDecoration(setBusinessColorway(valid, "flowers", "c1"), "flowers", "d1"), "flowers", "sign", "s1"))));
  check(
    "Visual customisation (colorway, decorations, shop configuration) round-trips through validation unchanged",
    roundTrippedVisual.businesses.flowers?.visual.colorwayId === "c1"
      && roundTrippedVisual.businesses.flowers?.visual.decorationIds.includes("d1")
      && roundTrippedVisual.businesses.flowers?.visual.shopConfiguration.sign === "s1"
  );

  const corrupted = validateBusinessesState({
    businesses: {
      flowers: {
        id: "biz-1", name: "Craft Shop", createdAt: "2026-01-01T00:00:00.000Z",
        products: [{ id: "p1", name: "Candle", materialCostMinorUnits: -5, priceMinorUnits: 100, stock: 1 }],
        sales: [], totalRevenueMinorUnits: -999, totalExpensesMinorUnits: "nope", totalReinvestedMinorUnits: 10,
        visual: { colorwayId: 12345, decorationIds: ["ok-deco", "", 999, "a".repeat(100)], shopConfiguration: { sign: "ok-option", "": "dropped-empty-slot", bad: 42 } },
      },
      "not-a-real-category": { id: "biz-2", name: "Ghost", createdAt: "2026-01-01T00:00:00.000Z", products: [], sales: [], totalRevenueMinorUnits: 0, totalExpensesMinorUnits: 0, totalReinvestedMinorUnits: 0 },
    },
  });
  check("An invalid product (negative material cost) is dropped, not kept", corrupted.businesses.flowers?.products.length === 0);
  check("A negative revenue total is clamped to 0", corrupted.businesses.flowers?.totalRevenueMinorUnits === 0);
  check("A wrong-type expenses total is clamped to 0", corrupted.businesses.flowers?.totalExpensesMinorUnits === 0);
  check("A valid reinvested total survives untouched", corrupted.businesses.flowers?.totalReinvestedMinorUnits === 10);
  check("A non-category key is dropped entirely", !("not-a-real-category" in corrupted.businesses));
  check("A wrong-type colorwayId is dropped to null, not kept or crashed on", corrupted.businesses.flowers?.visual.colorwayId === null);
  check("A valid decoration id survives, invalid ones (empty, wrong type, too long) are dropped", corrupted.businesses.flowers?.visual.decorationIds.length === 1 && corrupted.businesses.flowers?.visual.decorationIds[0] === "ok-deco");
  check("A valid shop-configuration entry survives, invalid ones (empty slot name, non-string option) are dropped", Object.keys(corrupted.businesses.flowers?.visual.shopConfiguration ?? {}).length === 1 && corrupted.businesses.flowers?.visual.shopConfiguration.sign === "ok-option");

  // A product saved before designId existed (an older version of this schema).
  const preDesignFieldProduct = validateBusinessesState({
    businesses: { lemonade: { id: "biz-2", name: "Old Save", createdAt: "2026-01-01T00:00:00.000Z", products: [{ id: "p1", name: "Cup", materialCostMinorUnits: 10, priceMinorUnits: 50, stock: 2 }], sales: [], totalRevenueMinorUnits: 0, totalExpensesMinorUnits: 0, totalReinvestedMinorUnits: 0 } },
  });
  check("A product saved before designId existed gets null, not dropped or crashed on", preDesignFieldProduct.businesses.lemonade?.products[0]?.designId === null);
  // A business saved before the `visual` field existed at all.
  check("A business saved before the `visual` field existed gets the safe default, not dropped or crashed on", preDesignFieldProduct.businesses.lemonade?.visual.colorwayId === null && preDesignFieldProduct.businesses.lemonade?.visual.decorationIds.length === 0);

  // --- Legacy category migration: the actual point of this exercise ---
  const legacySave = {
    businesses: {
      food: { id: "biz-food", name: "Family Lemonade", createdAt: "2026-01-01T00:00:00.000Z", products: [], sales: [], totalRevenueMinorUnits: 100, totalExpensesMinorUnits: 0, totalReinvestedMinorUnits: 0 },
      service: { id: "biz-service", name: "Family Bakery", createdAt: "2026-01-01T00:00:00.000Z", products: [], sales: [], totalRevenueMinorUnits: 200, totalExpensesMinorUnits: 0, totalReinvestedMinorUnits: 0 },
      retail: { id: "biz-retail", name: "Family Flowers", createdAt: "2026-01-01T00:00:00.000Z", products: [], sales: [], totalRevenueMinorUnits: 300, totalExpensesMinorUnits: 0, totalReinvestedMinorUnits: 0 },
      digital: { id: "biz-digital", name: "Family Bracelets", createdAt: "2026-01-01T00:00:00.000Z", products: [], sales: [], totalRevenueMinorUnits: 400, totalExpensesMinorUnits: 0, totalReinvestedMinorUnits: 0 },
      sustainability: { id: "biz-sustainability", name: "Family Produce", createdAt: "2026-01-01T00:00:00.000Z", products: [], sales: [], totalRevenueMinorUnits: 500, totalExpensesMinorUnits: 0, totalReinvestedMinorUnits: 0 },
    },
  };
  const migrated = validateBusinessesState(legacySave);
  check("A legacy 'food' business migrates to the new 'lemonade' slot, preserving its data", migrated.businesses.lemonade?.name === "Family Lemonade" && migrated.businesses.lemonade?.totalRevenueMinorUnits === 100);
  check("A legacy 'service' business migrates to the new 'bakery' slot, preserving its data", migrated.businesses.bakery?.name === "Family Bakery" && migrated.businesses.bakery?.totalRevenueMinorUnits === 200);
  check("A legacy 'retail' business migrates to the new 'flowers' slot, preserving its data", migrated.businesses.flowers?.name === "Family Flowers" && migrated.businesses.flowers?.totalRevenueMinorUnits === 300);
  check("A legacy 'digital' business migrates to the new 'bracelets' slot, preserving its data", migrated.businesses.bracelets?.name === "Family Bracelets" && migrated.businesses.bracelets?.totalRevenueMinorUnits === 400);
  check("A legacy 'sustainability' business migrates to the new 'produce' slot, preserving its data", migrated.businesses.produce?.name === "Family Produce" && migrated.businesses.produce?.totalRevenueMinorUnits === 500);
  check("Migration preserves all five businesses, one per new slot, with no collision or drop", Object.keys(migrated.businesses).length === 5);

  // A direct match under a NEW key must win over a legacy key that would migrate to the same slot.
  const mixedSave = {
    businesses: {
      food: { id: "biz-legacy", name: "Stale Legacy Lemonade", createdAt: "2026-01-01T00:00:00.000Z", products: [], sales: [], totalRevenueMinorUnits: 1, totalExpensesMinorUnits: 0, totalReinvestedMinorUnits: 0 },
      lemonade: { id: "biz-new", name: "Current Lemonade", createdAt: "2026-06-01T00:00:00.000Z", products: [], sales: [], totalRevenueMinorUnits: 2, totalExpensesMinorUnits: 0, totalReinvestedMinorUnits: 0 },
    },
  };
  const mixedMigrated = validateBusinessesState(mixedSave);
  check("A direct match under the new key wins over a legacy key migrating to the same slot", mixedMigrated.businesses.lemonade?.name === "Current Lemonade");
  check("No second business is invented from the shadowed legacy key", Object.keys(mixedMigrated.businesses).length === 1);
}

console.log(failures === 0 ? "\n✅ All Explorer business infrastructure checks passed." : `\n❌ ${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
