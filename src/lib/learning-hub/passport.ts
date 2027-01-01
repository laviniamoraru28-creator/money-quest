import type { AgeBand, Quest } from "@/types/database.types";
import type { LocalProgressState } from "@/lib/local-progress/state";
import { getLastActivity, computeLevel } from "@/lib/local-progress/state";
import type { EntrepreneurQuestState } from "@/lib/entrepreneur-quest/state";
import type { LeadershipQuestState } from "@/lib/leadership-quest/state";
import { isCertificateEligible, requiredCertificateActivities } from "@/lib/certificates/eligibility";
import { isEntrepreneurCurriculumComplete, requiredAiLessons } from "@/lib/certificates/three-quest-eligibility";
import { EQ_STAGES } from "@/content/entrepreneur-quest/structures";
import { LQ_MISSIONS } from "@/content/leadership-quest/structures";

/**
 * My Learning Hub / My Adventure Passport — owner-approved
 * docs/PERSONAL-LEARNING-HUB.md, 3 December 2026. This file is
 * Claude's owned slice of that feature (shared state/contracts); Work
 * owns the UI built on top of it, the educational coordinator owns
 * the competency-stamp mapping below, Dot coordinates delivery.
 *
 * Deliberately pure, framework-free and read-only: every function
 * here only *derives* a view from state that already exists elsewhere
 * (LocalProgressState, EntrepreneurQuestState, LeadershipQuestState) —
 * nothing here creates a new certificate gate, writes a new
 * localStorage key, or invents a completion date that wasn't actually
 * recorded. That mirrors the doc's own instruction: "Reuse current
 * hooks... do not block current release on new passport scope."
 */

export type QuestStampStatus = "not_started" | "in_progress" | "completed";

export interface QuestStamp {
  quest: Quest;
  status: QuestStampStatus;
}

/**
 * Money Quest and AI Quest both have real per-band completion data
 * (completedActivityIds encodes the band in the activity id itself),
 * so their stamp is genuinely band-scoped. Entrepreneur Quest and
 * Leadership Quest do NOT — both are a single persistent
 * company/team with no AgeBand field anywhere in their state or
 * content structures (confirmed by reading
 * src/content/entrepreneur-quest/structures.ts and
 * src/content/leadership-quest/structures.ts). The doc's "each of
 * four quest tiles reflects actual band-scoped completion" is
 * therefore only true for 2 of the 4 quests under the current
 * architecture; EQ/LQ necessarily show the SAME status in all three
 * band chapters until/unless those quests are redesigned to be
 * band-aware, which is a separate decision, not something to
 * silently fake here.
 */
export function getQuestStamps(
  progress: LocalProgressState,
  entrepreneur: EntrepreneurQuestState,
  leadership: LeadershipQuestState,
  band: AgeBand
): QuestStamp[] {
  const completed = new Set(progress.completedActivityIds);

  const moneyRequired = requiredCertificateActivities(band);
  const moneyDone = moneyRequired.filter(id => completed.has(id)).length;
  const money: QuestStampStatus = moneyDone === 0 ? "not_started" : isCertificateEligible(progress.completedActivityIds, band) ? "completed" : "in_progress";

  const entrepreneurDone = entrepreneur.completedStageIds.length;
  const entrepreneurStatus: QuestStampStatus = entrepreneurDone === 0 ? "not_started" : isEntrepreneurCurriculumComplete(entrepreneur) ? "completed" : "in_progress";

  const leadershipDone = leadership.completedMissionIds.length;
  const leadershipStatus: QuestStampStatus = leadershipDone === 0 ? "not_started" : LQ_MISSIONS.every(mission => leadership.completedMissionIds.includes(mission.id)) ? "completed" : "in_progress";

  const aiRequired = requiredAiLessons(band);
  const aiDone = aiRequired.filter(id => completed.has(id)).length;
  const ai: QuestStampStatus = aiDone === 0 ? "not_started" : aiDone === aiRequired.length ? "completed" : "in_progress";

  return [
    { quest: "money", status: money },
    { quest: "entrepreneur", status: entrepreneurStatus },
    { quest: "leadership", status: leadershipStatus },
    { quest: "ai", status: ai },
  ];
}

export type CompetencyId = "saving" | "digital-payments" | "first-business" | "collaboration" | "digital-safety" | "ai-verification";

