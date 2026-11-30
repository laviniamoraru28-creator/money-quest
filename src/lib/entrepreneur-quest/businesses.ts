import type { AgeBand } from "@/types/database.types";

/**
 * Infrastructure for the brief's "five customisable, persistent
 * Explorer businesses" (approved product decision, 30 Nov 2026) —
 * DELIBERATELY SEPARATE from EntrepreneurQuestState's existing
 * singleton `business` (state.ts), which already powers the shipped
 * 18-stage curriculum, Simulator, and Rescue & Grow flow. Rebuilding
 * that into an array would risk the thing that's already working;
 * this file is the new, parallel foundation ChatGPT's business
 * scenarios and ChatGPT Work's visuals build on, independent of it.
 *
 * Categories are deliberately DATA, not hardcoded scenario content —
 * ChatGPT defines the actual educational business scenarios (what a
 * "food" business's products/customers look like for an 8-year-old
 * vs. a 14-year-old); this file only provides the slots, the generic
 * economics (products, pricing, sales, expenses, reinvestment,
 * progression), and the wallet wiring. Swapping or renaming a
 * category never requires a schema change — only this one array.
 */
export const BUSINESS_CATEGORIES = [
  { id: "food", labelKey: "entrepreneurQuest.businesses.categories.food" },
  { id: "service", labelKey: "entrepreneurQuest.businesses.categories.service" },
  { id: "retail", labelKey: "entrepreneurQuest.businesses.categories.retail" },
  { id: "digital", labelKey: "entrepreneurQuest.businesses.categories.digital" },
  { id: "sustainability", labelKey: "entrepreneurQuest.businesses.categories.sustainability" },
] as const;

export type BusinessCategoryId = (typeof BUSINESS_CATEGORIES)[number]["id"];
const BUSINESS_CATEGORY_IDS = BUSINESS_CATEGORIES.map((c) => c.id);

function isBusinessCategoryId(value: unknown): value is BusinessCategoryId {
  return typeof value === "string" && (BUSINESS_CATEGORY_IDS as string[]).includes(value);
}

/** One product a business sells. Material cost and price are
 * deliberately separate fields (never one "profit margin" number) so
 * a child can see and experiment with the actual arithmetic between
 * them — the same "show the real numbers, never hide them behind a
 * single derived figure" convention the Savings Goal Adventure and
 * the Simulator both already follow. */
export interface BusinessProduct {
  id: string;
  name: string;
  materialCostMinorUnits: number;
  priceMinorUnits: number;
  stock: number;
}

/** A bounded, most-recent-first log of sales — same shape and same
 * "recent window, not full history" convention as
 * `local-progress/state.ts`'s `WalletTransaction`, for the same
 * reason (bounded `localStorage` growth). */
export const MAX_SALES_HISTORY = 20;

export interface BusinessSale {
  id: string;
  productId: string;
  quantity: number;
  revenueMinorUnits: number;
  timestamp: string;
}

export interface Business {
  id: string;
  categoryId: BusinessCategoryId;
  name: string;
  createdAt: string;
  products: BusinessProduct[];
  /** Most-recent-first, capped at MAX_SALES_HISTORY. */
  sales: BusinessSale[];
  /** Permanent, never-shrinking totals — mirrors
   * `walletEarnedTotalMinorUnits`/`walletSpentTotalMinorUnits`'s own
   * "bounded recent log + uncapped running total" split, for the same
   * reason: a business's lifetime profit shouldn't depend on whether
   * an old sale has scrolled out of the bounded `sales` array. */
  totalRevenueMinorUnits: number;
  totalExpensesMinorUnits: number;
  totalReinvestedMinorUnits: number;
}

export interface BusinessesState {
  /** One business per category, at most — never a second business in
   * the same category (that's what "five DISTINCT categories" means
   * structurally: a child builds up to one business per slot, not an
   * unbounded list). */
  businesses: Partial<Record<BusinessCategoryId, Business>>;
}

export function createDefaultBusinessesState(): BusinessesState {
  return { businesses: {} };
}

