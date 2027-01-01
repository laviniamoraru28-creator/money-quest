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
 * Categories are DATA, not hardcoded scenario content — ChatGPT
 * defines the actual educational business scenarios (what a shop's
 * products/customers look like for an 8-year-old); this file only
 * provides the slots, the generic economics (products, pricing,
 * sales, expenses, reinvestment, progression), the visual
 * customisation state, and the wallet wiring.
 *
 * REVISED 1 Dec 2026: the owner approved five SPECIFIC business
 * identities (see docs/EXPLORER-BUSINESS-SCENARIOS.md) — lemonade
 * stand, bakery/cake shop, flower shop, bracelet-making shop, fruit
 * and vegetable shop — replacing the original five generic category
 * placeholders (food/service/retail/digital/sustainability, never
 * wired to any UI string or shipped to a real child). `validateBusinessesState()`
 * migrates a legacy save under the old keys positionally (see
 * `LEGACY_CATEGORY_MIGRATION`) rather than dropping it, even though no
 * production profile is known to exist yet under the old keys.
 */
export const BUSINESS_CATEGORIES = [
  { id: "lemonade", labelKey: "entrepreneurQuest.businesses.categories.lemonade" },
  { id: "bakery", labelKey: "entrepreneurQuest.businesses.categories.bakery" },
  { id: "flowers", labelKey: "entrepreneurQuest.businesses.categories.flowers" },
  { id: "bracelets", labelKey: "entrepreneurQuest.businesses.categories.bracelets" },
  { id: "produce", labelKey: "entrepreneurQuest.businesses.categories.produce" },
] as const;

export type BusinessCategoryId = (typeof BUSINESS_CATEGORIES)[number]["id"];
const BUSINESS_CATEGORY_IDS = BUSINESS_CATEGORIES.map((c) => c.id);

function isBusinessCategoryId(value: unknown): value is BusinessCategoryId {
  return typeof value === "string" && (BUSINESS_CATEGORY_IDS as string[]).includes(value);
}

/** The original five generic category keys, in their original declared
 * order, mapped positionally onto the five approved shop identities in
 * THEIR declared order above (`BUSINESS_CATEGORIES`) — a bijection, so
 * a legacy save with a business under every old key migrates to a
 * save with a business under every new key, with no collision and no
 * silent drop. The specific pairing is arbitrary (none of the generic
 * labels map semantically onto a specific shop), which is fine: the
 * category id only selects a SLOT, never the child's own business
 * name, so an arbitrary but STABLE and DOCUMENTED pairing is exactly
 * what safe migration needs here — not a "best" mapping, a reproducible
 * one. */
const LEGACY_CATEGORY_MIGRATION: Readonly<Record<string, BusinessCategoryId>> = {
  food: "lemonade",
  service: "bakery",
  retail: "flowers",
  digital: "bracelets",
  sustainability: "produce",
};

/** One product a business sells. Material cost and price are
 * deliberately separate fields (never one "profit margin" number) so
 * a child can see and experiment with the actual arithmetic between
 * them — the same "show the real numbers, never hide them behind a
 * single derived figure" convention the Savings Goal Adventure and
 * the Simulator both already follow. `designId` is a visual choice
 * only (which picture/decoration Work renders for this product) — it
 * has no effect on cost, price or any other economic field. */
export interface BusinessProduct {
  id: string;
  name: string;
  materialCostMinorUnits: number;
  priceMinorUnits: number;
  stock: number;
  designId: string | null;
}

/** At most this many decoration choices per business, and this many
 * characters for a chosen id - numeric guardrails only (bounded
 * `localStorage` growth, same reasoning as MAX_SALES_HISTORY), never
 * a judgement on which decorations are "enough". Work's own catalogue
 * of actual decorations can be much larger or smaller; this just
 * stops an unbounded array. */
export const MAX_DECORATIONS = 12;
const MAX_CUSTOMIZATION_ID_LENGTH = 64;

/**
 * Persistent visual customisation for one business — shop identity,
 * independent of its economics (products/sales/totals above). Every
 * field is an OPAQUE id string Work defines and renders; this module
 * never interprets what "colorway-sunshine" or "sign-wooden" actually
 * look like, only that a choice was made and persists across reloads
 * and band/business switches, same as every other piece of this
 * child's progress.
 */