export interface CompetencyStamp {
  id: CompetencyId;
  earned: boolean;
  /** Always null: no per-activity completion date is recorded
   * anywhere in LocalProgressState today (only certificate-level
   * dates are), so there is nothing truthful to show here yet. The
   * doc explicitly allows for this ("date if recorded"). */
  earnedAt: null;
  /**
   * "proposed" for every entry below: the doc is explicit that exact
   * competency-to-activity mappings require educational review
   * against COMPETENCY-MATRIX.md, and that this registry's current
   * contents are "proposed initial examples", not an approved
   * mapping. Work's UI must not present a stamp with reviewStatus
   * "proposed" as if it were an approved assessment outcome.
   */
  reviewStatus: "proposed";
}

interface CompetencyDefinition {
  id: CompetencyId;
  /** Returns the activity ids (already resolved to the given band
   * where the underlying quest is band-scoped) that stand as evidence
   * for this competency under the current, unreviewed mapping. */
  requiredIds: (band: AgeBand) => readonly string[];
}

/**
 * Proposed initial examples from docs/PERSONAL-LEARNING-HUB.md:
 * "saving, digital payments, first business, collaboration, digital
 * safety and AI verification." Mapped here to the closest existing,
 * real completion ids (Money Quest's ten topics via
 * src/content/curriculum/structures.ts's topic ids baked into lesson
 * ids, Entrepreneur Quest's first-sale milestone, Leadership Quest's
 * team-formation mission, and AI Quest's lessons) rather than left
 * unimplemented — but every one of these is a PROPOSAL pending the
 * educational coordinator's sign-off against COMPETENCY-MATRIX.md,
 * not a final mapping. Replacing the id lists below is expected to be
 * the actual outcome of that review.
 */
const COMPETENCY_REGISTRY: readonly CompetencyDefinition[] = [
  { id: "saving", requiredIds: band => requiredCertificateActivities(band).filter(id => id.includes("saving")) },
  { id: "digital-payments", requiredIds: band => requiredCertificateActivities(band).filter(id => id.includes("digital_money")) },
  { id: "first-business", requiredIds: () => ["make-your-first-sale"] },
  { id: "collaboration", requiredIds: () => ["meet-your-team"] },
  { id: "digital-safety", requiredIds: band => requiredCertificateActivities(band).filter(id => id.includes("scams")) },
  { id: "ai-verification", requiredIds: band => requiredAiLessons(band).slice(-1) },
];

export function getCompetencyStamps(
  completedActivityIds: readonly string[],
  entrepreneur: EntrepreneurQuestState,
  leadership: LeadershipQuestState,
  band: AgeBand
): CompetencyStamp[] {
  const completedMoney = new Set(completedActivityIds);
  const completedEntrepreneur = new Set(entrepreneur.completedStageIds);
  const completedLeadership = new Set(leadership.completedMissionIds);
  const completedAny = new Set([...completedMoney, ...completedEntrepreneur, ...completedLeadership]);

  return COMPETENCY_REGISTRY.map(definition => {
    const required = definition.requiredIds(band);
    const earned = required.length > 0 && required.every(id => completedAny.has(id));
    return { id: definition.id, earned, earnedAt: null, reviewStatus: "proposed" } satisfies CompetencyStamp;
  });
}

export type PortfolioEvidenceLevel = "not_started" | "started" | "demonstrated";

export interface PortfolioEvidenceEntry {
  activityId: string;
  level: PortfolioEvidenceLevel;
}

/**
 * Only "demonstrated" (a required certificate activity is actually in
 * completedActivityIds) can be populated truthfully today.
 * "started"/"practised" from the doc's "started/practised/
 * demonstrated" scale has no backing data anywhere in
 * LocalProgressState — there's no per-activity "attempted but not
 * completed" record, only the single most-recent lastActivityByBand
 * entry and the final completedActivityIds set. Rather than invent a
 * fake "started" status, every non-demonstrated required activity is
 * reported as "not_started" here; adding real "started" tracking is a
 * decision for Work+Claude together (it would mean a new persisted
 * field), not something to retrofit silently into this pass.
 */
