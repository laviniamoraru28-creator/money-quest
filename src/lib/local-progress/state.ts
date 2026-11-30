import { isCertificateEligible, requiredCertificateActivities, completionTimestamp } from "@/lib/certificates/eligibility";
import type { AgeBand, Quest } from "@/types/database.types";

/** A rotating window of the most recent wallet movements - bounded so
 * `localStorage` never grows unboundedly over a long-lived save. The
 * running totals below (`walletEarnedTotalMinorUnits`/
 * `walletSpentTotalMinorUnits`) are NOT derived from this array and
 * never shrink - they're the permanent ledger; this array is only
 * "recent activity" for display. */
export const MAX_TRANSACTION_HISTORY = 50;

export interface WalletTransaction {
  id: string;
  kind: "earn" | "spend";
  amountMinorUnits: number;
  /** An i18n key (e.g. "wallet.tx.activityReward"), never a pre-built
   * English string - every transaction description must be
   * translatable, matching the rest of this codebase's convention. */
  descriptionKey: string;
  timestamp: string;
}

/** Where a child was last active - the data `useLocalProgress` needs
 * to answer "what should this child see first when they come back?"
 * (no code here decides what to DO with that - that's Work's UI). */
export interface LastActivity {
  quest: Quest;
  activityId: string;
  timestamp: string;
}

/** Keyed per age band, like `certificateCompletionDates` - a family
 * with children at different bands (or one child who's tried more
 * than one band) must not have Explorer's resume point clobbered by a
 * later visit to Builder or Strategist. Only the single most-recent
 * activity is kept per band, not a history. */
export type LastActivityByBand = Partial<Record<AgeBand, LastActivity>>;

/**
 * Pure state-transition logic for the entirely local, on-device
 * progress model that replaces every server-side table the old
 * architecture used for a child's XP, wallet, goals, and badges (see
 * docs/data-flow-inventory-pre-redesign.md). Nothing in this file
 * touches `localStorage` directly — see local-progress-storage.ts for
 * the thin read/write wrapper — so every rule here is testable without
 * a browser environment.
 *
 * A genuine improvement made possible by rebuilding this from scratch:
 * the old server-side XP system awarded XP on activity completion, not
 * gated on correctness (a real, documented design debt from
 * money-quest-gamification-ethics.md — badges were the workaround
 * since the core XP RPC couldn't safely be changed without touching
 * every dependent system). Rebuilding locally has no such legacy
 * constraint: XP and coins here are only ever awarded when
 * `wasCorrect` is true, from the very first line of this file.
 */
export interface LocalGoal {
  id: string;
  name: string;
  targetMinorUnits: number;
  currentMinorUnits: number;
  achievedAt: string | null;
}

export interface LocalProgressState {
  certificateQuestCount: 3 | 4;
  ageBand: AgeBand | null;
  currencyCode: string;
  xpTotal: number;
  walletBalanceMinorUnits: number;
  completedActivityIds: string[];
  goals: LocalGoal[];
  earnedBadgeIds: string[];
  certificateCompletionDates: Partial<Record<"explorer" | "builder" | "strategist", string>>;
  /** Set once per band, the moment Money Quest + Entrepreneur Quest +
   * Leadership Quest are ALL complete for that same band - the actual
   * printable certificate's date. Deliberately separate from
   * `certificateCompletionDates` above, which keeps its original,
   * narrower meaning (Money Quest's own curriculum finished) rather
   * than being repurposed, since other code and tests still read it
   * for exactly that. */
  threeQuestCertificateDates: Partial<Record<"explorer" | "builder" | "strategist", string>>;
  /** Permanent, cumulative totals - never shrink, unlike the bounded
   * `transactions` window below. Kept separate from
   * `walletBalanceMinorUnits` (the net, spendable figure) because the
   * brief asks for earned/spent as their own figures, e.g. for a
   * parent-facing "how much has my child earned in total" view. */
  walletEarnedTotalMinorUnits: number;
  walletSpentTotalMinorUnits: number;
  /** Most-recent-first, capped at MAX_TRANSACTION_HISTORY. */
  transactions: WalletTransaction[];
  lastActivityByBand: LastActivityByBand;
}

