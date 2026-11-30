/** Run with: npx tsx scripts/test-local-progress-state.ts */
import {
  createDefaultState,
  computeLevel,
  applyActivityCompletion,
  createGoal,
  contributeToGoal,
  withdrawFromGoal,
  computeWeeksToGoal,
  removeGoal,
  recordTransaction,
  recordLastActivity,
  awardBadge,
  MAX_TRANSACTION_HISTORY,
} from "../src/lib/local-progress/state";
import type { LocalGoal, LocalProgressState } from "../src/lib/local-progress/state";

let failures = 0;
function check(label: string, condition: boolean) {
  console.log(`${condition ? "✅" : "❌"} ${label}`);
  if (!condition) failures++;
}

/** noUncheckedIndexedAccess correctly flags every state.goals[0] access
 * below as possibly undefined, since TypeScript can't statically know
 * a goal exists just because createGoal() ran earlier in the same test
 * block. That's a real, useful guard, worth honoring here rather than
 * suppressing even though this is test code: every call site below
 * genuinely expects exactly one goal to exist at that point (a goal
 * was just created, or just contributed/withdrawn from, immediately
 * before). A clear, immediate throw is the correct failure mode if
 * that assumption is ever wrong — a far more useful error than the
 * "Cannot read properties of undefined" a silent fallback would
 * produce a line later, and safer than an `as` cast, which would
 * accept an actually-empty array without complaint. */
function firstGoal(state: LocalProgressState): LocalGoal {
  const goal = state.goals[0];
  if (goal === undefined) throw new Error("Expected at least one goal to exist at this point in the test");
  return goal;
}

// --- Level ---
check("Level 1 at 0 XP", computeLevel(0) === 1);
check("Level 2 at exactly 100 XP", computeLevel(100) === 2);
check("Level 1 at 99 XP (not yet)", computeLevel(99) === 1);

// --- Correctness-gated XP: the core improvement this rebuild makes ---
{
  const fresh = createDefaultState();
  const wrongAnswer = applyActivityCompletion(fresh, "lesson-1", false, 20, 500);
  check("An incorrect completion awards ZERO XP (the old system's design debt, fixed)", wrongAnswer.xpAwarded === 0);
  check("An incorrect completion awards ZERO coins", wrongAnswer.coinsAwarded === 0);
  check("An incorrect completion does not mark the activity as completed", wrongAnswer.state.completedActivityIds.length === 0);

  const correctAnswer = applyActivityCompletion(fresh, "lesson-1", true, 20, 500);
  check("A correct completion awards the full XP", correctAnswer.xpAwarded === 20);
  check("A correct completion awards the full coins", correctAnswer.coinsAwarded === 500);
  check("A correct completion marks the activity completed", correctAnswer.state.completedActivityIds.includes("lesson-1"));
  check("wasFirstCompletion is true the first time", correctAnswer.wasFirstCompletion);

  const replay = applyActivityCompletion(correctAnswer.state, "lesson-1", true, 20, 500);
  check("Replaying an already-completed activity awards no further XP (anti-farming)", replay.xpAwarded === 0);
  check("Replaying doesn't duplicate the completed-activity entry", replay.state.completedActivityIds.length === 1);
}

// --- Goals ---
{
  let state = createDefaultState();
  state = applyActivityCompletion(state, "a1", true, 10, 1000).state;
  state = createGoal(state, "A toy robot", 500);
  check("A new goal starts at 0 progress", firstGoal(state).currentMinorUnits === 0);
  check("A new goal is not achieved", firstGoal(state).achievedAt === null);

  const contributeResult = contributeToGoal(state, firstGoal(state).id, 500);
  check("A valid contribution succeeds", contributeResult.success);
  check("Reaching the exact target achieves the goal", contributeResult.goalAchieved);
  check("Wallet balance decreases by the contributed amount", contributeResult.state.walletBalanceMinorUnits === 500);

  const overContribute = contributeToGoal(state, firstGoal(state).id, 99999);
  check("Contributing more than the wallet holds fails safely, doesn't go negative", !overContribute.success && overContribute.state.walletBalanceMinorUnits === 1000);

  const afterRemoval = removeGoal(contributeResult.state, firstGoal(contributeResult.state).id);
  check("Removing a goal actually removes it", afterRemoval.goals.length === 0);
}