export interface BusinessVisualCustomization {
  /** The shop's overall colour scheme, e.g. a palette id. Null until
   * the child picks one. */
  colorwayId: string | null;
  /** Decorative choices added to the shop (signs, props, backdrops) -
   * an unordered set of ids, capped at MAX_DECORATIONS. */
  decorationIds: string[];
  /** Configurable shop layout/identity choices keyed by Work's own
   * slot names (e.g. `{"sign": "wooden-sign", "counter": "blue-counter"}`) -
   * deliberately a generic string→string map rather than named fields,
   * so Work can add a new customisable slot without a schema change
   * here. */
  shopConfiguration: Record<string, string>;
}

export function createDefaultVisualCustomization(): BusinessVisualCustomization {
  return { colorwayId: null, decorationIds: [], shopConfiguration: {} };
}

/** A bounded, most-recent-first log of sales — same shape and same
 * "recent window, not full history" convention as
 * `local-progress/state.ts`'s `WalletTransaction`, for the same
 * reason (bounded `localStorage` growth). */
export const MAX_SALES_HISTORY = 20;

/** Bounded history of recently-applied client action ids, used only to
 * detect an immediate duplicate submission (a rapid double-tap firing
 * two calls for what the UI intended as one purchase/sale) - see
 * `hasRecentAction`/`withRecordedAction` below. 8 is far more than any
 * legitimate burst of distinct actions between two renders, so it
 * never mistakes two real, separate purchases for a duplicate. */
export const MAX_RECENT_ACTION_IDS = 8;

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
  /** Persistent visual identity - see BusinessVisualCustomization. */
  visual: BusinessVisualCustomization;
  /** Most-recent-first, capped at MAX_RECENT_ACTION_IDS - see
   * `hasRecentAction`/`withRecordedAction`. */
  recentActionIds: string[];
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

export function availableReinvestmentMinorUnits(business: Business): number {
  return Math.max(0, computeProfitMinorUnits(business) - business.totalReinvestedMinorUnits);
}

/**
 * True when a business genuinely cannot restock anything right now -
 * every defined product is both out of stock AND unaffordable at the
 * child's current real wallet balance - the "zero-wallet deadlock"
 * EXPLORER-BUSINESS-SCENARIOS.md warns about. This never blocks
 * LEARNING (certificates/completion never read wallet, business
 * revenue, or business level - see isCertificateEligible /
 * isEntrepreneurCurriculumComplete, which only ever read completed
 * activity/stage/mission ids), only the ability to transact in THIS
 * business right now. It is a pure read used to decide whether to
 * show a "try it free" / "earn more first" prompt instead of a dead
 * buy button - never itself a reward, grant, or balance change, so it
 * cannot be a reward-farming vector. A business with no products
 * defined yet isn't "stuck" (there's nothing to restock), so it
 * reads false - that's the "add a product" step, not this one.
 */
