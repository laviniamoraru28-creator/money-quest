/**
 * Run with: npx tsx scripts/test-local-progress-migration.ts
 *
 * Proves backward compatibility: a representative set of EXISTING
 * player profiles (the actual shapes this app has written to
 * localStorage at different points in its history) still load safely
 * after the wallet-transaction-history and resume-state changes - no
 * progress lost, no crash, every new field defaulted.
 *
 * Mocks `window`/`localStorage` before importing use-local-progress.ts,
 * since `readFromStorage()` is the one function in this codebase that
 * talks to real browser storage directly (everything else is pure -
 * see state.ts). This is the only test in this project that needs
 * that mock; scripts/test-local-progress-state.ts covers the pure
 * logic without it.
 */
import { createDefaultState } from "../src/lib/local-progress/state";

let failures = 0;
function check(label: string, condition: boolean) {
  console.log(`${condition ? "✅" : "❌"} ${label}`);
  if (!condition) failures++;
}

class FakeStorage {
  private store = new Map<string, string>();
  getItem(key: string): string | null {
    return this.store.has(key) ? this.store.get(key)! : null;
  }
  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }
  removeItem(key: string): void {
    this.store.delete(key);
  }
}

const fakeWindow = {
  localStorage: new FakeStorage(),
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent() {
    return true;
  },
};
// @ts-expect-error - deliberately minimal browser shim for this one test
globalThis.window = fakeWindow;

const STORAGE_KEY = "moneyquest_local_progress_v1";
// A plain `require` (not a static `import`) so `window` is already
// mocked above before this module's top-level `let memoryState =
// createDefaultState()` runs.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { readFromStorage } = require("../src/lib/local-progress/use-local-progress");

function seed(blob: unknown) {
  fakeWindow.localStorage.setItem(STORAGE_KEY, JSON.stringify(blob));
}

// --- Profile 1: a genuinely pre-wallet-history save (this PR's "before" shape) ---
// Has every field this app has ever shipped EXCEPT the 4 new ones
// (walletEarnedTotalMinorUnits, walletSpentTotalMinorUnits, transactions,
// lastActivityByBand) - the exact shape a real family's save was in
// the moment before this release.
{
  seed({
    certificateQuestCount: 4,
    ageBand: "builder",
    currencyCode: "GBP",
    xpTotal: 4500,
    walletBalanceMinorUnits: 128000,
    completedActivityIds: ["builder-money-l1", "builder-money-l2", "eq-stage-1"],
    goals: [{ id: "goal-1", name: "A new bike", targetMinorUnits: 200000, currentMinorUnits: 50000, achievedAt: null }],
    earnedBadgeIds: ["first-lesson", "eq-problem-solver"],
    certificateCompletionDates: {},
    threeQuestCertificateDates: {},
  });
  const migrated = readFromStorage();
  check("Profile 1 (pre-wallet-history save): XP is preserved exactly", migrated.xpTotal === 4500);
  check("Profile 1: wallet balance is preserved exactly", migrated.walletBalanceMinorUnits === 128000);
  check("Profile 1: all 3 completed activities are preserved", migrated.completedActivityIds.length === 3);
  check("Profile 1: the in-progress goal is preserved with its progress intact", migrated.goals[0]?.currentMinorUnits === 50000);
  check("Profile 1: both earned badges are preserved", migrated.earnedBadgeIds.length === 2);
  check("Profile 1: new wallet totals default to zero, not crash", migrated.walletEarnedTotalMinorUnits === 0 && migrated.walletSpentTotalMinorUnits === 0);
  check("Profile 1: new transaction log defaults to empty, not crash", Array.isArray(migrated.transactions) && migrated.transactions.length === 0);
  check("Profile 1: new per-band resume-state defaults to empty, not crash", Object.keys(migrated.lastActivityByBand).length === 0);
  check("Profile 1: existing age band selection is untouched", migrated.ageBand === "builder");
}