export function createDefaultState(): LocalProgressState {
  return {
    certificateQuestCount: 4,
    ageBand: null,
    currencyCode: "GBP",
    xpTotal: 0,
    walletBalanceMinorUnits: 0,
    completedActivityIds: [],
    goals: [],
    earnedBadgeIds: [],
    certificateCompletionDates: {},
    threeQuestCertificateDates: {},
    walletEarnedTotalMinorUnits: 0,
    walletSpentTotalMinorUnits: 0,
    transactions: [],
    lastActivityByBand: {},
  };
}

/** Appends one transaction (most-recent-first), trims the rotating
 * window to MAX_TRANSACTION_HISTORY, and bumps the matching permanent
 * total - the one place either happens, so the two can never drift
 * apart. Pure; callers persist the returned state same as everywhere
 * else in this file. */
export function recordTransaction(
  state: LocalProgressState,
  kind: WalletTransaction["kind"],
  amountMinorUnits: number,
  descriptionKey: string,
  now: Date = new Date()
): LocalProgressState {
  if (amountMinorUnits <= 0) return state;
  const transaction: WalletTransaction = {
    id: `tx-${now.getTime()}-${Math.round(Math.random() * 1000)}`,
    kind,
    amountMinorUnits,
    descriptionKey,
    timestamp: now.toISOString(),
  };
  return {
    ...state,
    transactions: [transaction, ...state.transactions].slice(0, MAX_TRANSACTION_HISTORY),
    walletEarnedTotalMinorUnits: state.walletEarnedTotalMinorUnits + (kind === "earn" ? amountMinorUnits : 0),
    walletSpentTotalMinorUnits: state.walletSpentTotalMinorUnits + (kind === "spend" ? amountMinorUnits : 0),
  };
}

/** Always overwrites the current band's entry - unlike the
 * award-gated functions in this file, "what did the child last touch"
 * should update on every visit, not just a first/correct one, so a
 * child re-opening a finished lesson still sees it as their most
 * recent activity. Keyed by `state.ageBand`, never a global single
 * value, so Explorer/Builder/Strategist each keep their own resume
 * point independently (a family with children at different bands, or
 * a child who's tried more than one, must not have one band's
 * progress overwrite another's). A no-op when no band is selected yet
 * - there's no band to key the entry under. */
export function recordLastActivity(state: LocalProgressState, quest: Quest, activityId: string, now: Date = new Date()): LocalProgressState {
  const band = state.ageBand;
  if (!band) return state;
  return {
    ...state,
    lastActivityByBand: { ...state.lastActivityByBand, [band]: { quest, activityId, timestamp: now.toISOString() } },
  };
}

/** The one place to read "where should THIS band's child resume" -
 * callers should never index `lastActivityByBand` directly, so a
 * missing/null band is handled consistently everywhere. */
export function getLastActivity(state: LocalProgressState): LastActivity | null {
  return state.ageBand ? state.lastActivityByBand[state.ageBand] ?? null : null;
}

/**
 * Generic wallet primitives for any feature that needs to move real
 * coins without being a savings goal or an activity reward - e.g. an
 * Explorer business buying materials or selling to a virtual customer
 * (see businesses.ts). Deliberately the SAME wallet, logged through the
 * SAME `recordTransaction` ledger as everything else in this file -
 * never a second balance, never a parallel ledger, matching this
 * file's one-wallet rule throughout.
 */
export function earnToWallet(state: LocalProgressState, amountMinorUnits: number, descriptionKey: string, now: Date = new Date()): LocalProgressState {
  if (amountMinorUnits <= 0) return state;
  return recordTransaction({ ...state, walletBalanceMinorUnits: state.walletBalanceMinorUnits + amountMinorUnits }, "earn", amountMinorUnits, descriptionKey, now);
}