// --- Savings Goal Adventure: withdraw ("what if you spend some?") ---
{
  let state = createDefaultState();
  state = applyActivityCompletion(state, "a1", true, 10, 1000).state;
  state = createGoal(state, "A bike", 800);
  state = contributeToGoal(state, firstGoal(state).id, 300).state;
  check("Contribution landed before testing withdraw", firstGoal(state).currentMinorUnits === 300);

  const withdrawResult = withdrawFromGoal(state, firstGoal(state).id, 100);
  check("A valid withdrawal succeeds", withdrawResult.success);
  check("Withdrawing reduces the goal's progress", firstGoal(withdrawResult.state).currentMinorUnits === 200);
  check("Withdrawing returns the money to the wallet", withdrawResult.state.walletBalanceMinorUnits === 800); // 1000 - 300 + 100

  const overWithdraw = withdrawFromGoal(state, firstGoal(state).id, 99999);
  check(
    "Withdrawing more than the goal holds fails safely, doesn't go negative",
    !overWithdraw.success && firstGoal(overWithdraw.state).currentMinorUnits === 300
  );

  const zeroWithdraw = withdrawFromGoal(state, firstGoal(state).id, 0);
  check("Withdrawing zero or less is rejected, not treated as a no-op success", !zeroWithdraw.success);

  const achievedState = contributeToGoal(state, firstGoal(state).id, 500).state; // reaches 800/800
  check("Goal is achieved before testing withdraw-after-achieved", firstGoal(achievedState).achievedAt !== null);
  const withdrawAfterAchieved = withdrawFromGoal(achievedState, firstGoal(achievedState).id, 50);
  check("Withdrawing from an already-achieved goal is rejected", !withdrawAfterAchieved.success);
}

// --- Savings Goal Adventure: the "plan it out" weeks calculation ---
{
  check("A sensible rate rounds UP to the next whole week (partial weeks still count as a week)", computeWeeksToGoal(1000, 300) === 4); // 3.33 -> 4
  check("An exact multiple takes exactly that many weeks", computeWeeksToGoal(900, 300) === 3);
  check("Zero remaining takes zero weeks, regardless of rate", computeWeeksToGoal(0, 300) === 0);
  check("A zero weekly rate returns null (undefined, not Infinity)", computeWeeksToGoal(1000, 0) === null);
  check("A negative weekly rate also returns null", computeWeeksToGoal(1000, -50) === null);
}