/**
 * Age-appropriate constraints — numeric guardrails only, no content.
 * Explorer gets a deliberately small, simple business (fewer products
 * to track); Strategist gets the full range. ChatGPT's scenario design
 * decides what the products actually ARE; this just bounds how many.
 */
export function getBusinessConstraints(band: AgeBand): { maxProducts: number } {
  if (band === "explorer") return { maxProducts: 2 };
  if (band === "builder") return { maxProducts: 4 };
  return { maxProducts: 6 };
}

/** Each threshold crossed (lifetime revenue, minor units) advances one
 * level past the default of 1 — mirrors `local-progress/state.ts`'s
 * `computeLevel`'s simple, transparent threshold approach (a child can
 * see exactly what's needed next) rather than a formula that's harder
 * to show in a progress bar. */
const BUSINESS_LEVEL_REVENUE_THRESHOLDS = [1000, 5000, 15000, 40000, 100000];

export function computeBusinessLevel(business: Pick<Business, "totalRevenueMinorUnits">): number {
  let level = 1;
  for (const threshold of BUSINESS_LEVEL_REVENUE_THRESHOLDS) {
    if (business.totalRevenueMinorUnits >= threshold) level++;
  }
  return level;
}

export function computeProfitMinorUnits(business: Pick<Business, "totalRevenueMinorUnits" | "totalExpensesMinorUnits">): number {
  return business.totalRevenueMinorUnits - business.totalExpensesMinorUnits;
}

/** Idempotent, like `awardBadge()` elsewhere in this codebase — a
 * repeat call for an already-created category is a harmless no-op
 * (same object back), not a second business or a reset one. */
export function createBusiness(state: BusinessesState, categoryId: BusinessCategoryId, name: string, now: Date = new Date()): BusinessesState {
  if (state.businesses[categoryId]) return state;
  const business: Business = {
    id: `biz-${categoryId}-${now.getTime()}`,
    categoryId,
    name,
    createdAt: now.toISOString(),
    products: [],
    sales: [],
    totalRevenueMinorUnits: 0,
    totalExpensesMinorUnits: 0,
    totalReinvestedMinorUnits: 0,
  };
  return { businesses: { ...state.businesses, [categoryId]: business } };
}

export function renameBusiness(state: BusinessesState, categoryId: BusinessCategoryId, name: string): BusinessesState {
  const business = state.businesses[categoryId];
  if (!business || !name.trim()) return state;
  return { businesses: { ...state.businesses, [categoryId]: { ...business, name } } };
}

export interface AddProductResult {
  state: BusinessesState;
  success: boolean;
}

/**
 * Adding a product has NO wallet effect by itself — a product is a
 * listing (a name, a material cost, a price), not a purchase. Buying
 * the stock to sell is `buyMaterials()` below, which DOES touch the
 * wallet. Keeping these separate lets a child set up pricing before
 * committing any real coins, matching how the brief's "material
 * costs" and "pricing" are listed as separate concerns from "wallet
 * integration."
 */
export function addProduct(
  state: BusinessesState,
  categoryId: BusinessCategoryId,
  band: AgeBand,
  product: { name: string; materialCostMinorUnits: number; priceMinorUnits: number },
  now: Date = new Date()
): AddProductResult {
  const business = state.businesses[categoryId];
  if (!business || product.materialCostMinorUnits < 0 || product.priceMinorUnits <= 0) {
    return { state, success: false };
  }
  if (business.products.length >= getBusinessConstraints(band).maxProducts) {
    return { state, success: false };
  }
  const newProduct: BusinessProduct = {
    id: `prod-${now.getTime()}-${Math.round(Math.random() * 1000)}`,
    name: product.name,
    materialCostMinorUnits: product.materialCostMinorUnits,
    priceMinorUnits: product.priceMinorUnits,
    stock: 0,
  };
  return {
    state: { businesses: { ...state.businesses, [categoryId]: { ...business, products: [...business.products, newProduct] } } },
    success: true,
  };
}