export function spendFromWallet(state: LocalProgressState, amountMinorUnits: number, descriptionKey: string, now: Date = new Date()): { state: LocalProgressState; success: boolean } {
  if (amountMinorUnits <= 0 || amountMinorUnits > state.walletBalanceMinorUnits) {
    return { state, success: false };
  }
  const withBalance = { ...state, walletBalanceMinorUnits: state.walletBalanceMinorUnits - amountMinorUnits };
  return { state: recordTransaction(withBalance, "spend", amountMinorUnits, descriptionKey, now), success: true };
}

export function computeLevel(xpTotal: number): number {
  return Math.floor(xpTotal / 100) + 1;
}

export interface CompletionResult {
  state: LocalProgressState;
  xpAwarded: number;
  coinsAwarded: number;
  wasFirstCompletion: boolean;
}

/**
 * Records an activity completion. XP/coins are only ever awarded when
 * `wasCorrect` is true, and only on the FIRST correct completion of a
 * given activity — replaying an already-completed activity earns
 * nothing further, matching the old system's anti-farming rule.
 */
export function applyActivityCompletion(
  state: LocalProgressState,
  activityId: string,
  wasCorrect: boolean,
  xpReward: number,
  coinRewardMinorUnits: number,
  now: Date = new Date(),
  quest?: Quest
): CompletionResult {
  // A wrong answer, or a replay of an already-completed activity,
  // must leave stored state EXACTLY as it was - a core "no silent
  // side effects from a non-reward attempt" invariant this codebase
  // already relied on before this field existed (see
  // educational-mission.spec.ts's own "answering wrong keeps progress
  // unchanged" check). Resume-state for an activity that's merely
  // being VIEWED (not yet correctly completed) is instead the job of
  // each page's own view-time effect (see e.g.
  // play/world/[worldId]/lesson/[activityId]/page.tsx) - this
  // function only ever touches `lastActivity` on a genuine new
  // completion, below.
  const wasFirstCompletion = !state.completedActivityIds.includes(activityId);

  if (!wasCorrect || !wasFirstCompletion) {
    return { state, xpAwarded: 0, coinsAwarded: 0, wasFirstCompletion: wasFirstCompletion && !wasCorrect };
  }

  const completedActivityIds = [...state.completedActivityIds, activityId];
  const band = state.ageBand;
  const certificateCompletionDates = { ...state.certificateCompletionDates };
  // Only the selected band's actual final curriculum activity can earn its date.
  if (band && !certificateCompletionDates[band] && requiredCertificateActivities(band).includes(activityId)
    && isCertificateEligible(completedActivityIds, band)) {
    certificateCompletionDates[band] = completionTimestamp(now);
  }
  const withReward = {
    ...state,
    certificateCompletionDates,
    xpTotal: state.xpTotal + xpReward,
    walletBalanceMinorUnits: state.walletBalanceMinorUnits + coinRewardMinorUnits,
    completedActivityIds,
  };
  const withLastActivity = quest ? recordLastActivity(withReward, quest, activityId, now) : withReward;
  return {
    state: coinRewardMinorUnits > 0 ? recordTransaction(withLastActivity, "earn", coinRewardMinorUnits, "wallet.tx.activityReward", now) : withLastActivity,
    xpAwarded: xpReward,
    coinsAwarded: coinRewardMinorUnits,
    wasFirstCompletion: true,
  };
}

/**
 * Records the final, three-programme completion date for a band - once
 * only, ever, matching `applyActivityCompletion`'s own "never overwrite
 * an already-recorded date" rule above. The caller is responsible for
 * having actually verified all three programmes are done for this band
 * (see isThreeQuestCertificateReady); this function only guards against
 * recording it twice, not against recording it wrongly.
 */
export function recordThreeQuestCompletion(state: LocalProgressState, band: AgeBand, now: Date = new Date()): LocalProgressState {
  if (state.threeQuestCertificateDates[band]) return state;
  return { ...state, threeQuestCertificateDates: { ...state.threeQuestCertificateDates, [band]: completionTimestamp(now) } };
}

export function createGoal(state: LocalProgressState, name: string, targetMinorUnits: number): LocalProgressState {
  const goal: LocalGoal = {
    id: `goal-${Date.now()}-${Math.round(Math.random() * 1000)}`,
    name,
    targetMinorUnits,
    currentMinorUnits: 0,
    achievedAt: null,
  };
  return { ...state, goals: [...state.goals, goal] };
}