export function isBusinessStuck(business: Pick<Business, "products">, walletBalanceMinorUnits: number): boolean {
  if (business.products.length === 0) return false;
  return business.products.every((p) => p.stock === 0 && p.materialCostMinorUnits > walletBalanceMinorUnits);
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
    visual: createDefaultVisualCustomization(),
    recentActionIds: [],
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
    designId: null,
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

function isValidCustomizationId(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= MAX_CUSTOMIZATION_ID_LENGTH;
}

/** Sets a product's visual design choice - purely cosmetic, no effect
 * on cost/price/stock. `designId: null` clears it back to Work's
 * default rendering. */
export function setProductDesign(state: BusinessesState, categoryId: BusinessCategoryId, productId: string, designId: string | null): BusinessesState {
  const business = state.businesses[categoryId];
  if (!business || !business.products.some((p) => p.id === productId)) return state;
  if (designId !== null && !isValidCustomizationId(designId)) return state;
  return {
    businesses: {
      ...state.businesses,
      [categoryId]: { ...business, products: business.products.map((p) => (p.id === productId ? { ...p, designId } : p)) },
    },
  };
}

/** Sets the shop's overall colour scheme. `colorwayId: null` clears it
 * back to Work's default. */
export function setBusinessColorway(state: BusinessesState, categoryId: BusinessCategoryId, colorwayId: string | null): BusinessesState {
  const business = state.businesses[categoryId];
  if (!business) return state;
  if (colorwayId !== null && !isValidCustomizationId(colorwayId)) return state;
  return { businesses: { ...state.businesses, [categoryId]: { ...business, visual: { ...business.visual, colorwayId } } } };
}

/** Adds a decoration choice, capped at MAX_DECORATIONS and de-duplicated -
 * picking an already-chosen decoration again is a harmless no-op, the
 * same idempotent convention as `createBusiness()`/`awardBadge()`
 * elsewhere in this codebase. */
export function addBusinessDecoration(state: BusinessesState, categoryId: BusinessCategoryId, decorationId: string): BusinessesState {
  const business = state.businesses[categoryId];
  if (!business || !isValidCustomizationId(decorationId)) return state;
  if (business.visual.decorationIds.includes(decorationId)) return state;
  if (business.visual.decorationIds.length >= MAX_DECORATIONS) return state;
  return {
    businesses: {
      ...state.businesses,
      [categoryId]: { ...business, visual: { ...business.visual, decorationIds: [...business.visual.decorationIds, decorationId] } },
    },
  };
}

export function removeBusinessDecoration(state: BusinessesState, categoryId: BusinessCategoryId, decorationId: string): BusinessesState {
  const business = state.businesses[categoryId];
  if (!business) return state;
  return {
    businesses: {
      ...state.businesses,
      [categoryId]: { ...business, visual: { ...business.visual, decorationIds: business.visual.decorationIds.filter((id) => id !== decorationId) } },
    },
  };
}

/** Sets one configurable shop-layout slot (e.g. `"sign"`, `"counter"`) to
 * a chosen option id. `optionId: null` clears that slot back to Work's
 * default rendering for it. Slot names are Work's own, not validated
 * here beyond a sane length - this module stores the choice, it never
 * decides which slots exist. */
export function setShopConfiguration(state: BusinessesState, categoryId: BusinessCategoryId, slot: string, optionId: string | null): BusinessesState {
  const business = state.businesses[categoryId];
  if (!business || !isValidCustomizationId(slot)) return state;
  if (optionId !== null && !isValidCustomizationId(optionId)) return state;
  const shopConfiguration = { ...business.visual.shopConfiguration };
  if (optionId === null) delete shopConfiguration[slot];
  else shopConfiguration[slot] = optionId;
  return { businesses: { ...state.businesses, [categoryId]: { ...business, visual: { ...business.visual, shopConfiguration } } } };
}

/**
 * True if `actionId` was one of the last MAX_RECENT_ACTION_IDS actions
 * already applied to this business. Callers (the hook layer) pass a
 * stable client-generated id per distinct purchase/sale attempt (e.g.
 * one made when a confirm button first renders, reused if that exact
 * tap is resubmitted) so a rapid double-tap - two separate calls for
 * what the UI intended as a single action - can be recognised and
 * no-opped here, at the one place both calls are guaranteed to pass
 * through, rather than relying on the UI debouncing itself correctly.
 */
export function hasRecentAction(business: Business, actionId: string): boolean {
  return business.recentActionIds.includes(actionId);
}

function withRecordedAction(business: Business, actionId: string | null | undefined): string[] {
  if (!actionId) return business.recentActionIds;
  return [actionId, ...business.recentActionIds].slice(0, MAX_RECENT_ACTION_IDS);
}

/**
 * Zero-wallet, zero-persistence previews of what buying/selling a
 * given quantity would cost or earn - for Work to build a "free
 * practice" mode on top of (see EXPLORER-BUSINESS-SCENARIOS.md: a
 * child should be able to try pricing/making/serving a sample without
 * spending real wallet coins, especially while their wallet is empty
 * or their business has no stock). These never touch `BusinessesState`
 * or the wallet at all - they're pure arithmetic over a product, not
 * even reading `BusinessesState` - so calling them any number of
 * times, for any child, has no persisted effect whatsoever and cannot
 * be a reward-farming vector.
 */
export function previewMaterialCost(product: Pick<BusinessProduct, "materialCostMinorUnits">, quantity: number): number {
  return quantity > 0 ? product.materialCostMinorUnits * quantity : 0;
}

export function previewSaleRevenue(product: Pick<BusinessProduct, "priceMinorUnits">, quantity: number): number {
  return quantity > 0 ? product.priceMinorUnits * quantity : 0;
}

export interface BuyMaterialsResult {
  state: BusinessesState;
  success: boolean;
  totalCostMinorUnits: number;
  /** True only when this call was recognised as a duplicate of an
   * already-applied `actionId` and was therefore a safe no-op -
   * `success` is still true (the child's tap "worked", it just wasn't
   * charged a second time), so the caller can show the same
   * confirmation it would for a fresh purchase. */
  duplicate?: boolean;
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
 *
 * `actionId` is optional (older callers/tests keep working unchanged)
 * but when given and already recent for this business, this is a
 * guaranteed no-op - see `hasRecentAction`'s doc comment.
 */
export function buyMaterials(state: BusinessesState, categoryId: BusinessCategoryId, productId: string, quantity: number, actionId?: string | null): BuyMaterialsResult {
  const business = state.businesses[categoryId];
  const product = business?.products.find((p) => p.id === productId);
  if (!business || !product || quantity <= 0) return { state, success: false, totalCostMinorUnits: 0 };
  if (actionId && hasRecentAction(business, actionId)) return { state, success: true, totalCostMinorUnits: 0, duplicate: true };
  const totalCostMinorUnits = product.materialCostMinorUnits * quantity;
  const updatedBusiness: Business = {
    ...business,
    products: business.products.map((p) => (p.id === productId ? { ...p, stock: p.stock + quantity } : p)),
    totalExpensesMinorUnits: business.totalExpensesMinorUnits + totalCostMinorUnits,
    recentActionIds: withRecordedAction(business, actionId),
  };
  return { state: { businesses: { ...state.businesses, [categoryId]: updatedBusiness } }, success: true, totalCostMinorUnits };
}

export interface RecordSaleResult {
  state: BusinessesState;
  success: boolean;
  revenueMinorUnits: number;
  /** See `BuyMaterialsResult.duplicate`. */
  duplicate?: boolean;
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
 *
 * `actionId` is optional for the same reason and with the same
 * no-op-on-repeat behaviour as `buyMaterials` above.
 */
export function recordSale(state: BusinessesState, categoryId: BusinessCategoryId, productId: string, quantity: number, now: Date = new Date(), actionId?: string | null): RecordSaleResult {
  const business = state.businesses[categoryId];
  const product = business?.products.find((p) => p.id === productId);
  if (!business || !product || quantity <= 0 || quantity > product.stock) {
    return { state, success: false, revenueMinorUnits: 0 };
  }
  if (actionId && hasRecentAction(business, actionId)) return { state, success: true, revenueMinorUnits: 0, duplicate: true };
  const revenueMinorUnits = product.priceMinorUnits * quantity;
  const sale: BusinessSale = { id: `sale-${now.getTime()}-${Math.round(Math.random() * 1000)}`, productId, quantity, revenueMinorUnits, timestamp: now.toISOString() };
  const updatedBusiness: Business = {
    ...business,
    products: business.products.map((p) => (p.id === productId ? { ...p, stock: p.stock - quantity } : p)),
    sales: [sale, ...business.sales].slice(0, MAX_SALES_HISTORY),
    totalRevenueMinorUnits: business.totalRevenueMinorUnits + revenueMinorUnits,
    recentActionIds: withRecordedAction(business, actionId),
  };
  return { state: { businesses: { ...state.businesses, [categoryId]: updatedBusiness } }, success: true, revenueMinorUnits };
}

/**
 * Reinvestment — the brief's own word for putting profit back into
 * the business rather than only withdrawing it. Wallet-agnostic like
 * `buyMaterials()`: the caller previews this update, spends from the
 * real wallet, then persists only after a successful spend. Pure
 * bookkeeping (it doesn't itself unlock anything) — `computeBusinessLevel`
 * reads `totalRevenueMinorUnits`, which reinvestment doesn't change,
 * so reinvesting is its own, separate signal of growth, not a shortcut
 * to a higher level.
 */
export function reinvest(state: BusinessesState, categoryId: BusinessCategoryId, amountMinorUnits: number): BusinessesState {
  const business = state.businesses[categoryId];
  if (!business || !Number.isSafeInteger(amountMinorUnits) || amountMinorUnits <= 0
      || amountMinorUnits > availableReinvestmentMinorUnits(business)) return state;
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
/** Resolves a raw stored key to today's canonical category id: a
 * direct match passes through; a legacy key (food/service/retail/
 * digital/sustainability) migrates via LEGACY_CATEGORY_MIGRATION;
 * anything else is unknown and dropped by the caller. A direct match
 * under the new id always wins over a legacy key that would migrate
 * to the same slot (handled by the two-pass resolution in
 * `validateBusinessesState` below), so a save can never lose a
 * genuinely new-shape business to a stale legacy one. */
function resolveCategoryId(rawKey: string): BusinessCategoryId | null {
  if (isBusinessCategoryId(rawKey)) return rawKey;
  const migrated = LEGACY_CATEGORY_MIGRATION[rawKey];
  return migrated ?? null;
}

export function validateBusinessesState(raw: unknown): BusinessesState {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return createDefaultBusinessesState();
  const value = raw as Record<string, unknown>;
  const rawBusinesses = value.businesses;
  if (!rawBusinesses || typeof rawBusinesses !== "object" || Array.isArray(rawBusinesses)) return createDefaultBusinessesState();

  // Two passes so a direct match under a NEW category id always wins
  // over a legacy key that would migrate to the same slot (see
  // resolveCategoryId's own doc comment) - never resolved by raw
  // object-key iteration order, which JSON gives no guarantee about.
  const rawEntries = Object.entries(rawBusinesses as Record<string, unknown>);
  const resolved = new Map<BusinessCategoryId, unknown>();
  for (const [rawKey, rawBusiness] of rawEntries) {
    if (!isBusinessCategoryId(rawKey)) continue;
    resolved.set(rawKey, rawBusiness);
  }
  for (const [rawKey, rawBusiness] of rawEntries) {
    if (isBusinessCategoryId(rawKey)) continue;
    const migrated = resolveCategoryId(rawKey);
    if (migrated && !resolved.has(migrated)) resolved.set(migrated, rawBusiness);
  }

  const businesses: Partial<Record<BusinessCategoryId, Business>> = {};
  for (const [categoryId, rawBusiness] of resolved) {
    if (!rawBusiness || typeof rawBusiness !== "object") continue;
    const b = rawBusiness as Record<string, unknown>;
    if (typeof b.id !== "string" || typeof b.name !== "string" || typeof b.createdAt !== "string" || Number.isNaN(Date.parse(b.createdAt))) continue;

    const products: BusinessProduct[] = Array.isArray(b.products)
      ? b.products.filter((p: unknown): p is Record<string, unknown> => {
          if (!p || typeof p !== "object") return false;
          const value = p as Record<string, unknown>;
          return typeof value.id === "string" && typeof value.name === "string"
            && typeof value.materialCostMinorUnits === "number" && Number.isSafeInteger(value.materialCostMinorUnits) && value.materialCostMinorUnits >= 0
            && typeof value.priceMinorUnits === "number" && Number.isSafeInteger(value.priceMinorUnits) && value.priceMinorUnits > 0
            && typeof value.stock === "number" && Number.isSafeInteger(value.stock) && value.stock >= 0;
        }).map((value): BusinessProduct => ({
          id: value.id as string,
          name: value.name as string,
          materialCostMinorUnits: value.materialCostMinorUnits as number,
          priceMinorUnits: value.priceMinorUnits as number,
          stock: value.stock as number,
          // A product saved before designId existed gets null, the
          // same "field missing -> safe default" migration every other
          // field in this codebase follows - never a crash, never a
          // dropped product.
          designId: isValidCustomizationId(value.designId) ? value.designId : null,
        }))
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

    const rawVisual = b.visual && typeof b.visual === "object" && !Array.isArray(b.visual) ? b.visual as Record<string, unknown> : {};
    const decorationIds = Array.isArray(rawVisual.decorationIds)
      ? rawVisual.decorationIds.filter(isValidCustomizationId).slice(0, MAX_DECORATIONS)
      : [];
    const rawShopConfiguration = rawVisual.shopConfiguration && typeof rawVisual.shopConfiguration === "object" && !Array.isArray(rawVisual.shopConfiguration)
      ? rawVisual.shopConfiguration as Record<string, unknown>
      : {};
    const shopConfiguration: Record<string, string> = {};
    for (const [slot, option] of Object.entries(rawShopConfiguration)) {
      if (isValidCustomizationId(slot) && isValidCustomizationId(option)) shopConfiguration[slot] = option;
    }
    const visual: BusinessVisualCustomization = {
      colorwayId: isValidCustomizationId(rawVisual.colorwayId) ? rawVisual.colorwayId : null,
      decorationIds,
      shopConfiguration,
    };

    // Missing/corrupted on a save from before this field existed - an
    // empty history is always safe (nothing is remembered as "recent",
    // so the very next action just can't be mistaken for a duplicate
    // of one from a previous session).
    const recentActionIds = Array.isArray(b.recentActionIds)
      ? b.recentActionIds.filter((id): id is string => typeof id === "string").slice(0, MAX_RECENT_ACTION_IDS)
      : [];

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
      visual,
      recentActionIds,
    };
  }
  return { businesses };
}
