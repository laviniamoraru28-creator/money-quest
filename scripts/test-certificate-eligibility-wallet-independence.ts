/** Run with: npx tsx scripts/test-certificate-eligibility-wallet-independence.ts
 *
 * Locks in a specific product requirement from the Explorer
 * infrastructure-alignment brief: "Educational completion must depend
 * on demonstrated competencies, not maximum profit, accumulated
 * wealth or business level." The certificate/completion functions
 * already satisfy this by construction (their signatures only ever
 * take completed-id lists and boolean/structural completion flags —
 * never a wallet balance or a business's revenue/level) but that is
 * easy to break silently by adding a "richer business = extra credit"
 * shortcut later. This test makes that regression fail loudly: two
 * EntrepreneurQuestState fixtures with wildly different lifetime
 * revenue/costs/reputation/cash, otherwise identical, must always
 * produce the identical completion/eligibility result.
 */
import { createDefaultState as createDefaultEntrepreneurState } from "../src/lib/entrepreneur-quest/state";
import { createDefaultState as createDefaultLeadershipState } from "../src/lib/leadership-quest/state";
import { EQ_STAGES } from "../src/content/entrepreneur-quest/structures";
import { LQ_MISSIONS } from "../src/content/leadership-quest/structures";
import { isEntrepreneurCurriculumComplete, isFourQuestCertificateReady, requiredAiLessons } from "../src/lib/certificates/three-quest-eligibility";
import { isCertificateEligible, requiredCertificateActivities } from "../src/lib/certificates/eligibility";
import type { EntrepreneurQuestState } from "../src/lib/entrepreneur-quest/state";

let failures = 0;
function check(label: string, condition: boolean) {
  console.log(`${condition ? "✅" : "❌"} ${label}`);
  if (!condition) failures++;
}

function completedEntrepreneurState(overrides: Partial<EntrepreneurQuestState["stats"]>): EntrepreneurQuestState {
  const base = createDefaultEntrepreneurState();
  return {
    ...base,
    completedStageIds: EQ_STAGES.map((s) => s.id),
    pitchCompleted: true,
    latestSimulatorRun: {
      startingMoneyMinorUnits: 0, materialsMinorUnits: 0, packagingMinorUnits: 0, advertisingMinorUnits: 0,
      savedAsideMinorUnits: 0, unitsMade: 0, unitsSold: 0, salesMinorUnits: 0, costsMinorUnits: 0, profitMinorUnits: 0,
      remainingMoneyMinorUnits: 0,
    },
    stats: { ...base.stats, ...overrides },
  };
}

// --- Entrepreneur curriculum completion is identical regardless of business wealth ---
{
  const broke = completedEntrepreneurState({ revenueMinorUnits: 0, costsMinorUnits: 0, cashMinorUnits: 0, reputationOutOf5: 0 });
  const rich = completedEntrepreneurState({ revenueMinorUnits: 999_999_999, costsMinorUnits: 0, cashMinorUnits: 999_999_999, reputationOutOf5: 5 });
  check("isEntrepreneurCurriculumComplete is true for a financially broke business with all real stages/pitch/simulator done", isEntrepreneurCurriculumComplete(broke));
  check("isEntrepreneurCurriculumComplete is EQUALLY true for a wildly 'rich' business with the identical real completion signals", isEntrepreneurCurriculumComplete(rich));
  check("Business revenue/cash/reputation make no difference to the result at all", isEntrepreneurCurriculumComplete(broke) === isEntrepreneurCurriculumComplete(rich));

  const incompleteButRich = { ...rich, completedStageIds: [] };
  check("A business with ZERO real stage completions is NOT certificate-ready no matter how much revenue it has", !isEntrepreneurCurriculumComplete(incompleteButRich));
}

// --- The full four-quest certificate gate: identical business wealth sensitivity check ---
{
  const band = "explorer" as const;
  const moneyQuestIds = requiredCertificateActivities(band);
  const aiLessonIds = requiredAiLessons(band);
  const allMoneyQuestAndAiIds = [...moneyQuestIds, ...aiLessonIds];

  const leadership = { ...createDefaultLeadershipState(), completedMissionIds: LQ_MISSIONS.map((m) => m.id) };
  check("Sanity: the money-quest/AI completion ids alone satisfy isCertificateEligible", isCertificateEligible(allMoneyQuestAndAiIds, band));

  const broke = completedEntrepreneurState({ revenueMinorUnits: 0, costsMinorUnits: 0, cashMinorUnits: 0, reputationOutOf5: 0 });
  const rich = completedEntrepreneurState({ revenueMinorUnits: 999_999_999, costsMinorUnits: 0, cashMinorUnits: 999_999_999, reputationOutOf5: 5 });

  const readyBroke = isFourQuestCertificateReady(allMoneyQuestAndAiIds, band, broke, leadership);
  const readyRich = isFourQuestCertificateReady(allMoneyQuestAndAiIds, band, rich, leadership);
  check("The four-quest certificate is ready for a financially broke child who completed every real requirement", readyBroke);
  check("The four-quest certificate is EQUALLY ready for a 'rich' child with the identical real completion signals", readyRich);
  check("Business wealth makes no difference to four-quest certificate readiness", readyBroke === readyRich);
}

console.log(failures === 0 ? "\n✅ All certificate/wallet-independence checks passed." : `\n❌ ${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