export interface ContributeResult {
  state: LocalProgressState;
  success: boolean;
  goalAchieved: boolean;
}

export function contributeToGoal(state: LocalProgressState, goalId: string, amountMinorUnits: number): ContributeResult {
  if (amountMinorUnits <= 0 || amountMinorUnits > state.walletBalanceMinorUnits) {
    return { state, success: false, goalAchieved: false };
  }

  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal || goal.achievedAt) {
    return { state, success: false, goalAchieved: false };
  }

  const newCurrent = goal.currentMinorUnits + amountMinorUnits;
  const goalAchieved = newCurrent >= goal.targetMinorUnits;

  const updatedGoals = state.goals.map((g) =>
    g.id === goalId ? { ...g, currentMinorUnits: newCurrent, achievedAt: goalAchieved ? new Date().toISOString() : null } : g
  );

  const withBalance = {
    ...state,
    walletBalanceMinorUnits: state.walletBalanceMinorUnits - amountMinorUnits,
    goals: updatedGoals,
  };
  return {
    state: recordTransaction(withBalance, "spend", amountMinorUnits, "wallet.tx.savingsContribution"),
    success: true,
    goalAchieved,
  };
}

export function removeGoal(state: LocalProgressState, goalId: string): LocalProgressState {
  return { ...state, goals: state.goals.filter((g) => g.id !== goalId) };
}

/**
 * Adds a badge id the first time it's earned; a repeat call (e.g. an
 * Entrepreneur Quest milestone reached again after a progress reset and
 * replay) is a harmless no-op rather than a duplicate entry. `earnedBadgeIds`
 * existed in this state shape from the start but had no producer or
 * consumer anywhere in the app until Entrepreneur Quest — this is the
 * first real use of it, not a new system.
 */
export function awardBadge(state: LocalProgressState, badgeId: string): LocalProgressState {
  if (state.earnedBadgeIds.includes(badgeId)) return state;
  return { ...state, earnedBadgeIds: [...state.earnedBadgeIds, badgeId] };
}

/**
 * The reverse of contributeToGoal — moves money back from a goal into
 * the wallet. Exists specifically for the Savings Goal Adventure's
 * "what happens if I spend some of what I've saved?" experimentation
 * (see the Goals page), not as a general undo — a child trying this
 * out should see their own goal's progress bar move backward and the
 * projected time-to-goal grow, which is the actual lesson, not just a
 * button that reverses a mistake.
 */
export function withdrawFromGoal(state: LocalProgressState, goalId: string, amountMinorUnits: number): ContributeResult {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal || goal.achievedAt || amountMinorUnits <= 0 || amountMinorUnits > goal.currentMinorUnits) {
    return { state, success: false, goalAchieved: false };
  }

  const newCurrent = goal.currentMinorUnits - amountMinorUnits;
  const updatedGoals = state.goals.map((g) => (g.id === goalId ? { ...g, currentMinorUnits: newCurrent } : g));

  const withBalance = {
    ...state,
    walletBalanceMinorUnits: state.walletBalanceMinorUnits + amountMinorUnits,
    goals: updatedGoals,
  };
  return {
    state: recordTransaction(withBalance, "earn", amountMinorUnits, "wallet.tx.savingsWithdrawal"),
    success: true,
    goalAchieved: false,
  };
}

/**
 * A pure calculation, deliberately separate from any state mutation —
 * the Goals page calls this on every keystroke while a child
 * experiments with a hypothetical weekly saving rate, so it needs to
 * be cheap and side-effect-free. Returns null when the rate is zero or
 * negative (an undefined "how long," not zero weeks) rather than
 * Infinity, so the UI never has to special-case a non-finite number.
 */
export function computeWeeksToGoal(remainingMinorUnits: number, weeklyRateMinorUnits: number): number | null {
  if (weeklyRateMinorUnits <= 0) return null;
  if (remainingMinorUnits <= 0) return 0;
  return Math.ceil(remainingMinorUnits / weeklyRateMinorUnits);
}