export function getPortfolioEvidence(progress: LocalProgressState, band: AgeBand): PortfolioEvidenceEntry[] {
  const completed = new Set(progress.completedActivityIds);
  return requiredCertificateActivities(band).map(activityId => ({
    activityId,
    level: completed.has(activityId) ? "demonstrated" : "not_started",
  }));
}

/**
 * The next not-yet-completed activity id in a single quest's own
 * fixed content order, or null once that quest has nothing left.
 * Deliberately the SAME per-quest "what's left" logic `getQuestStamps`
 * already uses (requiredCertificateActivities/EQ_STAGES/LQ_MISSIONS/
 * requiredAiLessons), not a second, possibly-divergent definition of
 * progress — this is read-only and invents no new ordering.
 */
function nextIncompleteActivity(
  quest: Quest,
  progress: LocalProgressState,
  entrepreneur: EntrepreneurQuestState,
  leadership: LeadershipQuestState,
  band: AgeBand
): string | null {
  const completed = progress.completedActivityIds;
  switch (quest) {
    case "money":
      return requiredCertificateActivities(band).find(id => !completed.includes(id)) ?? null;
    case "entrepreneur": {
      const next = [...EQ_STAGES].sort((a, b) => a.order - b.order).find(stage => !entrepreneur.completedStageIds.includes(stage.id));
      return next ? next.id : null;
    }
    case "leadership": {
      const next = LQ_MISSIONS.find(mission => !leadership.completedMissionIds.includes(mission.id));
      return next ? next.id : null;
    }
    case "ai":
      return requiredAiLessons(band).find(id => !completed.includes(id)) ?? null;
  }
}

const QUEST_ORDER: readonly Quest[] = ["money", "entrepreneur", "leadership", "ai"];

/**
 * "Recommended next mission" (docs/PERSONAL-LEARNING-HUB.md) — distinct
 * from `resume` above (which points at wherever the child actually
 * left off, even mid-activity). This answers "what should I try next,
 * assuming that quest is done for now": the next incomplete step in
 * the quest the child most recently touched (so it reads as a natural
 * continuation of `resume`, not a competing suggestion), falling back
 * to the first quest in a fixed, documented order (money, entrepreneur,
 * leadership, ai) that still has something left. Never invents a
 * curriculum-sequencing opinion beyond each quest's own existing fixed
 * content order; returns null once every quest is genuinely complete
 * for this band rather than fabricate a recommendation.
 */
export function getRecommendedNextMission(
  progress: LocalProgressState,
  entrepreneur: EntrepreneurQuestState,
  leadership: LeadershipQuestState,
  band: AgeBand
): { quest: Quest; activityId: string } | null {
  const lastActivity = getLastActivity(progress);
  if (lastActivity) {
    const next = nextIncompleteActivity(lastActivity.quest, progress, entrepreneur, leadership, band);
    if (next) return { quest: lastActivity.quest, activityId: next };
  }
  for (const quest of QUEST_ORDER) {
    const next = nextIncompleteActivity(quest, progress, entrepreneur, leadership, band);
    if (next) return { quest, activityId: next };
  }
  return null;
}

export interface HubSummary {
  band: AgeBand | null;
  level: number;
  walletBalanceMinorUnits: number;
  resume: { quest: Quest; activityId: string } | null;
  recommendedNextMission: { quest: Quest; activityId: string } | null;
  questStamps: QuestStamp[];
}

export function getHubSummary(
  progress: LocalProgressState,
  entrepreneur: EntrepreneurQuestState,
  leadership: LeadershipQuestState
): HubSummary {
  const band = progress.ageBand;
  const lastActivity = getLastActivity(progress);
  return {
    band,
    level: computeLevel(progress.xpTotal),
    walletBalanceMinorUnits: progress.walletBalanceMinorUnits,
    resume: lastActivity ? { quest: lastActivity.quest, activityId: lastActivity.activityId } : null,
    recommendedNextMission: band ? getRecommendedNextMission(progress, entrepreneur, leadership, band) : null,
    questStamps: band ? getQuestStamps(progress, entrepreneur, leadership, band) : [],
  };
}

/** Explicitly out of this contract's scope: My Skills Portfolio's PDF
 * export (doc: "no numeric scores, PDF export") is a Work UI/rendering
 * concern, not shared state — this module only supplies the evidence
 * data in getPortfolioEvidence() above for Work to render into
 * whatever export format it chooses. */
