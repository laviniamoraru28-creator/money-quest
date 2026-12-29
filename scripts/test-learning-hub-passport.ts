/** Run with: npx tsx scripts/test-learning-hub-passport.ts */
import {
  getQuestStamps,
  getCompetencyStamps,
  getPortfolioEvidence,
  getHubSummary,
  getRecommendedNextMission,
} from "../src/lib/learning-hub/passport";
import { createDefaultState, applyActivityCompletion, recordLastActivity } from "../src/lib/local-progress/state";
import type { LocalProgressState } from "../src/lib/local-progress/state";
import { createDefaultState as createDefaultEntrepreneurQuestState, completeStage, completePitch } from "../src/lib/entrepreneur-quest/state";
import type { SimulatorRun } from "../src/lib/entrepreneur-quest/state";
import { createDefaultState as createDefaultLeadershipQuestState, completeMission } from "../src/lib/leadership-quest/state";
import { EQ_STAGES } from "../src/content/entrepreneur-quest/structures";
import { LQ_MISSIONS } from "../src/content/leadership-quest/structures";
import { requiredCertificateActivities } from "../src/lib/certificates/eligibility";
import { requiredAiLessons } from "../src/lib/certificates/three-quest-eligibility";

let failures = 0;
function check(label: string, condition: boolean) {
  console.log(`${condition ? "✅" : "❌"} ${label}`);
  if (!condition) failures++;
}

function completeAllMoney(state: LocalProgressState, band: "explorer" | "builder" | "strategist"): LocalProgressState {
  let next = state;
  for (const id of requiredCertificateActivities(band)) {
    next = applyActivityCompletion(next, id, true, 0, 0, new Date(), "money").state;
  }
  return next;
}

// --- Quest stamps: fresh profile ---
{
  const fresh = createDefaultState();
  const eq = createDefaultEntrepreneurQuestState();
  const lq = createDefaultLeadershipQuestState();
  const stamps = getQuestStamps(fresh, eq, lq, "explorer");
  check("fresh profile: all 4 quest stamps are not_started", stamps.every(stamp => stamp.status === "not_started"));
}

// --- Quest stamps: Money Quest in-progress then completed, band-scoped ---
{
  let state = createDefaultState();
  const eq = createDefaultEntrepreneurQuestState();
  const lq = createDefaultLeadershipQuestState();
  const required = requiredCertificateActivities("explorer");
  state = applyActivityCompletion(state, required[0]!, true, 0, 0, new Date(), "money").state;
  let stamps = getQuestStamps(state, eq, lq, "explorer");
  check("one explorer money activity done -> money stamp in_progress", stamps.find(stamp => stamp.quest === "money")?.status === "in_progress");
  check("builder band untouched by explorer completion -> still not_started", getQuestStamps(state, eq, lq, "builder").find(stamp => stamp.quest === "money")?.status === "not_started");

  state = completeAllMoney(state, "explorer");
  stamps = getQuestStamps(state, eq, lq, "explorer");
  check("all explorer money activities done -> money stamp completed", stamps.find(stamp => stamp.quest === "money")?.status === "completed");
}

// --- Quest stamps: AI Quest band-scoped ---
{
  let state = createDefaultState();
  const eq = createDefaultEntrepreneurQuestState();
  const lq = createDefaultLeadershipQuestState();
  state = applyActivityCompletion(state, "ai-quest-builder-lesson-1", true, 0, 0, new Date(), "ai").state;
  const stamps = getQuestStamps(state, eq, lq, "builder");
  check("one of five AI builder lessons done -> ai stamp in_progress", stamps.find(stamp => stamp.quest === "ai")?.status === "in_progress");
  check("explorer AI band untouched -> still not_started", getQuestStamps(state, eq, lq, "explorer").find(stamp => stamp.quest === "ai")?.status === "not_started");
}

// --- Quest stamps: EQ/LQ are NOT band-scoped (same status in every band chapter) ---
{
  const money = createDefaultState();
  let eq = createDefaultEntrepreneurQuestState();
  eq = completeStage(eq, EQ_STAGES[0]!.id);
  const lq = createDefaultLeadershipQuestState();
  const explorerStatus = getQuestStamps(money, eq, lq, "explorer").find(stamp => stamp.quest === "entrepreneur")?.status;
  const strategistStatus = getQuestStamps(money, eq, lq, "strategist").find(stamp => stamp.quest === "entrepreneur")?.status;
  check("EQ stamp identical across band chapters (EQ has no AgeBand field)", explorerStatus === "in_progress" && explorerStatus === strategistStatus);
}

