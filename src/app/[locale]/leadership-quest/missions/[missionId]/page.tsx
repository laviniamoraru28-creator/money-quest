"use client";

import { useState, type ReactNode } from "react";
import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useLocalProgress } from "@/lib/local-progress/use-local-progress";
import { useLeadershipQuest } from "@/lib/leadership-quest/use-leadership-quest";
import { deriveDominantTag } from "@/lib/leadership-quest/state";
import {
  getLQMissionById,
  LQ_MISSIONS,
  LQ_EFFECTS,
  LQ_BADGE_IDS,
  LQ_MISSING_TASK_CLUE_IDS,
  LQ_TEAM_CONFLICT_SPOT_ITEM_IDS,
  LQ_MOTIVATION_SPOT_ITEM_IDS,
  LQ_DEADLINE_TOTAL_MINUTES,
  LQ_DEADLINE_CATEGORIES,
  LQ_PRESSURE_TEST_BUCKET_KEYS,
  LQ_PRESSURE_TEST_ITEMS,
  LQ_UH_OH_EVENTS,
  LQ_CHARACTER_IDS,
  type LQArchetypeId,
  type LQCharacterId,
} from "@/content/leadership-quest/structures";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { AdventureAvatar } from "@/components/AdventureAvatar";
import { MissionScene } from "@/components/leadership-quest/MissionScene";
import { MissionMechanic } from "@/game-engine/mechanics/MissionMechanic";
import { MatchMechanic } from "@/game-engine/mechanics/MatchMechanic";
import { SpotMechanic } from "@/game-engine/mechanics/SpotMechanic";
import { AllocateMechanic } from "@/game-engine/mechanics/AllocateMechanic";
import { SortMechanic } from "@/game-engine/mechanics/SortMechanic";
import type { MissionRound, MatchRound, SpotRound, AllocateRound, SortRound } from "@/game-engine/types";
import { ReadAloudButton } from "@/components/ui/ReadAloudButton";
import { explorerSpeechLang } from "@/lib/explorer/speech-lang";
import { ExplorerTeamMatch } from "@/components/leadership-quest/ExplorerTeamMatch";
import { ExplorerLeadershipDecision } from "@/components/leadership-quest/ExplorerLeadershipDecision";
import { BuilderOpening } from "@/components/lesson/BuilderOpening";
import { BuilderLeadershipComic } from "@/components/leadership-quest/BuilderLeadershipComic";

type LQRoundKind = "match" | "spot" | "allocate" | "sort" | "mission";

/** Every scoreable event id follows one of 5 naming suffixes, so which
 * mechanic renders it is derived from the id itself rather than a
 * second parallel lookup table to keep in sync with LQ_EFFECTS. */
function roundKindForEvent(eventId: string): LQRoundKind {
  if (eventId.endsWith("-match")) return "match";
  if (eventId.endsWith("-spot")) return "spot";
  if (eventId.endsWith("-allocate")) return "allocate";
  if (eventId.endsWith("-sort")) return "sort";
  return "mission";
}