export function setProductPrice(state: BusinessesState, categoryId: BusinessCategoryId, productId: string, priceMinorUnits: number): BusinessesState {
  const business = state.businesses[categoryId];
  if (!business || priceMinorUnits <= 0 || !business.products.some((p) => p.id === productId)) return state;
  return {
    businesses: {
      ...state.businesses,
      [categoryId]: { ...business, products: business.products.map((p) => (p.id === productId ? { ...p, priceMinorUnits } : p)) },
    },
  };
}

export interface BuyMaterialsResult {
  state: BusinessesState;
  success: boolean;
  totalCostMinorUnits: number;
}

/**
 * Buying materials to stock a product — the business-side half of a
 * wallet spend. This function is wallet-AGNOSTIC (it never touches
 * `LocalProgressState`): it returns the cost, and the caller (the
 * `useExplorerBusinesses()` hook) is responsible for actually calling
 * `spendFromWallet()` and only applying this result if that succeeds.
 * Mirrors how `applyActivityCompletion`/`contributeToGoal` are pure
 * and composed with the wallet at the call site, never reaching
 * sideways into another module's state directly.
 */
export function buyMaterials(state: BusinessesState, categoryId: BusinessCategoryId, productId: string, quantity: number): BuyMaterialsResult {
  const business = state.businesses[categoryId];
  const product = business?.products.find((p) => p.id === productId);
  if (!business || !product || quantity <= 0) return { state, success: false, totalCostMinorUnits: 0 };
  const totalCostMinorUnits = product.materialCostMinorUnits * quantity;
  const updatedBusiness: Business = {
    ...business,
    products: business.products.map((p) => (p.id === productId ? { ...p, stock: p.stock + quantity } : p)),
    totalExpensesMinorUnits: business.totalExpensesMinorUnits + totalCostMinorUnits,
  };
  return { state: { businesses: { ...state.businesses, [categoryId]: updatedBusiness } }, success: true, totalCostMinorUnits };
}

export interface RecordSaleResult {
  state: BusinessesState;
  success: boolean;
  revenueMinorUnits: number;
}

/**
 * Records a sale to a virtual customer — decrements stock, logs a
 * bounded sale record, bumps the permanent revenue total, and returns
 * the revenue for the caller to pass into `earnToWallet()`. The
 * DETAIL of how a "virtual customer" decides to buy (how many, which
 * product, at what price point) is ChatGPT's educational-scenario
 * design to build on top of this — this function only records the
 * sale once a scenario has already decided one happens, the same
 * division of labour as `applyActivityCompletion()` never deciding
 * whether an answer was correct, only recording the outcome.
 */
export function recordSale(state: BusinessesState, categoryId: BusinessCategoryId, productId: string, quantity: number, now: Date = new Date()): RecordSaleResult {
  const business = state.businesses[categoryId];
  const product = business?.products.find((p) => p.id === productId);
  if (!business || !product || quantity <= 0 || quantity > product.stock) {
    return { state, success: false, revenueMinorUnits: 0 };
  }
  const revenueMinorUnits = product.priceMinorUnits * quantity;
  const sale: BusinessSale = { id: `sale-${now.getTime()}-${Math.round(Math.random() * 1000)}`, productId, quantity, revenueMinorUnits, timestamp: now.toISOString() };
  const updatedBusiness: Business = {
    ...business,
    products: business.products.map((p) => (p.id === productId ? { ...p, stock: p.stock - quantity } : p)),
    sales: [sale, ...business.sales].slice(0, MAX_SALES_HISTORY),
    totalRevenueMinorUnits: business.totalRevenueMinorUnits + revenueMinorUnits,
  };
  return { state: { businesses: { ...state.businesses, [categoryId]: updatedBusiness } }, success: true, revenueMinorUnits };
}