// --- Wallet transaction history ---
{
  const fresh = createDefaultState();
  const earned = applyActivityCompletion(fresh, "lesson-1", true, 20, 500);
  check("Earning coins logs exactly one transaction", earned.state.transactions.length === 1);
  check("The logged transaction is an 'earn' of the right amount", earned.state.transactions[0]?.kind === "earn" && earned.state.transactions[0]?.amountMinorUnits === 500);
  check("Earning increases the cumulative earned total", earned.state.walletEarnedTotalMinorUnits === 500);
  check("Earning does not touch the cumulative spent total", earned.state.walletSpentTotalMinorUnits === 0);

  const replay = applyActivityCompletion(earned.state, "lesson-1", true, 20, 500);
  check("Replaying an already-completed activity logs NO duplicate transaction", replay.state.transactions.length === 1);
  check("Replaying doesn't inflate the cumulative earned total", replay.state.walletEarnedTotalMinorUnits === 500);

  const wrongAnswerNoTx = applyActivityCompletion(createDefaultState(), "lesson-2", false, 20, 500);
  check("An incorrect completion logs no transaction either", wrongAnswerNoTx.state.transactions.length === 0);

  let withGoal = applyActivityCompletion(fresh, "a1", true, 10, 1000).state;
  withGoal = createGoal(withGoal, "A toy robot", 800);
  const afterContribute = contributeToGoal(withGoal, firstGoal(withGoal).id, 500);
  check("A savings contribution logs a 'spend' transaction", afterContribute.state.transactions[0]?.kind === "spend" && afterContribute.state.transactions[0]?.amountMinorUnits === 500);
  check("Contributing increases the cumulative spent total", afterContribute.state.walletSpentTotalMinorUnits === 500);

  const afterWithdraw = withdrawFromGoal(afterContribute.state, firstGoal(afterContribute.state).id, 200);
  check("A savings withdrawal logs an 'earn' transaction", afterWithdraw.state.transactions[0]?.kind === "earn" && afterWithdraw.state.transactions[0]?.amountMinorUnits === 200);
  check("Transactions are stored most-recent-first", afterWithdraw.state.transactions[0]?.descriptionKey === "wallet.tx.savingsWithdrawal");

  let manyState = createDefaultState();
  for (let i = 0; i < MAX_TRANSACTION_HISTORY + 10; i++) {
    manyState = recordTransaction(manyState, "earn", 1, "wallet.tx.activityReward");
  }
  check(`Transaction history is capped at MAX_TRANSACTION_HISTORY (${MAX_TRANSACTION_HISTORY})`, manyState.transactions.length === MAX_TRANSACTION_HISTORY);
  check("The running earned total is NOT capped - it keeps every unit ever earned", manyState.walletEarnedTotalMinorUnits === MAX_TRANSACTION_HISTORY + 10);

  check("recordTransaction ignores a zero amount (no-op)", recordTransaction(createDefaultState(), "earn", 0, "x").transactions.length === 0);
  check("recordTransaction ignores a negative amount (no-op)", recordTransaction(createDefaultState(), "earn", -5, "x").transactions.length === 0);
}

// --- Resume-state tracking (lastActivity) ---
{
  const fresh = createDefaultState();
  check("A fresh state has no lastActivity", fresh.lastActivity === null);

  const viaCompletion = applyActivityCompletion(fresh, "money-1", true, 10, 100, new Date(), "money");
  check("applyActivityCompletion records lastActivity when given a quest", viaCompletion.state.lastActivity?.quest === "money" && viaCompletion.state.lastActivity?.activityId === "money-1");

  const withoutQuest = applyActivityCompletion(fresh, "money-1", true, 10, 100);
  check("applyActivityCompletion leaves lastActivity untouched when no quest is given", withoutQuest.state.lastActivity === null);

  const wrongAnswerStillTracks = applyActivityCompletion(fresh, "money-2", false, 10, 100, new Date(), "money");
  check("lastActivity updates even on an incorrect answer (resume-state is independent of reward-gating)", wrongAnswerStillTracks.state.lastActivity?.activityId === "money-2");

  const direct = recordLastActivity(fresh, "entrepreneur", "eq-stage-3");
  check("recordLastActivity (the standalone action for EQ/LQ's own hooks) sets quest + activityId", direct.lastActivity?.quest === "entrepreneur" && direct.lastActivity?.activityId === "eq-stage-3");

  const overwritten = recordLastActivity(direct, "leadership", "lq-mission-1");
  check("A later recordLastActivity call overwrites the earlier one (only the single most-recent activity is kept)", overwritten.lastActivity?.quest === "leadership" && overwritten.lastActivity?.activityId === "lq-mission-1");
}

// --- Badge awarding is idempotent ---
{
  const fresh = createDefaultState();
  const firstAward = awardBadge(fresh, "first-lesson");
  check("Awarding a new badge adds it", firstAward.earnedBadgeIds.includes("first-lesson"));

  const secondAward = awardBadge(firstAward, "first-lesson");
  check("Awarding the same badge again is a no-op (same object reference, no duplicate)", secondAward === firstAward && secondAward.earnedBadgeIds.length === 1);
}

// --- Reset ---
{
  const fresh = createDefaultState();
  check("A fresh/reset state has zero XP", fresh.xpTotal === 0);
  check("A fresh/reset state has zero wallet balance", fresh.walletBalanceMinorUnits === 0);
  check("A fresh/reset state has no completed activities", fresh.completedActivityIds.length === 0);
  check("A fresh/reset state has no goals", fresh.goals.length === 0);
}

console.log(failures === 0 ? "\n✅ All local progress state checks passed." : `\n❌ ${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