export default function LeadershipQuestMissionPage() {
  const params = useParams<{ missionId: string }>();
  const uiLocale = useLocale();
  const t = useTranslations();
  const { state: progressState, isLoaded: progressLoaded, awardBadge } = useLocalProgress();
  const { state, isLoaded, recordChoice, completeMission, markUhOhSeen } = useLeadershipQuest();
  const [eventStepIndex, setEventStepIndex] = useState(0);
  const [revealedClueIds, setRevealedClueIds] = useState<string[]>([]);

  const missionId = params.missionId;
  const mission = getLQMissionById(missionId);

  if (!isLoaded || !progressLoaded) {
    return <div className="grid min-h-screen place-items-center bg-fog text-ink/70">{t("common.loading")}</div>;
  }

  if (!mission) {
    return (
      <main id="main-content" tabIndex={-1} className="grid min-h-screen place-items-center bg-fog px-sm text-center">
        <div>
          <p className="text-base text-ink/70">{t("errors.genericTryAgain")}</p>
          <Link href="/leadership-quest" className="mt-sm inline-block text-teal-text hover:underline">
            {t("leadershipQuest.hubTitle")}
          </Link>
        </div>
      </main>
    );
  }

  /** One shared handler for every scoreable choice/completion in this
   * page (match/spot/allocate/sort completions use a fixed "completed"
   * choiceKey) — awardBadge and recordChoice are two independent hooks'
   * state, so calling both in one click handler is safe; calling two
   * mutator callbacks from the SAME hook in one handler would not be
   * (each closes over this render's now-stale `state`), which is why
   * every button below triggers exactly one leadership-quest mutation. */
  function handleEventEffect(eventId: string, choiceKey: string) {
    recordChoice(eventId, choiceKey);
    const tag = LQ_EFFECTS[eventId]?.[choiceKey]?.archetypeTag as LQArchetypeId | undefined;
    if (tag === "the-listener") awardBadge(LQ_BADGE_IDS.goodListener);
    if (tag === "the-problem-solver") awardBadge(LQ_BADGE_IDS.problemSolver);
  }

  function handleFinishMission() {
    completeMission(mission!.id);
    if (mission!.id === "meet-your-team") awardBadge(LQ_BADGE_IDS.firstLeader);
    if (mission!.id === "first-challenge") awardBadge(LQ_BADGE_IDS.teamBuilder);
    if (mission!.id === "pressure-test") awardBadge(LQ_BADGE_IDS.calmUnderPressure);
    if (mission!.id === "final-challenge") awardBadge(LQ_BADGE_IDS.finalLeader);
  }

  const missionIndex = LQ_MISSIONS.findIndex((m) => m.id === mission.id);
  const nextMission = LQ_MISSIONS[missionIndex + 1];
  const isMissionAlreadyDone = state.completedMissionIds.includes(mission.id);
  const allEventsAnswered = eventStepIndex >= mission.eventIds.length;
  // Uh-oh moments (unexpected disruptions mid-mission) are reserved for
  // Strategist (12-14) - "managing uncertainty" is explicit in the
  // brief's Strategist activity list but absent from Builder's, and
  // each band's mission progress is already stored separately (see
  // band-scoped-storage.ts), so a Builder mission simply completes
  // without this detour rather than skipping or faking one.
  const isStrategist = progressState.ageBand === "strategist";
  const isExplorer = progressState.ageBand === "explorer";
  const isBuilder = progressState.ageBand === "builder";
  const uhOhForThisMission = LQ_UH_OH_EVENTS.find((e) => e.triggerAfterMissionId === mission.id);
  const showUhOh = allEventsAnswered && isStrategist && Boolean(uhOhForThisMission) && !state.uhOhEventsSeenIds.includes(uhOhForThisMission!.id);
  const uhOhAnswered = uhOhForThisMission ? state.leadershipChoices[uhOhForThisMission.id] !== undefined : false;
  const isDone = allEventsAnswered && !showUhOh;
  const currentEventId = allEventsAnswered ? undefined : mission.eventIds[eventStepIndex];
  const isFirstStep = eventStepIndex === 0;

  const title = t(`leadershipQuest.missions.${mission.id}.title`);
  const dialogueLines = isBuilder || (isFirstStep && !allEventsAnswered) ? (t.raw(`leadershipQuest.missions.${mission.id}.dialogue`) as { character: string; text: string }[]) : undefined;
  const alertText = isFirstStep && !allEventsAnswered ? t(`leadershipQuest.missions.${mission.id}.alertText`) : undefined;


  return (
    <div className="min-h-screen bg-fog px-sm py-lg">
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-[700px]">
        <Link
          href="/leadership-quest"
          className="inline-flex items-center justify-center gap-2xs rounded-sm border-[1.5px] border-teal bg-transparent px-sm py-2xs text-base font-medium text-teal-text transition-colors duration-quick hover:bg-teal/5"
        >
          <span aria-hidden="true">←</span> {t("leadershipQuest.hubTitle")}
        </Link>

        <Card variant="activity" className="mt-sm">
          {progressState.ageBand === "explorer" && (
            <div
              data-leadership-player-avatar
              aria-hidden="true"
              className="mb-sm overflow-hidden rounded-xl bg-gradient-to-b from-sky/20 to-white"
            >
              <AdventureAvatar animated size={96} />
            </div>
          )}
          <MissionScene
            title={title}
            alertText={isExplorer || isBuilder ? undefined : alertText}
            dialogueLines={isExplorer || isBuilder ? undefined : dialogueLines?.map((line) => ({ characterId: line.character as LQCharacterId, text: line.text }))}
          >
            <MissionOpening key={mission.id} title={title} missionId={mission.id} lines={isBuilder ? dialogueLines : undefined}>
            <div data-builder-leadership-activity={isBuilder ? "" : undefined}>
            {!allEventsAnswered && currentEventId && (
              <MissionEventBody
                key={currentEventId}
                mission={mission}
                eventId={currentEventId}
                revealedClueIds={revealedClueIds}
                setRevealedClueIds={setRevealedClueIds}
                currencyCode={progressState.currencyCode}
                uiLocale={uiLocale}
                isExplorer={isExplorer}
                isResolved={state.leadershipChoices[currentEventId] !== undefined}
                resolvedChoiceKey={state.leadershipChoices[currentEventId]}
                dominantTag={deriveDominantTag(state.reflectionHistory)}
                onEffect={handleEventEffect}
              />
            )}

            {!allEventsAnswered && currentEventId && state.leadershipChoices[currentEventId] !== undefined && (
              <>
                {!isExplorer && roundKindForEvent(currentEventId) !== "mission" && (
                  <p className="mt-sm rounded-md border border-teal/30 bg-teal/5 p-sm text-sm text-ink/80">
                    {t(`leadershipQuest.missions.${mission.id}.outro`)}
                  </p>
                )}
                {!isExplorer && mission.id === "meet-your-team" && currentEventId === "meet-your-team-match" && (
                  <div className="mt-sm grid gap-2xs sm:grid-cols-2">
                    {LQ_CHARACTER_IDS.map((characterId) => (
                      <div key={characterId} className="rounded-md border border-ink/10 bg-white p-sm">
                        <p className="font-semibold text-ink">{t(`leadershipQuest.characters.${characterId}.name`)}</p>
                        <p className="mt-2xs text-sm text-ink/70">{t(`leadershipQuest.characters.${characterId}.personality`)}</p>
                        <p className="mt-2xs text-xs text-ink/70">💪 {t(`leadershipQuest.characters.${characterId}.strength`)}</p>
                        <p className="mt-2xs text-xs text-ink/70">🌱 {t(`leadershipQuest.characters.${characterId}.challenge`)}</p>
                        <p className="mt-2xs text-xs text-ink/70">❤️ {t(`leadershipQuest.characters.${characterId}.interest`)}</p>
                        <p className="mt-2xs text-xs text-ink/70">💬 {t(`leadershipQuest.characters.${characterId}.communicationStyle`)}</p>
                      </div>
                    ))}
                  </div>
                )}
                <Button variant="quest-primary" className="mt-sm w-full" onClick={() => setEventStepIndex((i) => i + 1)}>
                  {isExplorer ? <><span aria-hidden="true" className="text-2xl">▶</span><span className="sr-only">{t("leadershipQuest.continueButton")}</span></> : t("leadershipQuest.continueButton")}
                </Button>
              </>
            )}

            {showUhOh && uhOhForThisMission && (
              <div className="mt-md border-t border-ink/10 pt-md">
                <UhOhEventBody
                  uhOhId={uhOhForThisMission.id}
                  currencyCode={progressState.currencyCode}
                  uiLocale={uiLocale}
                  isExplorer={progressState.ageBand === "explorer"}
                  isResolved={uhOhAnswered}
                  onEffect={handleEventEffect}
                />
                {uhOhAnswered && (
                  <Button variant="quest-primary" className="mt-sm w-full" onClick={() => markUhOhSeen(uhOhForThisMission.id)}>
                    {t("leadershipQuest.continueButton")}
                  </Button>
                )}
              </div>
            )}

            {isDone && (
              <div className="mt-md border-t border-ink/10 pt-md">
                {!isMissionAlreadyDone ? (
                  <Button variant="quest-primary" className="w-full" onClick={handleFinishMission}>
                    {t("leadershipQuest.finishMissionButton")}
                  </Button>
                ) : (
                  <div className="grid gap-2xs">
                    <p className="text-sm font-medium text-success-text">✓ {t("leadershipQuest.missionCompleteBadge")}</p>
                    {nextMission ? (
                      <Link href={`/leadership-quest/missions/${nextMission.id}`}>
                        <Button variant="quest-primary" className="w-full">
                          {t("leadershipQuest.continueToNextMissionButton")}
                        </Button>
                      </Link>
                    ) : (
                      <Link href="/leadership-quest/profile">
                        <Button variant="reward" className="w-full">
                          {t("leadershipQuest.profileLink")}
                        </Button>
                      </Link>
                    )}
                    <Link href="/leadership-quest" className="text-center text-sm text-teal-text hover:underline">
                      {t("leadershipQuest.backToTeamHub")}
                    </Link>
                  </div>
                )}
              </div>
            )}
            </div>
            </MissionOpening>
          </MissionScene>
        </Card>
      </main>
    </div>
  );
}

