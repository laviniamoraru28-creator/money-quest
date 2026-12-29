"use client";

import { useCallback, useEffect, useState } from "react";
import {
  createDefaultState,
  applyActivityCompletion,
  createGoal as createGoalPure,
  contributeToGoal as contributeToGoalPure,
  withdrawFromGoal as withdrawFromGoalPure,
  removeGoal as removeGoalPure,
  awardBadge as awardBadgePure,
  recordThreeQuestCompletion as recordThreeQuestCompletionPure,
  recordLastActivity as recordLastActivityPure,
  getLastActivity,
  earnToWallet as earnToWalletPure,
  spendFromWallet as spendFromWalletPure,
  computeLevel,
  MAX_TRANSACTION_HISTORY,
  type LocalProgressState,
  type WalletTransaction,
  type LastActivity,
} from "./state";
import type { AgeBand, Quest } from "@/types/database.types";

/**
 * The ONLY place `window.localStorage` is touched directly — every
 * other file works with the pure `LocalProgressState` shape from
 * state.ts. Per the privacy-first redesign
 * (docs/data-flow-inventory-pre-redesign.md): this data never leaves
 * the device. There is no network call anywhere in this file.
 */
const STORAGE_KEY = "moneyquest_local_progress_v1";
// Keep the current visit usable when browser storage is blocked.
let memoryState = createDefaultState();

/** Exported for `scripts/test-local-progress-migration.ts` only - the
 * one place outside this module that needs to drive the real
 * migration/validation logic against a mocked `window.localStorage`
 * without a browser, to prove old saved blobs upgrade safely. No
 * runtime code outside this file should import it; use the
 * `useLocalProgress()` hook instead. */
export function readFromStorage(): LocalProgressState {
  if (typeof window === "undefined") return createDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return memoryState;
    const next = { ...createDefaultState(), ...parsed };
    next.certificateQuestCount = parsed.certificateQuestCount === 4 ? 4 : 3;
    if (![null,"explorer","builder","strategist"].includes(next.ageBand)) next.ageBand = null;
    if (typeof next.currencyCode !== "string" || !/^[A-Z]{3}$/.test(next.currencyCode)) next.currencyCode = "GBP";
    for (const field of ["xpTotal","walletBalanceMinorUnits"] as const) if (!Number.isSafeInteger(next[field]) || next[field] < 0) next[field] = 0;
    next.completedActivityIds = Array.isArray(next.completedActivityIds) ? next.completedActivityIds.filter((id: unknown) => typeof id === "string") : [];
    next.earnedBadgeIds = Array.isArray(next.earnedBadgeIds) ? next.earnedBadgeIds.filter((id: unknown) => typeof id === "string") : [];
    const dates = next.certificateCompletionDates;
    next.certificateCompletionDates = dates && typeof dates === "object" && !Array.isArray(dates)
      ? Object.fromEntries(Object.entries(dates).filter(([key,value]) => ["explorer","builder","strategist"].includes(key) && typeof value === "string" && !Number.isNaN(Date.parse(value))))
      : {};
    const threeQuestDates = next.threeQuestCertificateDates;
    next.threeQuestCertificateDates = threeQuestDates && typeof threeQuestDates === "object" && !Array.isArray(threeQuestDates)
      ? Object.fromEntries(Object.entries(threeQuestDates).filter(([key,value]) => ["explorer","builder","strategist"].includes(key) && typeof value === "string" && !Number.isNaN(Date.parse(value))))
      : {};
    next.goals = Array.isArray(next.goals) ? next.goals.filter((goal: unknown) => {
      if (!goal || typeof goal !== "object") return false;
      const value=goal as Record<string,unknown>;
      return typeof value.id === "string" && typeof value.name === "string" && typeof value.targetMinorUnits === "number" && Number.isSafeInteger(value.targetMinorUnits) && value.targetMinorUnits > 0 && typeof value.currentMinorUnits === "number" && Number.isSafeInteger(value.currentMinorUnits) && value.currentMinorUnits >= 0 && (value.achievedAt === null || typeof value.achievedAt === "string");
    }) : [];
    for (const field of ["walletEarnedTotalMinorUnits","walletSpentTotalMinorUnits"] as const) if (!Number.isSafeInteger(next[field]) || next[field] < 0) next[field] = 0;
    next.transactions = Array.isArray(next.transactions) ? next.transactions.filter((tx: unknown): tx is WalletTransaction => {
      if (!tx || typeof tx !== "object") return false;
      const value = tx as Record<string, unknown>;
      return typeof value.id === "string" && (value.kind === "earn" || value.kind === "spend")
        && typeof value.amountMinorUnits === "number" && Number.isSafeInteger(value.amountMinorUnits) && value.amountMinorUnits > 0
        && typeof value.descriptionKey === "string" && typeof value.timestamp === "string" && !Number.isNaN(Date.parse(value.timestamp));
    }).slice(0, MAX_TRANSACTION_HISTORY) : [];
    function isValidLastActivity(value: unknown): value is LastActivity {
      if (!value || typeof value !== "object" || Array.isArray(value)) return false;
      const candidate = value as Record<string, unknown>;
      return ["money","entrepreneur","leadership","ai"].includes(candidate.quest as string)
        && typeof candidate.activityId === "string"
        && typeof candidate.timestamp === "string"
        && !Number.isNaN(Date.parse(candidate.timestamp as string));
    }
    // Migrates the pre-this-release single global `lastActivity` field
    // (if present in an older saved blob) into today's per-band shape,
    // attributing it to whichever band was active at the time it was
    // written - never silently discarded, per this file's own
    // migration convention.
    const legacyLastActivity = (parsed as Record<string, unknown>).lastActivity;
    const parsedLastActivityByBand = (parsed as Record<string, unknown>).lastActivityByBand;
    const rawLastActivityByBand = parsedLastActivityByBand && typeof parsedLastActivityByBand === "object" && !Array.isArray(parsedLastActivityByBand)
      ? parsedLastActivityByBand as Record<string, unknown>
      : (next.ageBand && isValidLastActivity(legacyLastActivity) ? { [next.ageBand]: legacyLastActivity } : {});
    next.lastActivityByBand = Object.fromEntries(
      Object.entries(rawLastActivityByBand).filter(([band, value]) => ["explorer","builder","strategist"].includes(band) && isValidLastActivity(value))
    );
    memoryState = next;
    return next;
  } catch {
    return memoryState;
  }
}

