"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocalProgress } from "@/lib/local-progress/use-local-progress";
import { readBandScopedSlice, toBandScopedPayload } from "@/lib/band-scoped-storage";
import type { AgeBand } from "@/types/database.types";
import {
  createDefaultBusinessesState,
  validateBusinessesState,
  createBusiness as createBusinessPure,
  renameBusiness as renameBusinessPure,
  addProduct as addProductPure,
  setProductPrice as setProductPricePure,
  setProductDesign as setProductDesignPure,
  setBusinessColorway as setBusinessColorwayPure,
  addBusinessDecoration as addBusinessDecorationPure,
  removeBusinessDecoration as removeBusinessDecorationPure,
  setShopConfiguration as setShopConfigurationPure,
  buyMaterials as buyMaterialsPure,
  recordSale as recordSalePure,
  reinvest as reinvestPure,
  computeBusinessLevel,
  computeProfitMinorUnits,
  isBusinessStuck as isBusinessStuckPure,
  previewMaterialCost,
  previewSaleRevenue,
  type BusinessesState,
  type BusinessCategoryId,
} from "./businesses";

/**
 * The persistence + wallet-integration layer for the five persistent
 * Explorer businesses (see businesses.ts for the pure logic this
 * wraps). Same three-part shape as every other state hook in this
 * codebase (use-local-progress.ts, use-entrepreneur-quest.ts,
 * use-leadership-quest.ts): a storage key, a read/write pair using
 * the shared band-scoped-storage.ts pattern, and a thin React hook.
 *
 * Deliberately its OWN storage key, separate from
 * `moneyquest_entrepreneur_quest_v1` (the existing singleton-business
 * curriculum state) — a bug in this newer, less-exercised code must
 * never be able to corrupt the already-shipped EQ curriculum's save,
 * matching why use-entrepreneur-quest.ts itself is already split from
 * use-local-progress.ts for the same reason.
 */
const STORAGE_KEY = "moneyquest_explorer_businesses_v1";

function mergeDefaults(defaults: BusinessesState, parsed: unknown): BusinessesState {
  return validateBusinessesState(parsed ?? defaults);
}

function readFromStorage(band: AgeBand | null): BusinessesState {
  if (typeof window === "undefined") return createDefaultBusinessesState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return readBandScopedSlice(parsed, band, createDefaultBusinessesState, mergeDefaults);
  } catch {
    return createDefaultBusinessesState();
  }
}

function writeToStorage(band: AgeBand | null, state: BusinessesState): void {
  if (typeof window === "undefined" || !band) return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(toBandScopedPayload(parsed, band, state)));
    window.dispatchEvent(new CustomEvent(STORAGE_KEY, { detail: { band, state } }));
  } catch {
    // Storage can fail (private browsing, quota exceeded, disabled
    // entirely) - keep working in-memory for the rest of the session,
    // matching every other hook here.
  }
}