// --- Profile 2: a save from the FIRST version of this PR (global `lastActivity`, before the per-band fix) ---
{
  seed({
    certificateQuestCount: 4,
    ageBand: "strategist",
    currencyCode: "USD",
    xpTotal: 9900,
    walletBalanceMinorUnits: 75000,
    completedActivityIds: ["strategist-money-l5"],
    goals: [],
    earnedBadgeIds: [],
    certificateCompletionDates: {},
    threeQuestCertificateDates: {},
    walletEarnedTotalMinorUnits: 80000,
    walletSpentTotalMinorUnits: 5000,
    transactions: [{ id: "tx-1", kind: "earn", amountMinorUnits: 5000, descriptionKey: "wallet.tx.activityReward", timestamp: "2026-11-20T10:00:00.000Z" }],
    lastActivity: { quest: "money", activityId: "strategist-money-l5", timestamp: "2026-11-20T10:00:00.000Z" },
  });
  const migrated = readFromStorage();
  check("Profile 2 (pre-per-band-fix save): XP/wallet/transactions are all preserved", migrated.xpTotal === 9900 && migrated.walletBalanceMinorUnits === 75000 && migrated.transactions.length === 1);
  check(
    "Profile 2: the legacy global `lastActivity` is migrated into the CURRENT band's slot, not discarded",
    migrated.lastActivityByBand.strategist?.activityId === "strategist-money-l5" && migrated.lastActivityByBand.strategist?.quest === "money"
  );
  check("Profile 2: no other band gets a resume point invented for it", Object.keys(migrated.lastActivityByBand).length === 1);
}

// --- Profile 3: a save with corrupted/out-of-range data (defensive clamping must hold) ---
{
  seed({
    certificateQuestCount: 4,
    ageBand: "explorer",
    currencyCode: "GBP",
    xpTotal: -500, // corrupted: negative
    walletBalanceMinorUnits: 1.5, // corrupted: not a safe integer
    completedActivityIds: ["ok-1", 42, null], // corrupted: mixed types
    goals: "not-an-array", // corrupted: wrong type entirely
    earnedBadgeIds: [],
    certificateCompletionDates: {},
    threeQuestCertificateDates: {},
    walletEarnedTotalMinorUnits: -999,
    walletSpentTotalMinorUnits: "nope",
    transactions: [
      { id: "tx-good", kind: "earn", amountMinorUnits: 100, descriptionKey: "wallet.tx.activityReward", timestamp: "2026-11-20T10:00:00.000Z" },
      { id: "tx-bad-amount", kind: "earn", amountMinorUnits: -50, descriptionKey: "wallet.tx.activityReward", timestamp: "2026-11-20T10:00:00.000Z" },
      { id: "tx-bad-kind", kind: "steal", amountMinorUnits: 50, descriptionKey: "wallet.tx.activityReward", timestamp: "2026-11-20T10:00:00.000Z" },
      "not-even-an-object",
    ],
    lastActivityByBand: { explorer: { quest: "not-a-real-quest", activityId: "x", timestamp: "2026-11-20T10:00:00.000Z" }, moon: { quest: "money", activityId: "x", timestamp: "2026-11-20T10:00:00.000Z" } },
  });
  const migrated = readFromStorage();
  check("Profile 3 (corrupted save): negative XP is clamped to 0, not kept negative", migrated.xpTotal === 0);
  check("Profile 3: a non-integer wallet balance is clamped to 0, not kept fractional", migrated.walletBalanceMinorUnits === 0);
  check("Profile 3: only the genuinely valid completed-activity id survives", migrated.completedActivityIds.length === 1 && migrated.completedActivityIds[0] === "ok-1");
  check("Profile 3: a wrong-type goals field becomes an empty array, not a crash", Array.isArray(migrated.goals) && migrated.goals.length === 0);
  check("Profile 3: a negative earned total is clamped to 0", migrated.walletEarnedTotalMinorUnits === 0);
  check("Profile 3: a wrong-type spent total is clamped to 0", migrated.walletSpentTotalMinorUnits === 0);
  check("Profile 3: only the one genuinely valid transaction survives filtering", migrated.transactions.length === 1 && migrated.transactions[0]?.id === "tx-good");
  check("Profile 3: an invalid quest value in lastActivityByBand is dropped", migrated.lastActivityByBand.explorer === undefined);
  check("Profile 3: a non-band key ('moon') in lastActivityByBand is dropped", Object.keys(migrated.lastActivityByBand).every((key) => ["explorer", "builder", "strategist"].includes(key)));
}

// --- Profile 4: a brand-new child, no save at all yet ---
{
  fakeWindow.localStorage.removeItem(STORAGE_KEY);
  const fresh = readFromStorage();
  const defaults = createDefaultState();
  check("Profile 4 (no save yet): reads back exactly the documented default shape", JSON.stringify(fresh) === JSON.stringify(defaults));
}

console.log(failures === 0 ? "\n✅ All backward-compatibility / migration checks passed." : `\n❌ ${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