function MissionEventBody({
  mission,
  eventId,
  revealedClueIds,
  setRevealedClueIds,
  currencyCode,
  uiLocale,
  isExplorer,
  isResolved,
  resolvedChoiceKey,
  dominantTag,
  onEffect,
}: {
  mission: ReturnType<typeof getLQMissionById>;
  eventId: string;
  revealedClueIds: string[];
  setRevealedClueIds: (updater: (prev: string[]) => string[]) => void;
  currencyCode: string;
  uiLocale: string;
  isExplorer: boolean;
  isResolved: boolean;
  resolvedChoiceKey?: string;
  dominantTag: LQArchetypeId | null;
  onEffect: (eventId: string, choiceKey: string) => void;
}) {
  const t = useTranslations();
  const [attempt, setAttempt] = useState(0);
  const [needsRetry, setNeedsRetry] = useState(false);
  function handleGradedAnswer(isCorrect: boolean) {
    if (isCorrect) onEffect(eventId, "completed");
    else setNeedsRetry(true);
  }
  const withRetry = (mechanic: ReactNode) => <>
    {mechanic}
    {needsRetry && <Button variant="secondary" className="mt-sm w-full" onClick={() => {
      setAttempt(current => current + 1);
      setNeedsRetry(false);
    }}>{t("common.tryAgain")}</Button>}
  </>;
  if (!mission) return null;
  const kind = roundKindForEvent(eventId);

  if (kind === "mission" && isExplorer) {
    const allChoices = t.raw(`leadershipQuest.missions.${mission.id}.events.${eventId}.choices`) as MissionRound["choices"];
    const situation = eventId === "final-challenge-choice-1"
      ? t(`leadershipQuest.missions.final-challenge.events.final-challenge-choice-1.situationByTag.${dominantTag ?? "none"}`)
      : t(`leadershipQuest.missions.${mission.id}.events.${eventId}.situation`);
    return <ExplorerLeadershipDecision
      eventId={eventId}
      situation={situation}
      choices={allChoices}
      resolvedChoiceKey={resolvedChoiceKey}
      onChoose={(choiceKey) => onEffect(eventId, choiceKey)}
    />;
  }

  if (kind === "match" && mission.matchPairs) {
    const pairs = mission.matchPairs.map(p => ({
      id: p.id,
      characterId: p.characterId,
      left: t(`leadershipQuest.missions.${mission.id}.tasks.${p.id}`),
      right: t(`leadershipQuest.characters.${p.characterId}.name`),
    }));
    if (isExplorer) return <ExplorerTeamMatch pairs={pairs} resolved={isResolved}
      complete={() => handleGradedAnswer(true)} />;
    const round: MatchRound = {
      id: eventId, mechanic: "match", prompt: "", hint: "", explanation: "", pairs,
    };
    return withRetry(<>
      <MatchMechanic key={attempt}
          round={round}
          currencyCode={currencyCode}
          uiLocale={uiLocale}
          usesCurrency={false}
          isExplorer={isExplorer}
          onAnswer={handleGradedAnswer}
          isResolved={isResolved}
        />
    </>);
  }

  if (kind === "spot") {
    const fullItemIds = eventId === "team-conflict-spot" ? LQ_TEAM_CONFLICT_SPOT_ITEM_IDS : LQ_MOTIVATION_SPOT_ITEM_IDS;
    // Explorer sees 3 of the existing 5 items (both genuinely suspicious
    // ones, plus 1 neutral distractor) instead of all 5 - fewer things to
    // read and weigh at once, same existing text, same two true answers.
    const itemIds = isExplorer
      ? [...fullItemIds.filter((item) => item.isSuspicious), ...fullItemIds.filter((item) => !item.isSuspicious).slice(0, 1)]
      : fullItemIds;
    const scenarioKey = eventId === "team-conflict-spot" ? "leadershipQuest.missions.team-conflict.spotScenario" : "leadershipQuest.missions.motivation-problem.spotScenario";
    const itemTextNamespace = eventId === "team-conflict-spot" ? "leadershipQuest.spotItems.teamConflict" : "leadershipQuest.spotItems.motivationProblem";
    const round: SpotRound = {
      id: eventId,
      mechanic: "spot",
      prompt: "",
      hint: "",
      explanation: "",
      scenario: t(scenarioKey),
      items: itemIds.map((item) => ({ id: item.id, text: t(`${itemTextNamespace}.${item.id}`), isSuspicious: item.isSuspicious })),
    };
    return withRetry(<>
      {isExplorer && <div className="mb-xs flex justify-center"><ReadAloudButton text={[round.scenario, ...round.items.map(item => item.text)].join(". ")} uiLocale={explorerSpeechLang()} /></div>}
      <SpotMechanic key={attempt}
          round={round}
          currencyCode={currencyCode}
          uiLocale={uiLocale}
          usesCurrency={false}
          isExplorer={isExplorer}
          onAnswer={handleGradedAnswer}
          isResolved={isResolved}
        />
    </>);
  }

  if (kind === "allocate") {
    const round: AllocateRound = {
      id: eventId,
      mechanic: "allocate",
      prompt: "",
      hint: "",
      explanation: "",
      totalMinorUnits: LQ_DEADLINE_TOTAL_MINUTES,
      categories: LQ_DEADLINE_CATEGORIES.map((c) => ({ key: c.key, label: t(`leadershipQuest.missions.the-deadline.tasks.${c.key}`) })),
      targets: LQ_DEADLINE_CATEGORIES.map((c) => ({ categoryKey: c.key, targetMinorUnits: c.targetMinutes, toleranceMinorUnits: c.toleranceMinutes })),
    };
    return withRetry(<>
      {isExplorer && <div className="mb-xs flex justify-center"><ReadAloudButton text={round.categories.map(category => category.label).join(". ")} uiLocale={explorerSpeechLang()} /></div>}
      <AllocateMechanic key={attempt}
          round={round}
          currencyCode={currencyCode}
          uiLocale={uiLocale}
          usesCurrency={false}
          isExplorer={isExplorer}
          onAnswer={handleGradedAnswer}
          isResolved={isResolved}
        />
    </>);
  }

  if (kind === "sort") {
    // Explorer sees 1 item per bucket (3 of the existing 5) instead of
    // all 5 - every bucket still appears, same existing item text.
    const sortItems = isExplorer
      ? LQ_PRESSURE_TEST_BUCKET_KEYS.map((bucketKey) => LQ_PRESSURE_TEST_ITEMS.find((item) => item.correctBucketKey === bucketKey)!)
      : LQ_PRESSURE_TEST_ITEMS;
    const round: SortRound = {
      id: eventId,
      mechanic: "sort",
      prompt: "",
      hint: "",
      explanation: "",
      buckets: LQ_PRESSURE_TEST_BUCKET_KEYS.map((key) => ({ key, label: t(`leadershipQuest.missions.pressure-test.buckets.${key}`) })),
      items: sortItems.map((item) => ({ id: item.id, label: t(`leadershipQuest.missions.pressure-test.problems.${item.id}`), correctBucketKey: item.correctBucketKey })),
    };
    return withRetry(<>
      {isExplorer && <div className="mb-xs flex justify-center"><ReadAloudButton text={[...round.items.map(item => item.label), ...round.buckets.map(bucket => bucket.label)].join(". ")} uiLocale={explorerSpeechLang()} /></div>}
      <SortMechanic key={attempt}
          round={round}
          currencyCode={currencyCode}
          uiLocale={uiLocale}
          usesCurrency={false}
          isExplorer={isExplorer}
          onAnswer={handleGradedAnswer}
          isResolved={isResolved}
        />
    </>);
  }

  // "mission" kind — a real branching decision, or the missing-task
  // investigate-then-decide flow, or the final-challenge choice whose
  // framing text depends on the child's dominant archetype so far.
  // Older bands retain the full text-supported branching decision.
  const allChoices = t.raw(`leadershipQuest.missions.${mission.id}.events.${eventId}.choices`) as MissionRound["choices"];
  const choices = allChoices;
  let situation: string;
  if (eventId === "final-challenge-choice-1") {
    situation = t(`leadershipQuest.missions.final-challenge.events.final-challenge-choice-1.situationByTag.${dominantTag ?? "none"}`);
  } else {
    situation = t(`leadershipQuest.missions.${mission.id}.events.${eventId}.situation`);
  }
  const round: MissionRound = { id: eventId, mechanic: "mission", prompt: "", hint: "", explanation: "", situation, choices };

  return (
    <div>
      {mission.id === "missing-task" && eventId === "missing-task-choice" && !isExplorer && (
        <div className="mb-sm">
          <p className="text-sm font-medium">{t("leadershipQuest.missions.missing-task.investigateLabel")}</p>
          <div className="mt-2xs grid gap-2xs sm:grid-cols-3">
            {LQ_MISSING_TASK_CLUE_IDS.map((clueId) => {
              const isRevealed = revealedClueIds.includes(clueId);
              return (
                <button
                  key={clueId}
                  type="button"
                  onClick={() => setRevealedClueIds((prev) => (prev.includes(clueId) ? prev : [...prev, clueId]))}
                  className={[
                    "min-h-touch-min-child rounded-sm border-2 px-sm py-2xs text-left text-sm",
                    isRevealed ? "border-teal bg-teal/5 text-ink" : "border-ink/15 text-ink/70",
                  ].join(" ")}
                >
                  {isRevealed ? t(`leadershipQuest.missions.missing-task.investigate.${clueId}`) : t("entrepreneurQuest.problemFlow.tapToReveal")}
                </button>
              );
            })}
          </div>
        </div>
      )}
      {isExplorer && <ReadAloudButton text={situation} uiLocale={explorerSpeechLang()} />}
      <MissionMechanic
        round={round}
        currencyCode={currencyCode}
        uiLocale={uiLocale}
        usesCurrency={false}
        isExplorer={isExplorer}
        onAnswer={(_isCorrect, choiceKey) => {
          if (choiceKey) onEffect(eventId, choiceKey);
        }}
        isResolved={isResolved}
      />
    </div>
  );
}