function writeToStorage(state: LocalProgressState): void {
  if (typeof window === "undefined") return;
  memoryState = state;
  window.dispatchEvent(new CustomEvent("moneyquest-progress", {detail: state}));
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can fail (private browsing, quota exceeded, disabled
    // entirely) — the app should keep working in-memory for the rest
    // of the session rather than throw, even though progress won't
    // persist across a reload in that case.
  }
}

function dispatchWalletMove(kind: "earn" | "spend", amount: number, currency: string): void {
  if (typeof window === "undefined" || !Number.isSafeInteger(amount) || amount <= 0) return;
  window.dispatchEvent(new CustomEvent("moneyquest-wallet-move", { detail: { kind, amount, currency } }));
}

export function resetLocalProgress(): LocalProgressState {
  const fresh = createDefaultState();
  if (typeof window !== "undefined") {
    for (const key of ["money-quest-discovery-v1", "moneyquest_labs_v1", "moneyquest_entrepreneur_quest_v1", "moneyquest_leadership_quest_v1", "moneyquest_real_life_quests_v1"]) {
      try { window.localStorage.removeItem(key); } catch {}
    }
  }
  writeToStorage(fresh);
  return fresh;
}

/**
 * The one hook every child-facing page uses to read and update
 * progress — replaces every Supabase query/Server Action the old
 * architecture used for XP, wallet, goals, and badges. `isLoaded`
 * exists because `localStorage` is only available after mount (the
 * server-rendered HTML can't know its contents) — pages should treat
 * the pre-load render as "we don't know yet," not "empty," to avoid a
 * flash of a fresh-looking state before the real saved data loads.
 */
