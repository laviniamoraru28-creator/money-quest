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
  computeLevel,
  MAX_TRANSACTION_HISTORY,
  type LocalProgressState,
  type WalletTransaction,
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

function readFromStorage(): LocalProgressState {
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
    const lastActivity = next.lastActivity;
    next.lastActivity = lastActivity && typeof lastActivity === "object" && !Array.isArray(lastActivity)
      && ["money","entrepreneur","leadership","ai"].includes((lastActivity as Record<string,unknown>).quest as string)
      && typeof (lastActivity as Record<string,unknown>).activityId === "string"
      && typeof (lastActivity as Record<string,unknown>).timestamp === "string"
      && !Number.isNaN(Date.parse((lastActivity as Record<string,unknown>).timestamp as string))
      ? lastActivity as LocalProgressState["lastActivity"]
      : null;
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
      const result = contributeToGoalPure(readFromStorage(), goalId, amountMinorUnits);
      persist(result.state);
      return result;
    },
    [persist]
  );

  const withdrawFromGoal = useCallback(
    (goalId: string, amountMinorUnits: number) => {
      const result = withdrawFromGoalPure(readFromStorage(), goalId, amountMinorUnits);
      persist(result.state);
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

  return {
    state,
    isLoaded,
    level: computeLevel(state.xpTotal),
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
  };
}