function UhOhEventBody({
  uhOhId,
  currencyCode,
  uiLocale,
  isExplorer,
  isResolved,
  onEffect,
}: {
  uhOhId: string;
  currencyCode: string;
  uiLocale: string;
  isExplorer: boolean;
  isResolved: boolean;
  onEffect: (eventId: string, choiceKey: string) => void;
}) {
  const t = useTranslations();
  const choices = t.raw(`leadershipQuest.uhOh.${uhOhId}.choices`) as MissionRound["choices"];
  const situation = t(`leadershipQuest.uhOh.${uhOhId}.situation`);
  const round: MissionRound = {
    id: uhOhId,
    mechanic: "mission",
    prompt: "",
    hint: "",
    explanation: "",
    situation,
    choices,
  };
  return (
    <div>
      <p className="rounded-md border-2 border-coral/40 bg-coral/5 p-sm text-base font-medium text-ink">
        <span aria-hidden="true">⚠️</span> {t(`leadershipQuest.uhOh.${uhOhId}.title`)}
      </p>
      <div className="mt-sm">
        {isExplorer && <ReadAloudButton text={situation} uiLocale={explorerSpeechLang()} />}
        <MissionMechanic
          round={round}
          currencyCode={currencyCode}
          uiLocale={uiLocale}
          usesCurrency={false}
          isExplorer={isExplorer}
          onAnswer={(_isCorrect, choiceKey) => {
            if (choiceKey) onEffect(uhOhId, choiceKey);
          }}
          isResolved={isResolved}
        />
      </div>
    </div>
  );
}

function MissionOpening({title, missionId, lines, children}: {
  title: string;
  missionId: string;
  lines?: {character: string; text: string}[];
  children: ReactNode;
}) {
  if (!lines?.length) return <>{children}</>;
  return <BuilderOpening stageId={missionId} title={title} renderStory={finish =>
    <BuilderLeadershipComic title={title} onComplete={finish}
      lines={lines.map(line => ({characterId: line.character as LQCharacterId, text: line.text}))} />
  }>{children}</BuilderOpening>;
}