export function useLocalProgress() {
  const [state, setState] = useState<LocalProgressState>(createDefaultState());
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setState(readFromStorage());
    setIsLoaded(true);
    const sync = (event: Event) => setState(event instanceof CustomEvent ? event.detail : readFromStorage());
    const syncStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) setState(readFromStorage());
    };
    window.addEventListener("moneyquest-progress", sync);
    window.addEventListener("storage", syncStorage);
    return () => {window.removeEventListener("moneyquest-progress", sync);window.removeEventListener("storage", syncStorage)};
  }, []);

  const persist = useCallback((next: LocalProgressState) => {
    setState(next);
    writeToStorage(next);
  }, []);

  const setAgeBand = useCallback(
    (ageBand: LocalProgressState["ageBand"]) => {
      persist({ ...readFromStorage(), ageBand });
    },
    [persist]
  );

  const setCurrencyCode = useCallback(
    (currencyCode: string) => {
      persist({ ...readFromStorage(), currencyCode });
    },
    [persist]
  );

  const completeActivity = useCallback(
    (activityId: string, wasCorrect: boolean, xpReward: number, coinRewardMinorUnits: number, options?: { inlineReward?: boolean; quest?: Quest }) => {
      const result = applyActivityCompletion(readFromStorage(), activityId, wasCorrect, xpReward, coinRewardMinorUnits, new Date(), options?.quest);
      persist(result.state);
      if (!options?.inlineReward && typeof window !== "undefined") {
        if (result.coinsAwarded > 0) window.dispatchEvent(new CustomEvent("moneyquest-coin-award", { detail: { amount: result.coinsAwarded, currency: state.currencyCode } }));
        if (result.xpAwarded > 0) window.dispatchEvent(new CustomEvent("moneyquest-star-award", { detail: { amount: result.xpAwarded } }));
      }
      return result;
    },
    [state, persist]
  );

  /** For quests with their own completion state (Entrepreneur Quest,
   * Leadership Quest) that don't route through `completeActivity` -
   * their own hooks call this alongside their own completion call so
   * `lastActivity` still spans all 4 Quests from one shared field. */
  const recordLastActivity = useCallback(
    (quest: Quest, activityId: string) => {
      persist(recordLastActivityPure(readFromStorage(), quest, activityId));
    },
    [persist]
  );

  const createGoal = useCallback(
    (name: string, targetMinorUnits: number) => {
      persist(createGoalPure(readFromStorage(), name, targetMinorUnits));
    },
    [persist]
  );

  const contributeToGoal = useCallback(
    (goalId: string, amountMinorUnits: number) => {
      const before = readFromStorage();
      const result = contributeToGoalPure(before, goalId, amountMinorUnits);
      persist(result.state);
      if (result.success) dispatchWalletMove("spend", amountMinorUnits, before.currencyCode);
      return result;
    },
    [persist]
  );

  const withdrawFromGoal = useCallback(
    (goalId: string, amountMinorUnits: number) => {
      const before = readFromStorage();
      const result = withdrawFromGoalPure(before, goalId, amountMinorUnits);
      persist(result.state);
      if (result.success) dispatchWalletMove("earn", amountMinorUnits, before.currencyCode);
      return result;
    },
    [persist]
  );

  const removeGoal = useCallback(
    (goalId: string) => {
      persist(removeGoalPure(readFromStorage(), goalId));
    },
    [persist]
  );

  const resetProgress = useCallback(() => {
    const fresh = resetLocalProgress();
    setState(fresh);
  }, []);

  const awardBadge = useCallback(
    (badgeId: string) => {
      const before = readFromStorage();
      const next = awardBadgePure(before, badgeId);
      persist(next);
      if (next !== before && typeof window !== "undefined") window.dispatchEvent(new CustomEvent("moneyquest-badge-award", { detail: { badgeId } }));
    },
    [persist]
  );

  const recordThreeQuestCompletion = useCallback(
    (band: AgeBand) => {
      persist(recordThreeQuestCompletionPure(readFromStorage(), band));
    },
    [persist]
  );

  /** Generic wallet primitives for any feature that moves real coins
   * outside the activity-reward/savings-goal paths above (e.g. an
   * Explorer business buying materials or selling to a customer - see
   * businesses.ts). Same wallet, same transaction ledger - never a
   * second balance. */
  const earnToWallet = useCallback(
    (amountMinorUnits: number, descriptionKey: string) => {
      const before = readFromStorage();
      const next = earnToWalletPure(before, amountMinorUnits, descriptionKey);
      persist(next);
      if (next !== before) dispatchWalletMove("earn", amountMinorUnits, before.currencyCode);
    },
    [persist]
  );

  const spendFromWallet = useCallback(
    (amountMinorUnits: number, descriptionKey: string) => {
      const before = readFromStorage();
      const result = spendFromWalletPure(before, amountMinorUnits, descriptionKey);
      persist(result.state);
      if (result.success) dispatchWalletMove("spend", amountMinorUnits, before.currencyCode);
      return result;
    },
    [persist]
  );

  return {
    state,
    isLoaded,
    level: computeLevel(state.xpTotal),
    /** The current band's resume point only - never index
     * `state.lastActivityByBand` directly from a consumer, so a
     * missing/null band is handled the same way everywhere. */
    lastActivity: getLastActivity(state),
    setAgeBand,
    setCurrencyCode,
    completeActivity,
    createGoal,
    contributeToGoal,
    withdrawFromGoal,
    removeGoal,
    resetProgress,
    awardBadge,
    recordThreeQuestCompletion,
    recordLastActivity,
    earnToWallet,
    spendFromWallet,
  };
}