// --- Quest stamps: EQ/LQ completed ---
{
  const money = createDefaultState();
  let eq = createDefaultEntrepreneurQuestState();
  for (const stage of EQ_STAGES) eq = completeStage(eq, stage.id);
  eq = completePitch(eq);
  eq = { ...eq, latestSimulatorRun: {} as SimulatorRun };
  let lq = createDefaultLeadershipQuestState();
  for (const mission of LQ_MISSIONS) lq = completeMission(lq, mission.id);
  const stamps = getQuestStamps(money, eq, lq, "builder");
  check("all EQ stages + pitch done -> entrepreneur stamp completed", stamps.find(stamp => stamp.quest === "entrepreneur")?.status === "completed");
  check("all LQ missions done -> leadership stamp completed", stamps.find(stamp => stamp.quest === "leadership")?.status === "completed");
}

// --- Competency stamps: always carry reviewStatus "proposed" ---
{
  const state = createDefaultState();
  const eq = createDefaultEntrepreneurQuestState();
  const lq = createDefaultLeadershipQuestState();
  const stamps = getCompetencyStamps(state.completedActivityIds, eq, lq, "explorer");
  check("competency stamps: exactly the 6 proposed ids", stamps.length === 6 && stamps.every(stamp => ["saving", "digital-payments", "first-business", "collaboration", "digital-safety", "ai-verification"].includes(stamp.id)));
  check("competency stamps: every entry marked reviewStatus 'proposed'", stamps.every(stamp => stamp.reviewStatus === "proposed"));
  check("competency stamps: earnedAt always null (no per-activity dates exist)", stamps.every(stamp => stamp.earnedAt === null));
  check("fresh profile: no competency earned", stamps.every(stamp => stamp.earned === false));
}

// --- Competency stamps: "first-business" earns from EQ's first-sale milestone ---
{
  const state = createDefaultState();
  let eq = createDefaultEntrepreneurQuestState();
  eq = completeStage(eq, "make-your-first-sale");
  const lq = createDefaultLeadershipQuestState();
  const stamps = getCompetencyStamps(state.completedActivityIds, eq, lq, "explorer");
  check("first-sale stage completed -> first-business competency earned", stamps.find(stamp => stamp.id === "first-business")?.earned === true);
  check("completing EQ's first-sale stage leaves other competencies unearned", stamps.filter(stamp => stamp.id !== "first-business").every(stamp => stamp.earned === false));
}

// --- Competency stamps: "collaboration" earns from LQ's team-formation mission ---
{
  const state = createDefaultState();
  const eq = createDefaultEntrepreneurQuestState();
  let lq = createDefaultLeadershipQuestState();
  lq = completeMission(lq, "meet-your-team");
  const stamps = getCompetencyStamps(state.completedActivityIds, eq, lq, "builder");
  check("meet-your-team mission completed -> collaboration competency earned", stamps.find(stamp => stamp.id === "collaboration")?.earned === true);
}

// --- Competency stamps: "saving" earns from Money Quest's saving topic, per band ---
{
  let state = createDefaultState();
  const eq = createDefaultEntrepreneurQuestState();
  const lq = createDefaultLeadershipQuestState();
  const savingIds = requiredCertificateActivities("explorer").filter(id => id.includes("saving"));
  for (const id of savingIds) state = applyActivityCompletion(state, id, true, 0, 0, new Date(), "money").state;
  const stamps = getCompetencyStamps(state.completedActivityIds, eq, lq, "explorer");
  check("all explorer saving activities done -> saving competency earned", stamps.find(stamp => stamp.id === "saving")?.earned === true);
  check("builder band unaffected by explorer saving completion", getCompetencyStamps(state.completedActivityIds, eq, lq, "builder").find(stamp => stamp.id === "saving")?.earned === false);
}

// --- Portfolio evidence: not_started vs demonstrated, never "started" (not yet trackable) ---
{
  let state = createDefaultState();
  const required = requiredCertificateActivities("strategist");
  const evidenceBefore = getPortfolioEvidence(state, "strategist");
  check("fresh profile: every required strategist activity is not_started", evidenceBefore.every(entry => entry.level === "not_started"));
  check("portfolio evidence never fabricates a 'started' level (no backing data)", evidenceBefore.every(entry => entry.level !== "started"));

  state = applyActivityCompletion(state, required[0]!, true, 0, 0, new Date(), "money").state;
  const evidenceAfter = getPortfolioEvidence(state, "strategist");
  check("completed activity shows as demonstrated", evidenceAfter.find(entry => entry.activityId === required[0])?.level === "demonstrated");
  check("evidence count matches required-activity count exactly (no invented entries)", evidenceAfter.length === required.length);
}