export function useExplorerBusinesses() {
  const { state: progress, isLoaded: progressLoaded, earnToWallet, spendFromWallet, recordLastActivity } = useLocalProgress();
  const band = progress.ageBand;
  const [state, setState] = useState<BusinessesState>(createDefaultBusinessesState());
  const latestState = useRef(state);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!progressLoaded) return;
    const loaded = readFromStorage(band);
    latestState.current = loaded;
    setState(loaded);
    setIsLoaded(true);
  }, [band, progressLoaded]);

  useEffect(() => {
    const sync = (event: Event) => {
      const detail = (event as CustomEvent<{ band: AgeBand; state: BusinessesState }>).detail;
      if (detail.band !== band) return;
      latestState.current = detail.state;
      setState(detail.state);
    };
    window.addEventListener(STORAGE_KEY, sync);
    return () => window.removeEventListener(STORAGE_KEY, sync);
  }, [band]);

  const persist = useCallback(
    (next: BusinessesState) => {
      latestState.current = next;
      setState(next);
      writeToStorage(band, next);
    },
    [band]
  );

  const createBusiness = useCallback(
    (categoryId: BusinessCategoryId, name: string) => {
      persist(createBusinessPure(state, categoryId, name));
    },
    [state, persist]
  );

  const renameBusiness = useCallback(
    (categoryId: BusinessCategoryId, name: string) => {
      persist(renameBusinessPure(state, categoryId, name));
    },
    [state, persist]
  );

  const addProduct = useCallback(
    (categoryId: BusinessCategoryId, product: { name: string; materialCostMinorUnits: number; priceMinorUnits: number }) => {
      if (!band) return { success: false };
      const result = addProductPure(state, categoryId, band, product);
      persist(result.state);
      return { success: result.success };
    },
    [state, band, persist]
  );

  const setProductPrice = useCallback(
    (categoryId: BusinessCategoryId, productId: string, priceMinorUnits: number) => {
      persist(setProductPricePure(state, categoryId, productId, priceMinorUnits));
    },
    [state, persist]
  );

  /** Visual customisation - purely cosmetic, no wallet effect, so
   * these are plain persisted setters like renameBusiness() above,
   * not wallet-composed actions like buyMaterials()/sellProduct()
   * below. */
  const setProductDesign = useCallback(
    (categoryId: BusinessCategoryId, productId: string, designId: string | null) => {
      persist(setProductDesignPure(state, categoryId, productId, designId));
    },
    [state, persist]
  );

  const setBusinessColorway = useCallback(
    (categoryId: BusinessCategoryId, colorwayId: string | null) => {
      persist(setBusinessColorwayPure(state, categoryId, colorwayId));
    },
    [state, persist]
  );

  const addBusinessDecoration = useCallback(
    (categoryId: BusinessCategoryId, decorationId: string) => {
      persist(addBusinessDecorationPure(state, categoryId, decorationId));
    },
    [state, persist]
  );

  const removeBusinessDecoration = useCallback(
    (categoryId: BusinessCategoryId, decorationId: string) => {
      persist(removeBusinessDecorationPure(state, categoryId, decorationId));
    },
    [state, persist]
  );

  const setShopConfiguration = useCallback(
    (categoryId: BusinessCategoryId, slot: string, optionId: string | null) => {
      persist(setShopConfigurationPure(state, categoryId, slot, optionId));
    },
    [state, persist]
  );

  /** The one real-wallet-touching purchase path: spends from the
   * actual wallet FIRST (so an insufficient-funds business purchase
   * can never leave the wallet and the business ledger disagreeing),
   * only applying the business-side stock/expense update if that
   * spend actually succeeds.
   *
   * `actionId` is an optional, caller-generated id for this specific
   * purchase attempt (stable across a retry/resubmission of the exact
   * same tap, distinct for every separate purchase) - pass it so a
   * rapid double-tap is recognised as the same action and only
   * charged once, rather than spending the wallet twice. See
   * `hasRecentAction` in businesses.ts. Omitting it keeps the old,
   * non-deduplicated behaviour. */
  const buyMaterials = useCallback(
    (categoryId: BusinessCategoryId, productId: string, quantity: number, actionId?: string | null) => {
      const preview = buyMaterialsPure(state, categoryId, productId, quantity, actionId);
      if (!preview.success) return { success: false };
      if (preview.duplicate) return { success: true, duplicate: true };
      const spend = spendFromWallet(preview.totalCostMinorUnits, "wallet.tx.businessMaterials");
      if (!spend.success) return { success: false };
      persist(preview.state);
      if (band) recordLastActivity("entrepreneur", `business:${categoryId}`);
      return { success: true };
    },
    [state, band, spendFromWallet, recordLastActivity, persist]
  );

  /** The one real-wallet-touching revenue path: records the sale
   * first (so the business ledger is the source of truth for how
   * much was actually sold), then credits the exact same amount to
   * the real wallet - same amount, same transaction description
   * convention as everywhere else in the wallet. `actionId` is the
   * same per-attempt dedup id as `buyMaterials` above. */
  const sellProduct = useCallback(
    (categoryId: BusinessCategoryId, productId: string, quantity: number, actionId?: string | null) => {
      const result = recordSalePure(state, categoryId, productId, quantity, new Date(), actionId);
      if (!result.success) return { success: false };
      if (result.duplicate) return { success: true, duplicate: true };
      persist(result.state);
      earnToWallet(result.revenueMinorUnits, "wallet.tx.businessSale");
      if (band) recordLastActivity("entrepreneur", `business:${categoryId}`);
      return { success: true };
    },
    [state, band, earnToWallet, recordLastActivity, persist]
  );

  /** Reinvestment: spends from the real wallet, then records it
   * against the business - same spend-first-then-record ordering as
   * buyMaterials, for the same reason. */
  const reinvestInBusiness = useCallback(
    (categoryId: BusinessCategoryId, amountMinorUnits: number) => {
      // Read the result of the previous action even before React renders again.
      const current = latestState.current;
      const next = reinvestPure(current, categoryId, amountMinorUnits);
      if (next === current) return { success: false };
      const spend = spendFromWallet(amountMinorUnits, "wallet.tx.businessReinvestment");
      if (!spend.success) return { success: false };
      persist(next);
      if (band) recordLastActivity("entrepreneur", `business:${categoryId}`);
      return { success: true };
    },
    [band, spendFromWallet, recordLastActivity, persist]
  );

  /** Whether `categoryId`'s business cannot restock anything right
   * now at the child's actual wallet balance - see `isBusinessStuck`
   * in businesses.ts for exactly what this does and doesn't mean.
   * Work uses this to decide when to offer free practice / point the
   * child at other ways to earn, never to change any balance itself. */
  const isBusinessStuck = useCallback(
    (categoryId: BusinessCategoryId) => {
      const business = state.businesses[categoryId];
      if (!business) return false;
      return isBusinessStuckPure(business, progress.walletBalanceMinorUnits);
    },
    [state, progress.walletBalanceMinorUnits]
  );

  return {
    state,
    isLoaded: isLoaded && progressLoaded,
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
    sellProduct,
    reinvestInBusiness,
    computeBusinessLevel,
    computeProfitMinorUnits,
    isBusinessStuck,
    /** Free, zero-persistence economics previews - see
     * `previewMaterialCost`/`previewSaleRevenue` in businesses.ts for
     * the "free practice" rationale. Re-exported here (rather than
     * importing businesses.ts directly in UI code) so Work has one
     * place to get every business operation, real or preview. */
    previewMaterialCost,
    previewSaleRevenue,
  };
}