/**
 * Reinvestment — the brief's own word for putting profit back into
 * the business rather than only withdrawing it. Wallet-agnostic like
 * `buyMaterials()`: the caller spends the amount from the real wallet
 * first, then calls this to record it against the business. Pure
 * bookkeeping (it doesn't itself unlock anything) — `computeBusinessLevel`
 * reads `totalRevenueMinorUnits`, which reinvestment doesn't change,
 * so reinvesting is its own, separate signal of growth, not a shortcut
 * to a higher level.
 */
export function reinvest(state: BusinessesState, categoryId: BusinessCategoryId, amountMinorUnits: number): BusinessesState {
  const business = state.businesses[categoryId];
  if (!business || amountMinorUnits <= 0) return state;
  return { businesses: { ...state.businesses, [categoryId]: { ...business, totalReinvestedMinorUnits: business.totalReinvestedMinorUnits + amountMinorUnits } } };
}

/**
 * Defensive validation for a parsed `localStorage` value - the same
 * per-field clamp-or-default convention as
 * `local-progress/use-local-progress.ts`'s `readFromStorage()`, kept
 * here (rather than duplicated in the hook) so it's unit-testable
 * without a browser and reusable if a second storage wrapper ever
 * needs it.
 */
export function validateBusinessesState(raw: unknown): BusinessesState {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return createDefaultBusinessesState();
  const value = raw as Record<string, unknown>;
  const rawBusinesses = value.businesses;
  if (!rawBusinesses || typeof rawBusinesses !== "object" || Array.isArray(rawBusinesses)) return createDefaultBusinessesState();

  const businesses: Partial<Record<BusinessCategoryId, Business>> = {};
  for (const [categoryId, rawBusiness] of Object.entries(rawBusinesses as Record<string, unknown>)) {
    if (!isBusinessCategoryId(categoryId) || !rawBusiness || typeof rawBusiness !== "object") continue;
    const b = rawBusiness as Record<string, unknown>;
    if (typeof b.id !== "string" || typeof b.name !== "string" || typeof b.createdAt !== "string" || Number.isNaN(Date.parse(b.createdAt))) continue;

    const products: BusinessProduct[] = Array.isArray(b.products)
      ? b.products.filter((p: unknown): p is BusinessProduct => {
          if (!p || typeof p !== "object") return false;
          const value = p as Record<string, unknown>;
          return typeof value.id === "string" && typeof value.name === "string"
            && typeof value.materialCostMinorUnits === "number" && Number.isSafeInteger(value.materialCostMinorUnits) && value.materialCostMinorUnits >= 0
            && typeof value.priceMinorUnits === "number" && Number.isSafeInteger(value.priceMinorUnits) && value.priceMinorUnits > 0
            && typeof value.stock === "number" && Number.isSafeInteger(value.stock) && value.stock >= 0;
        })
      : [];

    const sales: BusinessSale[] = Array.isArray(b.sales)
      ? b.sales.filter((s: unknown): s is BusinessSale => {
          if (!s || typeof s !== "object") return false;
          const value = s as Record<string, unknown>;
          return typeof value.id === "string" && typeof value.productId === "string"
            && typeof value.quantity === "number" && Number.isSafeInteger(value.quantity) && value.quantity > 0
            && typeof value.revenueMinorUnits === "number" && Number.isSafeInteger(value.revenueMinorUnits) && value.revenueMinorUnits > 0
            && typeof value.timestamp === "string" && !Number.isNaN(Date.parse(value.timestamp));
        }).slice(0, MAX_SALES_HISTORY)
      : [];

    const nonNegativeInt = (field: unknown) => (typeof field === "number" && Number.isSafeInteger(field) && field >= 0 ? field : 0);

    businesses[categoryId] = {
      id: b.id,
      categoryId,
      name: b.name,
      createdAt: b.createdAt,
      products,
      sales,
      totalRevenueMinorUnits: nonNegativeInt(b.totalRevenueMinorUnits),
      totalExpensesMinorUnits: nonNegativeInt(b.totalExpensesMinorUnits),
      totalReinvestedMinorUnits: nonNegativeInt(b.totalReinvestedMinorUnits),
    };
  }
  return { businesses };
}