// --- Hub summary: aggregates existing state only, band null when unset ---
{
  const fresh = createDefaultState();
  const eq = createDefaultEntrepreneurQuestState();
  const lq = createDefaultLeadershipQuestState();
  const summary = getHubSummary(fresh, eq, lq);
  check("fresh profile: hub summary band is null", summary.band === null);
  check("fresh profile: hub summary resume is null", summary.resume === null);
  check("fresh profile: hub summary recommendedNextMission is null (band unset)", summary.recommendedNextMission === null);
  check("fresh profile: hub summary has zero quest stamps (band unset)", summary.questStamps.length === 0);
  check("fresh profile: hub summary wallet balance matches state", summary.walletBalanceMinorUnits === fresh.walletBalanceMinorUnits);
}

// --- Recommended next mission: fresh explorer profile starts at Money Quest ---
{
  const state = { ...createDefaultState(), ageBand: "explorer" as const };
  const eq = createDefaultEntrepreneurQuestState();
  const lq = createDefaultLeadershipQuestState();
  const next = getRecommendedNextMission(state, eq, lq, "explorer");
  check("fresh explorer profile: recommended next mission is Money Quest's first required activity", next?.quest === "money" && next?.activityId === requiredCertificateActivities("explorer")[0]);
}

// --- Recommended next mission: follows `resume`'s quest first, not always quest order ---
{
  let state: LocalProgressState = { ...createDefaultState(), ageBand: "builder" };
  let eq = createDefaultEntrepreneurQuestState();
  eq = completeStage(eq, EQ_STAGES[0]!.id);
  state = recordLastActivity(state, "entrepreneur", EQ_STAGES[0]!.id);
  const lq = createDefaultLeadershipQuestState();
  const next = getRecommendedNextMission(state, eq, lq, "builder");
  check("last activity was entrepreneur -> recommendation continues entrepreneur, not money", next?.quest === "entrepreneur" && next?.activityId === EQ_STAGES[1]!.id);
}

// --- Recommended next mission: falls through to the next quest with something left once the resumed quest is fully done ---
{
  let state: LocalProgressState = { ...createDefaultState(), ageBand: "builder" };
  state = completeAllMoney(state, "builder");
  let eq = createDefaultEntrepreneurQuestState();
  for (const stage of EQ_STAGES) eq = completeStage(eq, stage.id);
  eq = completePitch(eq);
  eq = { ...eq, latestSimulatorRun: {} as SimulatorRun };
  state = recordLastActivity(state, "entrepreneur", "create-your-final-pitch");
  const lq = createDefaultLeadershipQuestState();
  const next = getRecommendedNextMission(state, eq, lq, "builder");
  check("money + entrepreneur done -> falls through to leadership (next in fixed order), not money again", next?.quest === "leadership" && next?.activityId === LQ_MISSIONS[0]!.id);
}

// --- Recommended next mission: null once every quest is genuinely complete for the band ---
{
  let state: LocalProgressState = { ...createDefaultState(), ageBand: "builder" };
  state = completeAllMoney(state, "builder");
  for (const id of requiredAiLessons("builder")) state = applyActivityCompletion(state, id, true, 0, 0, new Date(), "ai").state;
  let eq = createDefaultEntrepreneurQuestState();
  for (const stage of EQ_STAGES) eq = completeStage(eq, stage.id);
  eq = completePitch(eq);
  eq = { ...eq, latestSimulatorRun: {} as SimulatorRun };
  let lq = createDefaultLeadershipQuestState();
  for (const mission of LQ_MISSIONS) lq = completeMission(lq, mission.id);
  const next = getRecommendedNextMission(state, eq, lq, "builder");
  check("every quest complete for this band -> recommendation is null, never fabricated", next === null);
}

// --- Hub summary: never mutates its inputs (pure, read-only contract) ---
{
  const before = createDefaultState();
  const snapshot = JSON.stringify(before);
  const eq = createDefaultEntrepreneurQuestState();
  const eqSnapshot = JSON.stringify(eq);
  const lq = createDefaultLeadershipQuestState();
  const lqSnapshot = JSON.stringify(lq);
  getHubSummary(before, eq, lq);
  getQuestStamps(before, eq, lq, "explorer");
  getCompetencyStamps(before.completedActivityIds, eq, lq, "explorer");
  getPortfolioEvidence(before, "explorer");
  getRecommendedNextMission(before, eq, lq, "explorer");
  check("getHubSummary/getQuestStamps/getCompetencyStamps/getPortfolioEvidence/getRecommendedNextMission never mutate their inputs", JSON.stringify(before) === snapshot && JSON.stringify(eq) === eqSnapshot && JSON.stringify(lq) === lqSnapshot);
}

if (failures > 0) {
  console.log(`\n${failures} failure(s).`);
  process.exit(1);
}
console.log("learning-hub/passport: all assertions passed.");
