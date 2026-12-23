"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useLocalProgress } from "@/lib/local-progress/use-local-progress";
import { useLeadershipQuest } from "@/lib/leadership-quest/use-leadership-quest";
import { useCollaborativeProjects } from "@/lib/leadership-quest/use-collaborative-projects";
import type { CollaborativeProject, ProjectEventKind, ProjectRoleId } from "@/lib/leadership-quest/collaborative-projects";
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
import { BuilderLeadershipComic } from "@/components/leadership-quest/BuilderLeadershipComic";
import { BuilderOpening } from "@/components/lesson/BuilderOpening";
import { MissionMechanic } from "@/game-engine/mechanics/MissionMechanic";
import { MatchMechanic } from "@/game-engine/mechanics/MatchMechanic";
import { SpotMechanic } from "@/game-engine/mechanics/SpotMechanic";
import { AllocateMechanic } from "@/game-engine/mechanics/AllocateMechanic";
import { SortMechanic } from "@/game-engine/mechanics/SortMechanic";
import type { MissionRound, MatchRound, SpotRound, AllocateRound, SortRound } from "@/game-engine/types";
import { ReadAloudButton } from "@/components/ui/ReadAloudButton";
import { explorerSpeechLang } from "@/lib/explorer/speech-lang";

type LQRoundKind = "match" | "spot" | "allocate" | "sort" | "mission";
const EXPLORER_LEADERSHIP_PROJECTS = [
  {
    id: "explorer-community-garden",
    nameMissionId: "first-challenge",
    missionIds: ["meet-your-team", "first-challenge", "everyone-has-an-idea", "missing-task"],
  },
  {
    id: "explorer-community-fair",
    nameMissionId: "better-idea",
    missionIds: ["big-mistake", "angry-customer", "better-idea", "team-conflict"],
  },
  {
    id: "explorer-accessible-exhibition",
    nameMissionId: "final-challenge",
    missionIds: ["motivation-problem", "the-deadline", "pressure-test", "final-challenge"],
  },
] as const;

function explorerProjectForMission(missionId: string) {
  return EXPLORER_LEADERSHIP_PROJECTS.find((project) =>
    (project.missionIds as readonly string[]).includes(missionId)
  );
}

function explorerProjectProgressDelta(projectId: string, eventId: string): number {
  if (projectId === "explorer-accessible-exhibition") {
    return eventId === "final-challenge-choice-2" ? 4 : 12;
  }
  return 20;
}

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

function explorerProjectEventMeta(eventId: string): { kind: ProjectEventKind; involvedRoleIds: ProjectRoleId[] } {
  if (eventId === "meet-your-team-match" || eventId === "first-challenge-match" || eventId === "final-challenge-choice-2") {
    return { kind: "assistance", involvedRoleIds: ["organizer", "communicator", "resourceManager"] };
  }
  if (eventId === "missing-task-choice" || eventId === "motivation-problem-choice" || eventId === "the-deadline-choice") {
    return { kind: "assistance", involvedRoleIds: ["organizer"] };
  }
  if (eventId === "better-idea-choice") {
    return { kind: "assistance", involvedRoleIds: ["communicator"] };
  }
  if (eventId === "everyone-has-an-idea-choice") {
    return { kind: "assistance", involvedRoleIds: ["resourceManager"] };
  }
  if (eventId === "pressure-test-reflection") {
    return { kind: "assistance", involvedRoleIds: ["communicator", "resourceManager"] };
  }
  if (eventId === "big-mistake-choice" || eventId === "angry-customer-choice") {
    return { kind: "recovery", involvedRoleIds: ["resourceManager"] };
  }
  if (eventId === "team-conflict-choice") {
    return { kind: "conflictResolution", involvedRoleIds: ["organizer", "communicator"] };
  }
  return { kind: "decision", involvedRoleIds: [] };
}

type DesiredTeammateState = {
  roleId: ProjectRoleId;
  emotionId: string;
  difficultyId: string;
  assistanceGiven: boolean;
};

function desiredExplorerTeammateStates(project: CollaborativeProject, activeMissionId: string): DesiredTeammateState[] {
  const eventIds = new Set(project.decisions.map((decision) => decision.eventId));
  const desired: DesiredTeammateState[] = [];

  if (activeMissionId === "meet-your-team") {
    desired.push({
      roleId: "organizer",
      emotionId: eventIds.has("meet-your-team-match") ? "ready" : "unsure",
      difficultyId: "role-unclear",
      assistanceGiven: eventIds.has("meet-your-team-match"),
    });
  } else if (activeMissionId === "first-challenge") {
    desired.push({
      roleId: "organizer",
      emotionId: eventIds.has("first-challenge-match") ? "proud" : "focused",
      difficultyId: "project-setup",
      assistanceGiven: eventIds.has("first-challenge-match"),
    });
  } else if (activeMissionId === "final-challenge") {
    desired.push({
      roleId: "organizer",
      emotionId: eventIds.has("final-challenge-choice-2") ? "celebrating" : "focused",
      difficultyId: "final-coordination",
      assistanceGiven: eventIds.has("final-challenge-choice-2"),
    });
  } else if (activeMissionId === "the-deadline") {
    desired.push({
      roleId: "organizer",
      emotionId: eventIds.has("the-deadline-choice") ? "calm" : "worried",
      difficultyId: "deadline-pressure",
      assistanceGiven: eventIds.has("the-deadline-choice"),
    });
  } else if (eventIds.has("motivation-problem-choice")) {
    desired.push({ roleId: "organizer", emotionId: "energized", difficultyId: "low-energy", assistanceGiven: true });
  } else if (eventIds.has("motivation-problem-spot")) {
    desired.push({ roleId: "organizer", emotionId: "tired", difficultyId: "low-energy", assistanceGiven: false });
  } else if (eventIds.has("team-conflict-choice")) {
    desired.push({ roleId: "organizer", emotionId: "calm", difficultyId: "disagreement", assistanceGiven: true });
  } else if (eventIds.has("team-conflict-spot")) {
    desired.push({ roleId: "organizer", emotionId: "upset", difficultyId: "disagreement", assistanceGiven: false });
  } else if (eventIds.has("missing-task-choice")) {
    desired.push({ roleId: "organizer", emotionId: "relieved", difficultyId: "overloaded", assistanceGiven: true });
  }

  if (activeMissionId === "meet-your-team") {
    desired.push({
      roleId: "communicator",
      emotionId: eventIds.has("meet-your-team-match") ? "ready" : "unsure",
      difficultyId: "role-unclear",
      assistanceGiven: eventIds.has("meet-your-team-match"),
    });
  } else if (activeMissionId === "first-challenge") {
    desired.push({
      roleId: "communicator",
      emotionId: eventIds.has("first-challenge-match") ? "proud" : "focused",
      difficultyId: "project-setup",
      assistanceGiven: eventIds.has("first-challenge-match"),
    });
  } else if (activeMissionId === "final-challenge") {
    desired.push({
      roleId: "communicator",
      emotionId: eventIds.has("final-challenge-choice-2") ? "celebrating" : "focused",
      difficultyId: "final-coordination",
      assistanceGiven: eventIds.has("final-challenge-choice-2"),
    });
  } else if (activeMissionId === "pressure-test") {
    desired.push({
      roleId: "communicator",
      emotionId: eventIds.has("pressure-test-reflection") ? "calm" : "stressed",
      difficultyId: "time-pressure",
      assistanceGiven: eventIds.has("pressure-test-reflection"),
    });
  } else if (activeMissionId === "better-idea") {
    desired.push({
      roleId: "communicator",
      emotionId: eventIds.has("better-idea-choice") ? "proud" : "worried",
      difficultyId: "ignored-idea",
      assistanceGiven: eventIds.has("better-idea-choice"),
    });
  } else if (eventIds.has("team-conflict-choice")) {
    desired.push({ roleId: "communicator", emotionId: "calm", difficultyId: "disagreement", assistanceGiven: true });
  } else if (eventIds.has("team-conflict-spot")) {
    desired.push({ roleId: "communicator", emotionId: "upset", difficultyId: "disagreement", assistanceGiven: false });
  }

  if (activeMissionId === "meet-your-team") {
    desired.push({
      roleId: "resourceManager",
      emotionId: eventIds.has("meet-your-team-match") ? "ready" : "unsure",
      difficultyId: "role-unclear",
      assistanceGiven: eventIds.has("meet-your-team-match"),
    });
  } else if (activeMissionId === "first-challenge") {
    desired.push({
      roleId: "resourceManager",
      emotionId: eventIds.has("first-challenge-match") ? "proud" : "focused",
      difficultyId: "project-setup",
      assistanceGiven: eventIds.has("first-challenge-match"),
    });
  } else if (activeMissionId === "everyone-has-an-idea") {
    desired.push({
      roleId: "resourceManager",
      emotionId: eventIds.has("everyone-has-an-idea-choice") ? "included" : "left-out",
      difficultyId: "idea-exclusion",
      assistanceGiven: eventIds.has("everyone-has-an-idea-choice"),
    });
  } else if (activeMissionId === "final-challenge") {
    desired.push({
      roleId: "resourceManager",
      emotionId: eventIds.has("final-challenge-choice-2") ? "celebrating" : "focused",
      difficultyId: "final-coordination",
      assistanceGiven: eventIds.has("final-challenge-choice-2"),
    });
  } else if (activeMissionId === "pressure-test") {
    desired.push({
      roleId: "resourceManager",
      emotionId: eventIds.has("pressure-test-reflection") ? "calm" : "stressed",
      difficultyId: "time-pressure",
      assistanceGiven: eventIds.has("pressure-test-reflection"),
    });
  } else if (eventIds.has("angry-customer-choice")) {
    desired.push({ roleId: "resourceManager", emotionId: "calm", difficultyId: "upset-customer", assistanceGiven: true });
  } else if (activeMissionId === "angry-customer") {
    desired.push({ roleId: "resourceManager", emotionId: "worried", difficultyId: "upset-customer", assistanceGiven: false });
  } else if (eventIds.has("big-mistake-choice")) {
    desired.push({ roleId: "resourceManager", emotionId: "relieved", difficultyId: "broken-build", assistanceGiven: true });
  } else if (activeMissionId === "big-mistake") {
    desired.push({ roleId: "resourceManager", emotionId: "worried", difficultyId: "broken-build", assistanceGiven: false });
  }

  return desired;
}

function teammateStateIcon(emotionId: string | null | undefined, difficultyId: string | null | undefined, assistanceGiven: boolean): string {
  if (assistanceGiven) return emotionId === "energized" ? "🙂🔋✨" : "🙂🤝✨";
  if (difficultyId === "low-energy") return "😫🪫";
  if (difficultyId === "disagreement") return "😟🗯️";
  if (difficultyId === "overloaded") return "😟📦📦";
  if (difficultyId === "broken-build") return "😟🧱💥";
  if (difficultyId === "upset-customer") return "😟🗯️📦";
  if (difficultyId === "ignored-idea") return "😟💡🚫";
  if (difficultyId === "deadline-pressure" || difficultyId === "time-pressure") return "😟⏳";
  if (difficultyId === "role-unclear") return "😕❓";
  if (difficultyId === "project-setup") return "😟🧩";
  if (difficultyId === "idea-exclusion") return "😟💡🚫";
  if (difficultyId === "final-coordination") return "😟🧭";
  return "🙂";
}

function ExplorerPersistentProjectStatus({ project }: { project: CollaborativeProject }) {
  const t = useTranslations();
  return (
    <section
      data-explorer-project-status
      data-project-id={project.id}
      aria-label={t("leadershipQuest.teamStatus.title")}
      className="mb-sm rounded-xl border-2 border-teal/30 bg-teal/5 p-3"
    >
      <div className="grid grid-cols-4 gap-2 text-center">
        <span data-project-role="leader" role="img" aria-label={t("leadershipQuest.teamStatus.title")} className="flex min-h-14 flex-col items-center justify-center rounded-lg bg-white/80 text-2xl">
          <span aria-hidden="true">🧭</span>
        </span>
        {([
          ["organizer", "🧒🏼📋"],
          ["resourceManager", "🧒🏻🛠️"],
          ["communicator", "👧🏾💬"],
        ] as const).map(([roleId, avatar]) => {
          const teammate = project.teammates[roleId];
          const name = project.roles[roleId]?.teammateName ?? t("leadershipQuest.teamStatus.title");
          return (
            <span
              key={roleId}
              data-project-role={roleId}
              data-project-teammate={roleId}
              data-emotion={teammate?.emotionId ?? undefined}
              data-difficulty={teammate?.difficultyId ?? undefined}
              data-assisted={teammate?.assistanceGiven ? "true" : "false"}
              role="img"
              aria-label={name}
              className="flex min-h-14 min-w-0 flex-col items-center justify-center rounded-lg bg-white/80 leading-none"
            >
              <span aria-hidden="true" className="text-2xl">{avatar}</span>
              {teammate?.difficultyId && (
                <span aria-hidden="true" data-project-teammate-state className="mt-1 text-base">
                  {teammateStateIcon(teammate.emotionId, teammate.difficultyId, teammate.assistanceGiven)}
                </span>
              )}
            </span>
          );
        })}
      </div>
      <div
        role="progressbar"
        aria-label={t("leadershipQuest.teamStatus.progress")}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={project.progressPercent}
        className="mt-3 h-3 overflow-hidden rounded-full bg-white"
      >
        <div className="h-full rounded-full bg-teal" style={{ width: `${project.progressPercent}%` }} />
      </div>
      <div aria-hidden="true" className="mt-3 flex min-h-10 items-center justify-center gap-5 text-2xl">
        {project.resources.map((resource, index) => (
          <span key={resource.id} data-project-resource={index === 0 ? "energy" : "materials"}>
            {index === 0 ? "⚡" : "🧱"} {Math.max(0, Math.min(5, resource.amount))}
          </span>
        ))}
      </div>
    </section>
  );
}

export default function LeadershipQuestMissionPage() {
  const params = useParams<{ missionId: string }>();
  const uiLocale = useLocale();
  const t = useTranslations();
  const { state: progressState, isLoaded: progressLoaded, awardBadge } = useLocalProgress();
  const { state, isLoaded, recordChoice, completeMission, markUhOhSeen } = useLeadershipQuest();
  const {
    state: collaborativeState,
    isLoaded: collaborativeLoaded,
    startProject,
    switchToProject,
    addResource,
    recordDecision: recordProjectDecision,
    setTeammateEmotion,
    setTeammateDifficulty,
    giveAssistance,
  } = useCollaborativeProjects();
  const [eventStepIndex, setEventStepIndex] = useState(0);
  const [revealedClueIds, setRevealedClueIds] = useState<string[]>([]);

  const missionId = params.missionId;
  const mission = getLQMissionById(missionId);
  const explorerProjectDefinition = explorerProjectForMission(missionId);
  const explorerProjectId = explorerProjectDefinition?.id;
  const explorerProject = explorerProjectId ? collaborativeState.projects[explorerProjectId] : undefined;
  const projectName = explorerProjectDefinition
    ? t(`leadershipQuest.missions.${explorerProjectDefinition.nameMissionId}.title`)
    : "";
  const teamEnergyName = t("leadershipQuest.teamStatus.energy");
  const projectMaterialsName = t("leadershipQuest.missions.first-challenge.tasks.build-the-display");

  useEffect(() => {
    if (!collaborativeLoaded || progressState.ageBand !== "explorer" || !explorerProjectId || explorerProject) return;
    startProject(explorerProjectId, projectName, "leader", {
      organizer: t("leadershipQuest.characters.theo.name"),
      communicator: t("leadershipQuest.characters.priya.name"),
      resourceManager: t("leadershipQuest.characters.oren.name"),
    });
  }, [collaborativeLoaded, explorerProject, explorerProjectId, progressState.ageBand, projectName, startProject, t]);

  useEffect(() => {
    if (
      !collaborativeLoaded ||
      progressState.ageBand !== "explorer" ||
      !explorerProject ||
      !explorerProjectId ||
      collaborativeState.activeProjectId === explorerProjectId
    ) return;
    switchToProject(explorerProjectId);
  }, [
    collaborativeLoaded,
    collaborativeState.activeProjectId,
    explorerProject,
    explorerProjectId,
    progressState.ageBand,
    switchToProject,
  ]);

  useEffect(() => {
    if (!collaborativeLoaded || progressState.ageBand !== "explorer" || !explorerProject || !explorerProjectId) return;
    if (explorerProject.resources.length === 0) {
      addResource(explorerProjectId, teamEnergyName, 4);
      return;
    }
    if (explorerProject.resources.length === 1) {
      addResource(explorerProjectId, projectMaterialsName, 4);
    }
  }, [addResource, collaborativeLoaded, explorerProject, explorerProjectId, progressState.ageBand, projectMaterialsName, teamEnergyName]);

  useEffect(() => {
    if (
      !collaborativeLoaded ||
      progressState.ageBand !== "explorer" ||
      !mission ||
      !explorerProject ||
      !explorerProjectId ||
      explorerProject.resources.length < 2
    ) return;
    const eventId = mission.eventIds.find(
      (candidate) =>
        state.leadershipChoices[candidate] !== undefined &&
        !explorerProject.decisions.some((decision) => decision.eventId === candidate)
    );
    if (!eventId) return;
    const choiceKey = state.leadershipChoices[eventId];
    if (choiceKey === undefined) return;
    const meta = explorerProjectEventMeta(eventId);
    recordProjectDecision(
      explorerProjectId,
      eventId,
      choiceKey,
      `leadershipQuest.missions.${mission.id}.outro`,
      explorerProjectProgressDelta(explorerProjectId, eventId),
      meta
    );
  }, [
    collaborativeLoaded,
    explorerProject,
    explorerProjectId,
    mission,
    progressState.ageBand,
    recordProjectDecision,
    state.leadershipChoices,
  ]);

  useEffect(() => {
    if (!collaborativeLoaded || progressState.ageBand !== "explorer" || !explorerProject || !explorerProjectId) return;
    const desiredStates = desiredExplorerTeammateStates(explorerProject, missionId);
    for (const desired of desiredStates) {
      const current = explorerProject.teammates[desired.roleId];
      if (!current) continue;
      if (current.emotionId !== desired.emotionId) {
        setTeammateEmotion(explorerProjectId, desired.roleId, desired.emotionId);
        return;
      }
      if (current.difficultyId !== desired.difficultyId) {
        setTeammateDifficulty(explorerProjectId, desired.roleId, desired.difficultyId);
        return;
      }
      if (desired.assistanceGiven && !current.assistanceGiven) {
        giveAssistance(explorerProjectId, desired.roleId);
        return;
      }
    }
  }, [
    collaborativeLoaded,
    explorerProject,
    explorerProjectId,
    giveAssistance,
    missionId,
    progressState.ageBand,
    setTeammateDifficulty,
    setTeammateEmotion,
  ]);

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
  const uhOhForThisMission = LQ_UH_OH_EVENTS.find((e) => e.triggerAfterMissionId === mission.id);
  const showUhOh = allEventsAnswered && isStrategist && Boolean(uhOhForThisMission) && !state.uhOhEventsSeenIds.includes(uhOhForThisMission!.id);
  const uhOhAnswered = uhOhForThisMission ? state.leadershipChoices[uhOhForThisMission.id] !== undefined : false;
  const isDone = allEventsAnswered && !showUhOh;
  const currentEventId = allEventsAnswered ? undefined : mission.eventIds[eventStepIndex];
  const isFirstStep = eventStepIndex === 0;
  const isExplorer = progressState.ageBand === "explorer";
  const isPracticalExplorerMission = isExplorer && ["meet-your-team", "first-challenge", "everyone-has-an-idea", "missing-task", "big-mistake", "angry-customer", "better-idea", "team-conflict", "motivation-problem", "the-deadline", "pressure-test", "final-challenge"].includes(mission.id);

  const title = t(`leadershipQuest.missions.${mission.id}.title`);
  const dialogueLines = isFirstStep && !allEventsAnswered ? (t.raw(`leadershipQuest.missions.${mission.id}.dialogue`) as { character: string; text: string }[]) : undefined;
  const alertText = isFirstStep && !allEventsAnswered ? t(`leadershipQuest.missions.${mission.id}.alertText`) : undefined;
  const isBuilder = progressState.ageBand === "builder";

  return (
    <div className="min-h-screen bg-fog px-sm pt-lg pb-[9rem] sm:pb-lg">
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-[700px]">
        <Link
          href="/leadership-quest"
          className="inline-flex items-center justify-center gap-2xs rounded-sm border-[1.5px] border-teal bg-transparent px-sm py-2xs text-base font-medium text-teal-text transition-colors duration-quick hover:bg-teal/5"
        >
          <span aria-hidden="true">←</span> {t("leadershipQuest.hubTitle")}
        </Link>

        <Card variant="activity" className="mt-sm">
          <MissionActivityOpening key={mission.id} mission={mission} title={title} isBuilder={isBuilder} dialogueLines={dialogueLines}>
          {progressState.ageBand === "explorer" && (
            <>
              <div
                data-leadership-player-avatar
                aria-hidden="true"
                className="mb-sm overflow-hidden rounded-xl bg-gradient-to-b from-sky/20 to-white"
              >
                <AdventureAvatar animated size={96} />
              </div>
              {explorerProject && <ExplorerPersistentProjectStatus project={explorerProject} />}
            </>
          )}
          <MissionScene
            title={title}
            alertText={isPracticalExplorerMission ? undefined : alertText}
            dialogueLines={isPracticalExplorerMission ? undefined : dialogueLines?.map((line) => ({ characterId: line.character as LQCharacterId, text: line.text }))}
          >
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
                {roundKindForEvent(currentEventId) !== "mission" && !isPracticalExplorerMission && (
                  <p className="mt-sm rounded-md border border-teal/30 bg-teal/5 p-sm text-sm text-ink/80">
                    {t(`leadershipQuest.missions.${mission.id}.outro`)}
                  </p>
                )}
                {mission.id === "meet-your-team" && currentEventId === "meet-your-team-match" && !isExplorer && (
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
                <Button
                  data-continue-event={currentEventId}
                  variant="quest-primary"
                  className="fixed inset-x-sm bottom-[8rem] z-50 mt-sm w-auto shadow-lg sm:static sm:w-full sm:shadow-none"
                  onClick={() => setEventStepIndex((i) => i + 1)}
                >
                  {t("leadershipQuest.continueButton")}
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
          </MissionScene>
          </MissionActivityOpening>
        </Card>
      </main>
    </div>
  );
}

function MissionActivityOpening({mission, title, isBuilder, dialogueLines, children}: {
  mission: ReturnType<typeof getLQMissionById>;
  title: string;
  isBuilder: boolean;
  dialogueLines: { character: string; text: string }[] | undefined;
  children: ReactNode;
}) {
  if (!isBuilder || !dialogueLines?.length) return <>{children}</>;
  return (
    <BuilderOpening
      stageId={mission!.id}
      title={title}
      renderStory={(finish) => (
        <BuilderLeadershipComic
          title={title}
          lines={dialogueLines.map((line) => ({ characterId: line.character as LQCharacterId, text: line.text }))}
          finish={finish}
        />
      )}
    >
      {children}
    </BuilderOpening>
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

  if (isExplorer && eventId === "meet-your-team-match") {
    return (
      <ExplorerMeetTeam
        uiLocale={uiLocale}
        isResolved={isResolved}
        onComplete={() => onEffect(eventId, "completed")}
      />
    );
  }

  if (isExplorer && eventId === "meet-your-team-reflection") {
    return (
      <ExplorerTeamFeeling
        uiLocale={uiLocale}
        isResolved={isResolved}
        onComplete={(choiceKey) => onEffect(eventId, choiceKey)}
      />
    );
  }

  if (isExplorer && eventId === "first-challenge-match") {
    return (
      <ExplorerBuildFirstProject
        uiLocale={uiLocale}
        isResolved={isResolved}
        onComplete={() => onEffect(eventId, "completed")}
      />
    );
  }

  if (isExplorer && eventId === "everyone-has-an-idea-choice") {
    return (
      <ExplorerIncludeEveryIdea
        uiLocale={uiLocale}
        isResolved={isResolved}
        onComplete={() => onEffect(eventId, "combine-both-ideas")}
      />
    );
  }

  if (isExplorer && eventId === "missing-task-choice") {
    return (
      <ExplorerShareMissingTask
        uiLocale={uiLocale}
        isResolved={isResolved}
        onComplete={() => onEffect(eventId, "ask-what-happened")}
      />
    );
  }

  if (isExplorer && eventId === "big-mistake-choice") {
    return (
      <ExplorerRepairMistake
        uiLocale={uiLocale}
        isResolved={isResolved}
        onComplete={() => onEffect(eventId, "talk-privately")}
      />
    );
  }

  if (isExplorer && eventId === "angry-customer-choice") {
    return (
      <ExplorerCalmCustomer
        uiLocale={uiLocale}
        isResolved={isResolved}
        onComplete={() => onEffect(eventId, "apologise-and-fix-it")}
      />
    );
  }

  if (isExplorer && eventId === "better-idea-choice") {
    return (
      <ExplorerBuildBetterIdea
        uiLocale={uiLocale}
        isResolved={isResolved}
        onComplete={() => onEffect(eventId, "combine-ideas")}
      />
    );
  }

  if (isExplorer && eventId === "team-conflict-spot") {
    return (
      <ExplorerNoticeConflict
        uiLocale={uiLocale}
        isResolved={isResolved}
        onComplete={() => onEffect(eventId, "completed")}
      />
    );
  }

  if (isExplorer && eventId === "team-conflict-choice") {
    return (
      <ExplorerResolveConflict
        uiLocale={uiLocale}
        isResolved={isResolved}
        onComplete={() => onEffect(eventId, "find-common-ground")}
      />
    );
  }

  if (isExplorer && eventId === "motivation-problem-spot") {
    return (
      <ExplorerNoticeLowEnergy
        uiLocale={uiLocale}
        isResolved={isResolved}
        onComplete={() => onEffect(eventId, "completed")}
      />
    );
  }

  if (isExplorer && eventId === "motivation-problem-choice") {
    return (
      <ExplorerRestoreTeamEnergy
        uiLocale={uiLocale}
        isResolved={isResolved}
        onComplete={() => onEffect(eventId, "check-in-with-each-person")}
      />
    );
  }

  if (isExplorer && eventId === "the-deadline-allocate") {
    return (
      <ExplorerProtectDeadlinePriorities
        uiLocale={uiLocale}
        isResolved={isResolved}
        onComplete={() => onEffect(eventId, "completed")}
      />
    );
  }

  if (isExplorer && eventId === "the-deadline-choice") {
    return (
      <ExplorerShareDeadlinePlan
        uiLocale={uiLocale}
        isResolved={isResolved}
        onComplete={() => onEffect(eventId, "ask-the-team-what-to-cut")}
      />
    );
  }

  if (isExplorer && eventId === "pressure-test-sort") {
    return (
      <ExplorerTriagePressure
        uiLocale={uiLocale}
        isResolved={isResolved}
        onComplete={() => onEffect(eventId, "completed")}
      />
    );
  }

  if (isExplorer && eventId === "pressure-test-reflection") {
    return (
      <ExplorerSharePressure
        uiLocale={uiLocale}
        isResolved={isResolved}
        onComplete={() => onEffect(eventId, "ask-the-team-for-help")}
      />
    );
  }

  if (isExplorer && eventId === "final-challenge-match") {
    return (
      <ExplorerCoordinateFinalProject
        uiLocale={uiLocale}
        isResolved={isResolved}
        onComplete={() => onEffect(eventId, "completed")}
      />
    );
  }

  if (isExplorer && eventId === "final-challenge-choice-1") {
    return (
      <ExplorerFinalDecision
        eventId={eventId}
        uiLocale={uiLocale}
        isResolved={isResolved}
        resolvedChoiceKey={resolvedChoiceKey}
        acceptedChoiceKeys={["trust-the-team-to-handle-it", "ask-for-a-quick-check-in"]}
        choiceIcons={["🤝", "👀", "🔄"]}
        successIcon="🤝✨"
        retryIcon="🧒😣 · 👀 · ↻"
        onComplete={(choiceKey) => onEffect(eventId, choiceKey)}
      />
    );
  }

  if (isExplorer && eventId === "final-challenge-choice-2") {
    return (
      <ExplorerFinalDecision
        eventId={eventId}
        uiLocale={uiLocale}
        isResolved={isResolved}
        resolvedChoiceKey={resolvedChoiceKey}
        acceptedChoiceKeys={["celebrate-what-the-team-achieved", "thank-each-person-individually"]}
        choiceIcons={["🎉", "📋", "💛"]}
        successIcon="👧🏽 · 🧒🏻 · 👧🏾 · 🧒🏼 · ✨"
        retryIcon="😴 · 📋 · ↻"
        onComplete={(choiceKey) => onEffect(eventId, choiceKey)}
      />
    );
  }

  if (kind === "match" && mission.matchPairs) {
    const round: MatchRound = {
      id: eventId,
      mechanic: "match",
      prompt: "",
      hint: "",
      explanation: "",
      pairs: mission.matchPairs.map((p) => ({
        id: p.id,
        left: t(`leadershipQuest.missions.${mission.id}.tasks.${p.id}`),
        right: t(`leadershipQuest.characters.${p.characterId}.name`),
      })),
    };
    return withRetry(
      <MatchMechanic key={attempt}
        round={round}
        currencyCode={currencyCode}
        uiLocale={uiLocale}
        usesCurrency={false}
        isExplorer={isExplorer}
        onAnswer={handleGradedAnswer}
        isResolved={isResolved}
      />
    );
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
    return withRetry(
      <SpotMechanic key={attempt}
        round={round}
        currencyCode={currencyCode}
        uiLocale={uiLocale}
        usesCurrency={false}
        isExplorer={isExplorer}
        onAnswer={handleGradedAnswer}
        isResolved={isResolved}
      />
    );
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
    return withRetry(
      <AllocateMechanic key={attempt}
        round={round}
        currencyCode={currencyCode}
        uiLocale={uiLocale}
        usesCurrency={false}
        isExplorer={isExplorer}
        onAnswer={handleGradedAnswer}
        isResolved={isResolved}
      />
    );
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
    return withRetry(
      <SortMechanic key={attempt}
        round={round}
        currencyCode={currencyCode}
        uiLocale={uiLocale}
        usesCurrency={false}
        isExplorer={isExplorer}
        onAnswer={handleGradedAnswer}
        isResolved={isResolved}
      />
    );
  }

  // "mission" kind — a real branching decision, or the missing-task
  // investigate-then-decide flow, or the final-challenge choice whose
  // framing text depends on the child's dominant archetype so far.
  // Explorer sees only the first 2 of the existing choices (a simple,
  // mechanical reduction - not hand-curated per event) rather than all
  // 3-4: fewer simultaneous options to read and weigh, same existing
  // wording and consequences, never a new/invented choice.
  const allChoices = t.raw(`leadershipQuest.missions.${mission.id}.events.${eventId}.choices`) as MissionRound["choices"];
  const choices = isExplorer ? allChoices.slice(0, 2) : allChoices;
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

const EXPLORER_TEAM_ROLES = [
  { characterId: "nadia", taskId: "come-up-with-ideas", avatar: "👧🏽", roleIcon: "🎨" },
  { characterId: "oren", taskId: "fix-something-broken", avatar: "🧒🏻", roleIcon: "🛠️" },
  { characterId: "priya", taskId: "talk-to-a-visitor", avatar: "👧🏾", roleIcon: "💬" },
  { characterId: "theo", taskId: "keep-track-of-the-plan", avatar: "🧒🏼", roleIcon: "📋" },
] as const;

function ExplorerMeetTeam({
  uiLocale,
  isResolved,
  onComplete,
}: {
  uiLocale: string;
  isResolved: boolean;
  onComplete: () => void;
}) {
  const t = useTranslations();
  const [assignedCount, setAssignedCount] = useState(0);
  const [wrongRole, setWrongRole] = useState<string | null>(null);
  const current = EXPLORER_TEAM_ROLES[assignedCount];
  const narration = current
    ? [
      t(`leadershipQuest.characters.${current.characterId}.name`),
      t(`leadershipQuest.characters.${current.characterId}.strength`),
      ...EXPLORER_TEAM_ROLES.map((role) => t(`leadershipQuest.missions.meet-your-team.tasks.${role.taskId}`)),
    ].join(". ")
    : t("leadershipQuest.missions.meet-your-team.outro");

  function assignRole(taskId: string) {
    if (!current) return;
    if (taskId !== current.taskId) {
      setWrongRole(taskId);
      return;
    }
    setWrongRole(null);
    const nextCount = assignedCount + 1;
    setAssignedCount(nextCount);
    if (nextCount === EXPLORER_TEAM_ROLES.length) onComplete();
  }

  return (
    <section data-meet-team className="space-y-4 rounded-xl bg-white p-4 text-center">
      <ReadAloudButton text={narration} uiLocale={uiLocale} />

      <div aria-hidden="true" className="flex min-h-24 items-center justify-center gap-2 text-4xl">
        {isResolved ? (
          EXPLORER_TEAM_ROLES.map((person) => <span key={person.characterId}>{person.avatar}{person.roleIcon}</span>)
        ) : current ? (
          <>
            <span className="motion-safe:animate-bounce">{current.avatar}</span>
            <span>{wrongRole ? "😕" : "👋"}</span>
            <span>❓</span>
          </>
        ) : null}
      </div>

      {!isResolved && current && (
        <div className="grid grid-cols-2 gap-3">
          {EXPLORER_TEAM_ROLES.map((role) => (
            <button
              key={role.taskId}
              type="button"
              data-team-role={role.taskId}
              aria-label={`${t(`leadershipQuest.characters.${current.characterId}.name`)}: ${t(`leadershipQuest.missions.meet-your-team.tasks.${role.taskId}`)}`}
              className={[
                "min-h-24 rounded-xl border-2 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal",
                wrongRole === role.taskId ? "border-coral bg-coral/10" : "border-teal/60 bg-teal/5",
              ].join(" ")}
              onClick={() => assignRole(role.taskId)}
            >
              <span aria-hidden="true">{role.roleIcon}</span>
            </button>
          ))}
        </div>
      )}

      <div role="status" aria-live="polite" className="min-h-12 text-3xl">
        <span aria-hidden="true">
          {isResolved ? "🙂 · 🙂 · 🙂 · 🙂 · ✨" : wrongRole ? "😕 · ↻" : `${"✅ ".repeat(assignedCount)}👀`}
        </span>
        <span className="sr-only">{isResolved ? t("leadershipQuest.missions.meet-your-team.outro") : wrongRole ? t("common.tryAgain") : ""}</span>
      </div>
    </section>
  );
}

function ExplorerTeamFeeling({
  uiLocale,
  isResolved,
  onComplete,
}: {
  uiLocale: string;
  isResolved: boolean;
  onComplete: (choiceKey: string) => void;
}) {
  const t = useTranslations();
  const choices = t.raw("leadershipQuest.missions.meet-your-team.events.meet-your-team-reflection.choices") as MissionRound["choices"];
  const feelingIcons: Record<string, string> = {
    excited: "😄",
    "nervous-but-ready": "😬 👍",
    "not-sure-yet": "🤔",
  };
  const narration = [
    t("leadershipQuest.missions.meet-your-team.events.meet-your-team-reflection.situation"),
    ...choices.map((choice) => choice.label),
  ].join(". ");

  return (
    <section data-team-feeling className="space-y-4 rounded-xl bg-white p-4 text-center">
      <ReadAloudButton text={narration} uiLocale={uiLocale} />

      <div aria-hidden="true" className="text-4xl">
        {isResolved ? "🧒 🤝 👧🏽 🧒🏻 👧🏾 🧒🏼" : "👧🏽 🧒🏻 👧🏾 🧒🏼 · 💛"}
      </div>

      {!isResolved && (
        <div className="grid grid-cols-3 gap-3">
          {choices.map((choice) => (
            <button
              key={choice.key}
              type="button"
              data-team-feeling-choice={choice.key}
              aria-label={choice.label}
              className="min-h-24 min-w-0 rounded-xl border-2 border-teal bg-teal/5 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
              onClick={() => onComplete(choice.key)}
            >
              <span aria-hidden="true">{feelingIcons[choice.key]}</span>
            </button>
          ))}
        </div>
      )}

      <div role="status" aria-live="polite" className="min-h-12 text-3xl">
        <span aria-hidden="true">{isResolved ? "🙂 · 🙂 · 🙂 · 🙂 · 🙂 · ✨" : "👀"}</span>
        <span className="sr-only">{isResolved ? t("leadershipQuest.missions.meet-your-team.outro") : ""}</span>
      </div>
    </section>
  );
}

const EXPLORER_FIRST_PROJECT_ROLES = [
  { characterId: "nadia", taskId: "design-the-poster", avatar: "👧🏽", taskIcon: "🎨" },
  { characterId: "oren", taskId: "build-the-display", avatar: "🧒🏻", taskIcon: "🛠️" },
  { characterId: "priya", taskId: "explain-it-to-visitors", avatar: "👧🏾", taskIcon: "💬" },
  { characterId: "theo", taskId: "make-the-plan", avatar: "🧒🏼", taskIcon: "📋" },
] as const;

function ExplorerBuildFirstProject({
  uiLocale,
  isResolved,
  onComplete,
}: {
  uiLocale: string;
  isResolved: boolean;
  onComplete: () => void;
}) {
  const t = useTranslations();
  const [selectedPerson, setSelectedPerson] = useState<string | null>(null);
  const [assignedPeople, setAssignedPeople] = useState<string[]>([]);
  const [needsRetry, setNeedsRetry] = useState(false);
  const selectedRole = EXPLORER_FIRST_PROJECT_ROLES.find((role) => role.characterId === selectedPerson);
  const narration = [
    t("leadershipQuest.missions.first-challenge.alertText"),
    ...EXPLORER_FIRST_PROJECT_ROLES.map((role) => t(`leadershipQuest.missions.first-challenge.tasks.${role.taskId}`)),
  ].join(". ");

  function choosePerson(characterId: string) {
    if (assignedPeople.includes(characterId)) return;
    setSelectedPerson(characterId);
    setNeedsRetry(false);
  }

  function assignTask(taskId: string) {
    if (!selectedRole) return;
    if (selectedRole.taskId !== taskId) {
      setNeedsRetry(true);
      setSelectedPerson(null);
      return;
    }
    const nextAssigned = [...assignedPeople, selectedRole.characterId];
    setAssignedPeople(nextAssigned);
    setSelectedPerson(null);
    setNeedsRetry(false);
    if (nextAssigned.length === EXPLORER_FIRST_PROJECT_ROLES.length) onComplete();
  }

  return (
    <section data-first-project className="space-y-4 rounded-xl bg-white p-4 text-center">
      <ReadAloudButton text={narration} uiLocale={uiLocale} />

      <div aria-hidden="true" className="min-h-20 text-4xl">
        {isResolved
          ? EXPLORER_FIRST_PROJECT_ROLES.map((role) => <span key={role.characterId}>{role.avatar}{role.taskIcon} </span>)
          : selectedRole
            ? <span>{selectedRole.avatar} → ❓</span>
            : <span>{needsRetry ? "😕 · ↻" : "🏗️ · 👀"}</span>}
      </div>

      {!isResolved && (
        <>
          <div className="grid grid-cols-4 gap-2">
            {EXPLORER_FIRST_PROJECT_ROLES.map((role) => (
              <button
                key={role.characterId}
                type="button"
                data-project-person={role.characterId}
                aria-label={t(`leadershipQuest.characters.${role.characterId}.name`)}
                aria-pressed={selectedPerson === role.characterId}
                disabled={assignedPeople.includes(role.characterId)}
                className={[
                  "min-h-20 min-w-0 rounded-xl border-2 text-3xl disabled:opacity-40 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal",
                  selectedPerson === role.characterId ? "border-teal bg-teal/15" : "border-teal/60 bg-teal/5",
                ].join(" ")}
                onClick={() => choosePerson(role.characterId)}
              >
                <span aria-hidden="true">{role.avatar}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {EXPLORER_FIRST_PROJECT_ROLES.map((role) => {
              const isAssigned = assignedPeople.includes(role.characterId);
              return (
                <button
                  key={role.taskId}
                  type="button"
                  data-project-task={role.taskId}
                  aria-label={t(`leadershipQuest.missions.first-challenge.tasks.${role.taskId}`)}
                  disabled={!selectedRole || isAssigned}
                  className="min-h-24 rounded-xl border-2 border-sun/70 bg-sun/10 text-4xl disabled:opacity-40 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
                  onClick={() => assignTask(role.taskId)}
                >
                  <span aria-hidden="true">{isAssigned ? `${role.avatar} ${role.taskIcon} ✅` : role.taskIcon}</span>
                </button>
              );
            })}
          </div>
        </>
      )}

      <div role="status" aria-live="polite" className="min-h-12 text-3xl">
        <span aria-hidden="true">
          {isResolved ? "🎨 · 🛠️ · 💬 · 📋 · ✨" : needsRetry ? "😕 · ↻" : `${"✅ ".repeat(assignedPeople.length)}👀`}
        </span>
        <span className="sr-only">{isResolved ? t("leadershipQuest.missions.first-challenge.outro") : needsRetry ? t("common.tryAgain") : ""}</span>
      </div>
    </section>
  );
}

const EXPLORER_FINAL_PROJECT_SEQUENCE = [
  { characterId: "nadia", taskId: "come-up-with-the-idea", avatar: "👧🏽", taskIcon: "🎨" },
  { characterId: "theo", taskId: "keep-everyone-on-track", avatar: "🧒🏼", taskIcon: "📋" },
  { characterId: "oren", taskId: "build-the-thing", avatar: "🧒🏻", taskIcon: "🛠️" },
  { characterId: "priya", taskId: "present-it-to-people", avatar: "👧🏾", taskIcon: "💬" },
] as const;

function ExplorerCoordinateFinalProject({
  uiLocale,
  isResolved,
  onComplete,
}: {
  uiLocale: string;
  isResolved: boolean;
  onComplete: () => void;
}) {
  const t = useTranslations();
  const [completedSteps, setCompletedSteps] = useState(0);
  const [needsRetry, setNeedsRetry] = useState(false);
  const narration = [
    t("leadershipQuest.missions.final-challenge.alertText"),
    ...EXPLORER_FINAL_PROJECT_SEQUENCE.map((step) => t(`leadershipQuest.missions.final-challenge.tasks.${step.taskId}`)),
  ].join(". ");

  function chooseStep(taskId: string) {
    const expected = EXPLORER_FINAL_PROJECT_SEQUENCE[completedSteps];
    if (!expected || expected.taskId !== taskId) {
      setCompletedSteps(0);
      setNeedsRetry(true);
      return;
    }
    const nextStep = completedSteps + 1;
    setCompletedSteps(nextStep);
    setNeedsRetry(false);
    if (nextStep === EXPLORER_FINAL_PROJECT_SEQUENCE.length) onComplete();
  }

  return (
    <section data-final-project className="space-y-4 rounded-xl bg-white p-4 text-center">
      <ReadAloudButton text={narration} uiLocale={uiLocale} />

      <div aria-hidden="true" className="min-h-20 text-4xl">
        {isResolved
          ? "🎨 → 📋 → 🛠️ → 💬 → ✨"
          : needsRetry
            ? "🧩 · 😕 · ↻"
            : `${"✅ ".repeat(completedSteps)}${EXPLORER_FINAL_PROJECT_SEQUENCE[completedSteps]?.taskIcon ?? "✨"}`}
      </div>

      {!isResolved && (
        <div className="grid grid-cols-2 gap-3">
          {EXPLORER_FINAL_PROJECT_SEQUENCE.map((step, index) => (
            <button
              key={step.taskId}
              type="button"
              data-final-step={step.taskId}
              aria-label={`${t(`leadershipQuest.characters.${step.characterId}.name`)}: ${t(`leadershipQuest.missions.final-challenge.tasks.${step.taskId}`)}`}
              disabled={index < completedSteps}
              className="min-h-24 rounded-xl border-2 border-teal/60 bg-teal/5 text-4xl disabled:opacity-40 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
              onClick={() => chooseStep(step.taskId)}
            >
              <span aria-hidden="true">{step.avatar} {step.taskIcon}</span>
            </button>
          ))}
        </div>
      )}

      <div role="status" aria-live="polite" className="min-h-12 text-3xl">
        <span aria-hidden="true">{isResolved ? "👧🏽 · 🧒🏼 · 🧒🏻 · 👧🏾 · ✨" : needsRetry ? "😕 · ↻" : ""}</span>
        <span className="sr-only">{isResolved ? t("leadershipQuest.missions.final-challenge.outro") : needsRetry ? t("common.tryAgain") : ""}</span>
      </div>
    </section>
  );
}

function ExplorerFinalDecision({
  eventId,
  uiLocale,
  isResolved,
  resolvedChoiceKey,
  acceptedChoiceKeys,
  choiceIcons,
  successIcon,
  retryIcon,
  onComplete,
}: {
  eventId: "final-challenge-choice-1" | "final-challenge-choice-2";
  uiLocale: string;
  isResolved: boolean;
  resolvedChoiceKey?: string;
  acceptedChoiceKeys: string[];
  choiceIcons: string[];
  successIcon: string;
  retryIcon: string;
  onComplete: (choiceKey: string) => void;
}) {
  const t = useTranslations();
  const [retryChoiceKey, setRetryChoiceKey] = useState<string | null>(null);
  const namespace = `leadershipQuest.missions.final-challenge.events.${eventId}`;
  const choices = t.raw(`${namespace}.choices`) as Array<{ key: string; label: string; consequence: string }>;
  const situation = eventId === "final-challenge-choice-1"
    ? t(`${namespace}.situationByTag.none`)
    : t(`${namespace}.situation`);
  const resolvedChoice = choices.find((choice) => choice.key === resolvedChoiceKey);
  const retryChoice = choices.find((choice) => choice.key === retryChoiceKey);

  function choose(choiceKey: string) {
    if (acceptedChoiceKeys.includes(choiceKey)) {
      setRetryChoiceKey(null);
      onComplete(choiceKey);
      return;
    }
    setRetryChoiceKey(choiceKey);
  }

  return (
    <section data-final-decision={eventId} className="space-y-4 rounded-xl bg-white p-4 text-center">
      <ReadAloudButton text={[situation, ...choices.flatMap((choice) => [choice.label, choice.consequence])].join(". ")} uiLocale={uiLocale} />

      <div aria-hidden="true" className="min-h-20 text-4xl">
        {isResolved ? successIcon : retryChoiceKey ? retryIcon : eventId === "final-challenge-choice-1" ? "👥 · 🤔" : "🏗️ · ✨ · 🤔"}
      </div>

      {!isResolved && (
        <div className="grid grid-cols-3 gap-2">
          {choices.map((choice, index) => (
            <button
              key={choice.key}
              type="button"
              data-final-choice={choice.key}
              aria-label={choice.label}
              className="min-h-24 min-w-0 rounded-xl border-2 border-sun/70 bg-sun/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
              onClick={() => choose(choice.key)}
            >
              <span aria-hidden="true">{choiceIcons[index]}</span>
            </button>
          ))}
        </div>
      )}

      <div role="status" aria-live="polite" className="min-h-12 text-3xl">
        <span aria-hidden="true">{isResolved ? successIcon : retryChoiceKey ? retryIcon : ""}</span>
        <span className="sr-only">{isResolved ? resolvedChoice?.consequence : retryChoice?.consequence}</span>
      </div>
    </section>
  );
}

function ExplorerIncludeEveryIdea({
  uiLocale,
  isResolved,
  onComplete,
}: {
  uiLocale: string;
  isResolved: boolean;
  onComplete: () => void;
}) {
  const t = useTranslations();
  const [selected, setSelected] = useState<string[]>([]);
  const [needsRetry, setNeedsRetry] = useState(false);
  const people = [
    { id: "nadia", avatar: "👧🏽", idea: "🎨" },
    { id: "oren", avatar: "🧒🏻", idea: "🌱" },
  ] as const;
  const situation = t("leadershipQuest.missions.everyone-has-an-idea.events.everyone-has-an-idea-choice.situation");
  const choices = t.raw("leadershipQuest.missions.everyone-has-an-idea.events.everyone-has-an-idea-choice.choices") as MissionRound["choices"];
  const includeBoth = choices.find((choice) => choice.key === "combine-both-ideas")!.label;

  function toggleIdea(id: string) {
    if (isResolved) return;
    setSelected((current) => current.includes(id) ? current.filter((candidate) => candidate !== id) : [...current, id]);
    setNeedsRetry(false);
  }

  function sharePlan() {
    if (selected.length < people.length) {
      setNeedsRetry(true);
      return;
    }
    setNeedsRetry(false);
    onComplete();
  }

  return (
    <section data-include-every-idea className="space-y-4 rounded-xl bg-white p-4 text-center">
      <ReadAloudButton text={situation} uiLocale={uiLocale} />
      <div className="grid grid-cols-2 gap-3">
        {people.map((person) => {
          const included = isResolved || selected.includes(person.id);
          const name = t(`leadershipQuest.characters.${person.id}.name`);
          return (
            <button
              key={person.id}
              type="button"
              data-idea-person={person.id}
              aria-label={`${name}: ${person.idea}`}
              aria-pressed={included}
              disabled={isResolved}
              className={[
                "min-h-24 rounded-xl border-2 p-3 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal",
                included ? "border-teal bg-teal/10" : "border-ink/20 bg-fog",
              ].join(" ")}
              onClick={() => toggleIdea(person.id)}
            >
              <span aria-hidden="true">{person.avatar} {person.idea} {included ? "✓" : ""}</span>
            </button>
          );
        })}
      </div>

      <div aria-hidden="true" className="text-3xl">{isResolved ? "🎨 + 🌱 → 🤝 → ✨" : "🎨 + 🌱 → 🤝"}</div>

      {!isResolved && (
        <button
          type="button"
          data-share-ideas
          aria-label={includeBoth}
          disabled={selected.length === 0}
          className="min-h-20 w-full rounded-xl border-2 border-teal bg-teal/10 text-4xl disabled:cursor-not-allowed disabled:opacity-40"
          onClick={sharePlan}
        >
          <span aria-hidden="true">🤝</span>
        </button>
      )}

      <div role="status" aria-live="polite" className="min-h-10 text-3xl">
        <span aria-hidden="true">
          {isResolved ? "🙂 🎨 · 🙂 🌱 · ✨" : needsRetry ? "🙂 · 😟 · ↻" : selected.length === 0 ? "👀" : selected.length === 1 ? "🙂 · 🤔" : "🙂 · 🙂 · 🤝"}
        </span>
        <span className="sr-only">{isResolved ? includeBoth : needsRetry ? t("common.tryAgain") : ""}</span>
      </div>
    </section>
  );
}

function ExplorerShareMissingTask({
  uiLocale,
  isResolved,
  onComplete,
}: {
  uiLocale: string;
  isResolved: boolean;
  onComplete: () => void;
}) {
  const t = useTranslations();
  const [checkedIn, setCheckedIn] = useState(false);
  const [needsRetry, setNeedsRetry] = useState(false);
  const situation = t("leadershipQuest.missions.missing-task.events.missing-task-choice.situation");
  const choices = t.raw("leadershipQuest.missions.missing-task.events.missing-task-choice.choices") as MissionRound["choices"];
  const checkInLabel = choices.find((choice) => choice.key === "ask-what-happened")!.label;
  const workAloneLabel = choices.find((choice) => choice.key === "do-it-yourself-quietly")!.label;

  function workTogether() {
    setNeedsRetry(false);
    onComplete();
  }

  return (
    <section data-share-missing-task className="space-y-4 rounded-xl bg-white p-4 text-center">
      <ReadAloudButton text={situation} uiLocale={uiLocale} />

      <div aria-hidden="true" className="text-4xl">
        {isResolved ? "🧒 📦 · 🧑 📦 → ✅" : checkedIn ? "🧑 😟 · 📦 ❓" : "🧒 ✅ · 🧑 ❓"}
      </div>

      {!checkedIn && !isResolved && (
        <button
          type="button"
          data-check-teammate
          aria-label={checkInLabel}
          className="min-h-24 w-full rounded-xl border-2 border-teal bg-teal/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
          onClick={() => setCheckedIn(true)}
        >
          <span aria-hidden="true">🧒 → 🧑 ❓</span>
        </button>
      )}

      {checkedIn && !isResolved && (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            data-task-choice="together"
            aria-label={checkInLabel}
            className="min-h-24 rounded-xl border-2 border-teal bg-teal/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
            onClick={workTogether}
          >
            <span aria-hidden="true">🧒 🤝 🧑</span>
          </button>
          <button
            type="button"
            data-task-choice="alone"
            aria-label={workAloneLabel}
            className="min-h-24 rounded-xl border-2 border-ink/20 bg-fog text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
            onClick={() => setNeedsRetry(true)}
          >
            <span aria-hidden="true">🧒 📦📦</span>
          </button>
        </div>
      )}

      <div role="status" aria-live="polite" className="min-h-12 text-3xl">
        <span aria-hidden="true">{isResolved ? "🙂 📦 · 🙂 📦 · ✨" : needsRetry ? "😫 📦📦 · 😟 · ↻" : checkedIn ? "🤔" : "👀"}</span>
        <span className="sr-only">{isResolved ? checkInLabel : needsRetry ? t("common.tryAgain") : ""}</span>
      </div>
    </section>
  );
}

function ExplorerRepairMistake({
  uiLocale,
  isResolved,
  onComplete,
}: {
  uiLocale: string;
  isResolved: boolean;
  onComplete: () => void;
}) {
  const t = useTranslations();
  const [checkedIn, setCheckedIn] = useState(false);
  const [needsRetry, setNeedsRetry] = useState(false);
  const situation = t("leadershipQuest.missions.big-mistake.events.big-mistake-choice.situation");
  const choices = t.raw("leadershipQuest.missions.big-mistake.events.big-mistake-choice.choices") as MissionRound["choices"];
  const blameLabel = choices.find((choice) => choice.key === "blame-publicly")!.label;
  const repairLabel = choices.find((choice) => choice.key === "talk-privately")!.label;

  return (
    <section data-repair-mistake className="space-y-4 rounded-xl bg-white p-4 text-center">
      <ReadAloudButton text={situation} uiLocale={uiLocale} />

      <div aria-hidden="true" className="text-4xl">
        {isResolved ? "🧒 🤝 🧑 · 🧱✨" : checkedIn ? "🧒 🤝 🧑 · 🧱💥" : "🧑 😟 · 🧱💥"}
      </div>

      {!checkedIn && !isResolved && (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            data-mistake-choice="blame"
            aria-label={blameLabel}
            className="min-h-24 rounded-xl border-2 border-coral/40 bg-coral/5 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
            onClick={() => setNeedsRetry(true)}
          >
            <span aria-hidden="true">🧒 👉 🧑</span>
          </button>
          <button
            type="button"
            data-mistake-choice="private"
            aria-label={repairLabel}
            className="min-h-24 rounded-xl border-2 border-teal bg-teal/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
            onClick={() => {
              setNeedsRetry(false);
              setCheckedIn(true);
            }}
          >
            <span aria-hidden="true">🧒 🤲 🧑</span>
          </button>
        </div>
      )}

      {checkedIn && !isResolved && (
        <button
          type="button"
          data-rebuild-together
          aria-label={repairLabel}
          className="min-h-24 w-full rounded-xl border-2 border-teal bg-teal/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
          onClick={onComplete}
        >
          <span aria-hidden="true">🧒 🧱 + 🧑 🧱 → ✨</span>
        </button>
      )}

      <div role="status" aria-live="polite" className="min-h-12 text-3xl">
        <span aria-hidden="true">{isResolved ? "🙂 · 🙂 · 🧱✨" : needsRetry ? "😠 👉 · 😨 · 🧱💥 · ↻" : checkedIn ? "🙂 🤝 🙂" : "👀"}</span>
        <span className="sr-only">{isResolved ? repairLabel : needsRetry ? t("common.tryAgain") : ""}</span>
      </div>
    </section>
  );
}

function ExplorerCalmCustomer({
  uiLocale,
  isResolved,
  onComplete,
}: {
  uiLocale: string;
  isResolved: boolean;
  onComplete: () => void;
}) {
  const t = useTranslations();
  const [listened, setListened] = useState(false);
  const [needsRetry, setNeedsRetry] = useState(false);
  const situation = t("leadershipQuest.missions.angry-customer.events.angry-customer-choice.situation");
  const choices = t.raw("leadershipQuest.missions.angry-customer.events.angry-customer-choice.choices") as MissionRound["choices"];
  const listenLabel = choices.find((choice) => choice.key === "listen-first")!.label;
  const argueLabel = choices.find((choice) => choice.key === "explain-why-you-were-right")!.label;
  const fixLabel = choices.find((choice) => choice.key === "apologise-and-fix-it")!.label;

  return (
    <section data-calm-customer className="space-y-4 rounded-xl bg-white p-4 text-center">
      <ReadAloudButton text={situation} uiLocale={uiLocale} />

      <div aria-hidden="true" className="text-4xl">
        {isResolved ? "🧒 🤲 📦✨ · 🧑 🙂" : listened ? "🧒 👂 · 🧑 😌 · 📦💥" : "🧑 😠 · 📦💥"}
      </div>

      {!listened && !isResolved && (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            data-customer-choice="argue"
            aria-label={argueLabel}
            className="min-h-24 rounded-xl border-2 border-coral/40 bg-coral/5 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
            onClick={() => setNeedsRetry(true)}
          >
            <span aria-hidden="true">🧒 🗯️ 🧑</span>
          </button>
          <button
            type="button"
            data-customer-choice="listen"
            aria-label={listenLabel}
            className="min-h-24 rounded-xl border-2 border-teal bg-teal/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
            onClick={() => {
              setNeedsRetry(false);
              setListened(true);
            }}
          >
            <span aria-hidden="true">🧒 👂 🧑</span>
          </button>
        </div>
      )}

      {listened && !isResolved && (
        <button
          type="button"
          data-fix-customer-item
          aria-label={fixLabel}
          className="min-h-24 w-full rounded-xl border-2 border-teal bg-teal/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
          onClick={onComplete}
        >
          <span aria-hidden="true">🧒 🤲 📦✨</span>
        </button>
      )}

      <div role="status" aria-live="polite" className="min-h-12 text-3xl">
        <span aria-hidden="true">{isResolved ? "🙂 · 📦✨" : needsRetry ? "😡 · 📦💥 · ↻" : listened ? "😌 · 👂" : "👀"}</span>
        <span className="sr-only">{isResolved ? fixLabel : needsRetry ? t("common.tryAgain") : ""}</span>
      </div>
    </section>
  );
}

function ExplorerBuildBetterIdea({
  uiLocale,
  isResolved,
  onComplete,
}: {
  uiLocale: string;
  isResolved: boolean;
  onComplete: () => void;
}) {
  const t = useTranslations();
  const [testedTeamIdea, setTestedTeamIdea] = useState(false);
  const [needsRetry, setNeedsRetry] = useState(false);
  const situation = t("leadershipQuest.missions.better-idea.events.better-idea-choice.situation");
  const choices = t.raw("leadershipQuest.missions.better-idea.events.better-idea-choice.choices") as MissionRound["choices"];
  const keepLabel = choices.find((choice) => choice.key === "stick-with-your-idea")!.label;
  const teamLabel = choices.find((choice) => choice.key === "use-their-idea")!.label;
  const combineLabel = choices.find((choice) => choice.key === "combine-ideas")!.label;

  return (
    <section data-build-better-idea className="space-y-4 rounded-xl bg-white p-4 text-center">
      <ReadAloudButton text={situation} uiLocale={uiLocale} />

      <div aria-hidden="true" className="text-4xl">
        {isResolved ? "🧒 🟦 + 🧑 🔺 → 🏗️✨" : testedTeamIdea ? "🧒 🟦 · 🧑 🔺 → 🤔" : "🧒 🟦 · 🧑 🔺"}
      </div>

      {!testedTeamIdea && !isResolved && (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            data-idea-plan="original"
            aria-label={keepLabel}
            className="min-h-24 rounded-xl border-2 border-coral/40 bg-coral/5 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
            onClick={() => setNeedsRetry(true)}
          >
            <span aria-hidden="true">🧒 🟦🟦</span>
          </button>
          <button
            type="button"
            data-idea-plan="team"
            aria-label={teamLabel}
            className="min-h-24 rounded-xl border-2 border-teal bg-teal/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
            onClick={() => {
              setNeedsRetry(false);
              setTestedTeamIdea(true);
            }}
          >
            <span aria-hidden="true">🧒 👀 🧑 🔺</span>
          </button>
        </div>
      )}

      {testedTeamIdea && !isResolved && (
        <button
          type="button"
          data-combine-better-idea
          aria-label={combineLabel}
          className="min-h-24 w-full rounded-xl border-2 border-teal bg-teal/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
          onClick={onComplete}
        >
          <span aria-hidden="true">🧒 🟦 + 🧑 🔺 → 🏗️</span>
        </button>
      )}

      <div role="status" aria-live="polite" className="min-h-12 text-3xl">
        <span aria-hidden="true">{isResolved ? "🙂 · 🙂 · 🏗️✨" : needsRetry ? "🏗️💥 · 😟 · ↻" : testedTeamIdea ? "🙂 · 🙂 · 🤝" : "👀"}</span>
        <span className="sr-only">{isResolved ? combineLabel : needsRetry ? t("common.tryAgain") : ""}</span>
      </div>
    </section>
  );
}

function ExplorerNoticeConflict({
  uiLocale,
  isResolved,
  onComplete,
}: {
  uiLocale: string;
  isResolved: boolean;
  onComplete: () => void;
}) {
  const t = useTranslations();
  const [signals, setSignals] = useState<string[]>([]);
  const situation = t("leadershipQuest.missions.team-conflict.spotScenario");
  const yellLabel = t("leadershipQuest.spotItems.teamConflict.you-never-listen-to-me");
  const blameLabel = t("leadershipQuest.spotItems.teamConflict.youre-doing-this-on-purpose");
  const pauseLabel = t("leadershipQuest.missions.team-conflict.outro");

  function notice(signal: string) {
    setSignals((current) => current.includes(signal) ? current : [...current, signal]);
  }

  return (
    <section data-notice-conflict className="space-y-4 rounded-xl bg-white p-4 text-center">
      <ReadAloudButton text={situation} uiLocale={uiLocale} />

      <div aria-hidden="true" className="text-4xl">
        {isResolved ? "🧑 😌 · 🧑 😌 · ✋" : "🧑 😠 🗯️ · 👉 · 🧑 😠"}
      </div>

      {!isResolved && (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            data-conflict-signal="yell"
            aria-label={yellLabel}
            aria-pressed={signals.includes("yell")}
            className="min-h-24 rounded-xl border-2 border-coral/40 bg-coral/5 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
            onClick={() => notice("yell")}
          >
            <span aria-hidden="true">😠 🗯️</span>
          </button>
          <button
            type="button"
            data-conflict-signal="blame"
            aria-label={blameLabel}
            aria-pressed={signals.includes("blame")}
            className="min-h-24 rounded-xl border-2 border-coral/40 bg-coral/5 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
            onClick={() => notice("blame")}
          >
            <span aria-hidden="true">👉 😠</span>
          </button>
        </div>
      )}

      {signals.length === 2 && !isResolved && (
        <button
          type="button"
          data-pause-conflict
          aria-label={pauseLabel}
          className="min-h-24 w-full rounded-xl border-2 border-teal bg-teal/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
          onClick={onComplete}
        >
          <span aria-hidden="true">🧒 ✋ 🧑 🧑</span>
        </button>
      )}

      <div role="status" aria-live="polite" className="min-h-12 text-3xl">
        <span aria-hidden="true">{isResolved ? "😌 · 😌 · ✨" : signals.length === 2 ? "👀 · 👀 · ✋" : signals.length === 1 ? "👀" : "🔎"}</span>
        <span className="sr-only">{isResolved ? pauseLabel : ""}</span>
      </div>
    </section>
  );
}

function ExplorerResolveConflict({
  uiLocale,
  isResolved,
  onComplete,
}: {
  uiLocale: string;
  isResolved: boolean;
  onComplete: () => void;
}) {
  const t = useTranslations();
  const [heard, setHeard] = useState<string[]>([]);
  const [needsRetry, setNeedsRetry] = useState(false);
  const situation = t("leadershipQuest.missions.team-conflict.events.team-conflict-choice.situation");
  const choices = t.raw("leadershipQuest.missions.team-conflict.events.team-conflict-choice.choices") as MissionRound["choices"];
  const hearLabel = choices.find((choice) => choice.key === "hear-both-sides")!.label;
  const pickLabel = choices.find((choice) => choice.key === "pick-a-side")!.label;
  const commonLabel = choices.find((choice) => choice.key === "find-common-ground")!.label;

  function hearSide(side: string) {
    setNeedsRetry(false);
    setHeard((current) => current.includes(side) ? current : [...current, side]);
  }

  return (
    <section data-resolve-conflict className="space-y-4 rounded-xl bg-white p-4 text-center">
      <ReadAloudButton text={situation} uiLocale={uiLocale} />

      <div aria-hidden="true" className="text-4xl">
        {isResolved ? "🧑 🤝 🧑 · 🧒" : "🧑 😟 · 🧒 · 🧑 😟"}
      </div>

      {!isResolved && (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            data-hear-side="priya"
            aria-label={hearLabel}
            aria-pressed={heard.includes("priya")}
            className="min-h-24 rounded-xl border-2 border-teal bg-teal/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
            onClick={() => hearSide("priya")}
          >
            <span aria-hidden="true">🧒 👂 🧑</span>
          </button>
          <button
            type="button"
            data-hear-side="theo"
            aria-label={hearLabel}
            aria-pressed={heard.includes("theo")}
            className="min-h-24 rounded-xl border-2 border-teal bg-teal/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
            onClick={() => hearSide("theo")}
          >
            <span aria-hidden="true">🧑 🧒 👂</span>
          </button>
        </div>
      )}

      {heard.length < 2 && !isResolved && (
        <button
          type="button"
          data-pick-conflict-side
          aria-label={pickLabel}
          className="min-h-20 w-full rounded-xl border-2 border-coral/40 bg-coral/5 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
          onClick={() => setNeedsRetry(true)}
        >
          <span aria-hidden="true">🧒 👉 🧑 · 🧑 😟</span>
        </button>
      )}

      {heard.length === 2 && !isResolved && (
        <button
          type="button"
          data-find-common-ground
          aria-label={commonLabel}
          className="min-h-24 w-full rounded-xl border-2 border-teal bg-teal/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
          onClick={onComplete}
        >
          <span aria-hidden="true">🧑 🤝 🧑</span>
        </button>
      )}

      <div role="status" aria-live="polite" className="min-h-12 text-3xl">
        <span aria-hidden="true">{isResolved ? "🙂 · 🤝 · 🙂 · ✨" : needsRetry ? "🙂 · 😟 · ↻" : heard.length === 2 ? "🙂 · 🙂 · 🤝" : heard.length === 1 ? "👂 · 🤔" : "👀"}</span>
        <span className="sr-only">{isResolved ? commonLabel : needsRetry ? t("common.tryAgain") : ""}</span>
      </div>
    </section>
  );
}

function ExplorerNoticeLowEnergy({
  uiLocale,
  isResolved,
  onComplete,
}: {
  uiLocale: string;
  isResolved: boolean;
  onComplete: () => void;
}) {
  const t = useTranslations();
  const [signals, setSignals] = useState<string[]>([]);
  const situation = t("leadershipQuest.missions.motivation-problem.spotScenario");
  const goalLabel = t("leadershipQuest.spotItems.motivationProblem.unclear-goal");
  const ignoredLabel = t("leadershipQuest.spotItems.motivationProblem.feeling-ignored");
  const checkLabel = t("leadershipQuest.missions.motivation-problem.outro");

  function notice(signal: string) {
    setSignals((current) => current.includes(signal) ? current : [...current, signal]);
  }

  return (
    <section data-notice-low-energy className="space-y-4 rounded-xl bg-white p-4 text-center">
      <ReadAloudButton text={situation} uiLocale={uiLocale} />

      <div aria-hidden="true" className="text-4xl">
        {isResolved ? "🧒 👀 · 🧑 😌 · ✨" : "🎯❓ · 🧑 😟 💡"}
      </div>

      {!isResolved && (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            data-energy-signal="goal"
            aria-label={goalLabel}
            aria-pressed={signals.includes("goal")}
            className="min-h-24 rounded-xl border-2 border-sun/70 bg-sun/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
            onClick={() => notice("goal")}
          >
            <span aria-hidden="true">🎯 ❓</span>
          </button>
          <button
            type="button"
            data-energy-signal="ignored"
            aria-label={ignoredLabel}
            aria-pressed={signals.includes("ignored")}
            className="min-h-24 rounded-xl border-2 border-sun/70 bg-sun/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
            onClick={() => notice("ignored")}
          >
            <span aria-hidden="true">🧑 💡 · 😟</span>
          </button>
        </div>
      )}

      {signals.length === 2 && !isResolved && (
        <button
          type="button"
          data-check-low-energy
          aria-label={checkLabel}
          className="min-h-24 w-full rounded-xl border-2 border-teal bg-teal/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
          onClick={onComplete}
        >
          <span aria-hidden="true">🧒 → 🧑 ❓</span>
        </button>
      )}

      <div role="status" aria-live="polite" className="min-h-12 text-3xl">
        <span aria-hidden="true">{isResolved ? "👀 · 🤝 · ✨" : signals.length === 2 ? "👀 · 👀 · 🤝" : signals.length === 1 ? "👀" : "🔎"}</span>
        <span className="sr-only">{isResolved ? checkLabel : ""}</span>
      </div>
    </section>
  );
}

function ExplorerRestoreTeamEnergy({
  uiLocale,
  isResolved,
  onComplete,
}: {
  uiLocale: string;
  isResolved: boolean;
  onComplete: () => void;
}) {
  const t = useTranslations();
  const [checkedIn, setCheckedIn] = useState(false);
  const [rested, setRested] = useState(false);
  const [needsRetry, setNeedsRetry] = useState(false);
  const situation = t("leadershipQuest.missions.motivation-problem.events.motivation-problem-choice.situation");
  const choices = t.raw("leadershipQuest.missions.motivation-problem.events.motivation-problem-choice.choices") as MissionRound["choices"];
  const checkLabel = choices.find((choice) => choice.key === "check-in-with-each-person")!.label;
  const pushLabel = choices.find((choice) => choice.key === "push-through-and-keep-going")!.label;
  const breakLabel = choices.find((choice) => choice.key === "take-a-short-break")!.label;

  return (
    <section data-restore-team-energy className="space-y-4 rounded-xl bg-white p-4 text-center">
      <ReadAloudButton text={situation} uiLocale={uiLocale} />

      <div aria-hidden="true" className="text-4xl">
        {isResolved ? "🧒 🤝 🧑 · 🔋✨" : rested ? "🧑 😌 · 🔋" : checkedIn ? "🧒 👂 · 🧑 😟" : "🧑 😫 · 🪫"}
      </div>

      {!checkedIn && !isResolved && (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            data-energy-choice="push"
            aria-label={pushLabel}
            className="min-h-24 rounded-xl border-2 border-coral/40 bg-coral/5 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
            onClick={() => setNeedsRetry(true)}
          >
            <span aria-hidden="true">🧒 👉 · 🧑 📦</span>
          </button>
          <button
            type="button"
            data-energy-choice="check"
            aria-label={checkLabel}
            className="min-h-24 rounded-xl border-2 border-teal bg-teal/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
            onClick={() => {
              setNeedsRetry(false);
              setCheckedIn(true);
            }}
          >
            <span aria-hidden="true">🧒 👂 🧑</span>
          </button>
        </div>
      )}

      {checkedIn && !rested && !isResolved && (
        <button
          type="button"
          data-give-team-break
          aria-label={breakLabel}
          className="min-h-24 w-full rounded-xl border-2 border-teal bg-teal/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
          onClick={() => setRested(true)}
        >
          <span aria-hidden="true">🧑 🪑 ☀️</span>
        </button>
      )}

      {rested && !isResolved && (
        <button
          type="button"
          data-restart-together
          aria-label={checkLabel}
          className="min-h-24 w-full rounded-xl border-2 border-teal bg-teal/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
          onClick={onComplete}
        >
          <span aria-hidden="true">🧒 📦 + 🧑 📦 → ✅</span>
        </button>
      )}

      <div role="status" aria-live="polite" className="min-h-12 text-3xl">
        <span aria-hidden="true">{isResolved ? "🙂 · 🙂 · 🔋✨" : needsRetry ? "😫 · 🪫 · ↻" : rested ? "🙂 · 🔋" : checkedIn ? "👂 · 🤔" : "👀"}</span>
        <span className="sr-only">{isResolved ? checkLabel : needsRetry ? t("common.tryAgain") : ""}</span>
      </div>
    </section>
  );
}

const EXPLORER_DEADLINE_TASKS = [
  { key: "finish-the-main-feature", icon: "🏗️" },
  { key: "fix-the-known-problem", icon: "🔧" },
  { key: "polish-the-design", icon: "🎨" },
  { key: "write-the-instructions", icon: "📝" },
  { key: "extra-nice-to-have", icon: "✨" },
] as const;

function ExplorerProtectDeadlinePriorities({
  uiLocale,
  isResolved,
  onComplete,
}: {
  uiLocale: string;
  isResolved: boolean;
  onComplete: () => void;
}) {
  const t = useTranslations();
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [needsRetry, setNeedsRetry] = useState(false);
  const situation = t("leadershipQuest.missions.the-deadline.alertText");
  const confirmLabel = t("leadershipQuest.missions.the-deadline.outro");

  function toggleTask(taskKey: string) {
    setNeedsRetry(false);
    setSelectedTasks((current) => {
      if (current.includes(taskKey)) return current.filter((key) => key !== taskKey);
      if (current.length >= 2) return [...current.slice(-1), taskKey];
      return [...current, taskKey];
    });
  }

  function checkPriorities() {
    const protectsProject = selectedTasks.includes("finish-the-main-feature") && selectedTasks.includes("fix-the-known-problem");
    if (protectsProject) {
      onComplete();
      return;
    }
    setNeedsRetry(true);
    setSelectedTasks([]);
  }

  return (
    <section data-protect-deadline className="space-y-4 rounded-xl bg-white p-4 text-center">
      <ReadAloudButton text={situation} uiLocale={uiLocale} />

      <div aria-hidden="true" className="text-4xl">
        {isResolved ? "🏗️✅ · 🔧✅ · ⏳" : needsRetry ? "🏗️❌ · 🔧❌ · ⏰" : "⏳ ⏳ · 📋"}
      </div>

      {!isResolved && (
        <div className="grid grid-cols-2 gap-3">
          {EXPLORER_DEADLINE_TASKS.map((task) => {
            const isSelected = selectedTasks.includes(task.key);
            return (
              <button
                key={task.key}
                type="button"
                data-deadline-task={task.key}
                aria-label={t(`leadershipQuest.missions.the-deadline.tasks.${task.key}`)}
                aria-pressed={isSelected}
                className={[
                  "min-h-24 min-w-0 rounded-xl border-2 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal",
                  isSelected ? "border-teal bg-teal/15" : "border-sun/70 bg-sun/10",
                ].join(" ")}
                onClick={() => toggleTask(task.key)}
              >
                <span aria-hidden="true">{task.icon}{isSelected ? " ⏳" : ""}</span>
              </button>
            );
          })}
        </div>
      )}

      {selectedTasks.length === 2 && !isResolved && (
        <button
          type="button"
          data-check-deadline-priorities
          aria-label={confirmLabel}
          className="min-h-24 w-full rounded-xl border-2 border-teal bg-teal/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
          onClick={checkPriorities}
        >
          <span aria-hidden="true">⏳ ⏳ → 🚀</span>
        </button>
      )}

      <div role="status" aria-live="polite" className="min-h-12 text-3xl">
        <span aria-hidden="true">{isResolved ? "🏗️ · 🔧 · ✅ · ✨" : needsRetry ? "🧱💥 · ⏰ · ↻" : selectedTasks.length === 2 ? "⏳ · ⏳ · 🤔" : "👀"}</span>
        <span className="sr-only">{isResolved ? confirmLabel : needsRetry ? t("common.tryAgain") : ""}</span>
      </div>
    </section>
  );
}

function ExplorerShareDeadlinePlan({
  uiLocale,
  isResolved,
  onComplete,
}: {
  uiLocale: string;
  isResolved: boolean;
  onComplete: () => void;
}) {
  const t = useTranslations();
  const [consulted, setConsulted] = useState<string[]>([]);
  const [needsRetry, setNeedsRetry] = useState(false);
  const situation = t("leadershipQuest.missions.the-deadline.events.the-deadline-choice.situation");
  const choices = t.raw("leadershipQuest.missions.the-deadline.events.the-deadline-choice.choices") as MissionRound["choices"];
  const tellLabel = choices.find((choice) => choice.key === "just-tell-people-what-to-drop")!.label;
  const askLabel = choices.find((choice) => choice.key === "ask-the-team-what-to-cut")!.label;

  function consultTeammate(teammate: string) {
    setNeedsRetry(false);
    setConsulted((current) => current.includes(teammate) ? current : [...current, teammate]);
  }

  return (
    <section data-share-deadline-plan className="space-y-4 rounded-xl bg-white p-4 text-center">
      <ReadAloudButton text={situation} uiLocale={uiLocale} />

      <div aria-hidden="true" className="text-4xl">
        {isResolved ? "🧒 🤝 🧑 🧑 · 📋✅" : "🧒 · 📋 · 🧑 🧑"}
      </div>

      {!isResolved && (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            data-consult-deadline-teammate="one"
            aria-label={askLabel}
            aria-pressed={consulted.includes("one")}
            className="min-h-24 rounded-xl border-2 border-teal bg-teal/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
            onClick={() => consultTeammate("one")}
          >
            <span aria-hidden="true">🧒 👂 🧑</span>
          </button>
          <button
            type="button"
            data-consult-deadline-teammate="two"
            aria-label={askLabel}
            aria-pressed={consulted.includes("two")}
            className="min-h-24 rounded-xl border-2 border-teal bg-teal/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
            onClick={() => consultTeammate("two")}
          >
            <span aria-hidden="true">🧑 🧒 👂</span>
          </button>
        </div>
      )}

      {consulted.length < 2 && !isResolved && (
        <button
          type="button"
          data-order-deadline-team
          aria-label={tellLabel}
          className="min-h-20 w-full rounded-xl border-2 border-coral/40 bg-coral/5 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
          onClick={() => setNeedsRetry(true)}
        >
          <span aria-hidden="true">🧒 👉 · 🧑 😟 · 🧑 😟</span>
        </button>
      )}

      {consulted.length === 2 && !isResolved && (
        <button
          type="button"
          data-build-shared-deadline-plan
          aria-label={askLabel}
          className="min-h-24 w-full rounded-xl border-2 border-teal bg-teal/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
          onClick={onComplete}
        >
          <span aria-hidden="true">🧒 + 🧑 + 🧑 → 📋✅</span>
        </button>
      )}

      <div role="status" aria-live="polite" className="min-h-12 text-3xl">
        <span aria-hidden="true">{isResolved ? "🙂 · 🙂 · 🙂 · ✨" : needsRetry ? "😟 · 😟 · ↻" : consulted.length === 2 ? "👂 · 👂 · 🤝" : consulted.length === 1 ? "👂 · 🤔" : "👀"}</span>
        <span className="sr-only">{isResolved ? askLabel : needsRetry ? t("common.tryAgain") : ""}</span>
      </div>
    </section>
  );
}

const EXPLORER_PRESSURE_ITEMS = [
  { key: "a-teammate-is-stuck-and-blocked", icon: "🧑 🛑" },
  { key: "the-customer-is-waiting-for-an-answer", icon: "🙋 ⏳" },
  { key: "a-small-typo-in-the-document", icon: "📝 🔤" },
] as const;

function ExplorerTriagePressure({
  uiLocale,
  isResolved,
  onComplete,
}: {
  uiLocale: string;
  isResolved: boolean;
  onComplete: () => void;
}) {
  const t = useTranslations();
  const [order, setOrder] = useState<string[]>([]);
  const [needsRetry, setNeedsRetry] = useState(false);
  const situation = t("leadershipQuest.missions.pressure-test.alertText");
  const confirmLabel = t("leadershipQuest.missions.pressure-test.outro");

  function addToOrder(itemKey: string) {
    setNeedsRetry(false);
    setOrder((current) => current.includes(itemKey) ? current : [...current, itemKey]);
  }

  function checkOrder() {
    const typoCanWait = order[2] === "a-small-typo-in-the-document";
    if (typoCanWait) {
      onComplete();
      return;
    }
    setNeedsRetry(true);
    setOrder([]);
  }

  return (
    <section data-triage-pressure className="space-y-4 rounded-xl bg-white p-4 text-center">
      <ReadAloudButton text={situation} uiLocale={uiLocale} />

      <div aria-hidden="true" className="text-4xl">
        {isResolved ? "🧑✅ · 🙋✅ · 📝⏸️" : needsRetry ? "📝 · 🧑😟 · 🙋😟" : "🚨 · 📋 · ⏳"}
      </div>

      {!isResolved && (
        <div className="grid grid-cols-2 gap-3">
          {EXPLORER_PRESSURE_ITEMS.map((item) => {
            const position = order.indexOf(item.key);
            return (
              <button
                key={item.key}
                type="button"
                data-pressure-item={item.key}
                aria-label={t(`leadershipQuest.missions.pressure-test.problems.${item.key}`)}
                aria-pressed={position >= 0}
                className={[
                  "min-h-24 min-w-0 rounded-xl border-2 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal",
                  position >= 0 ? "border-teal bg-teal/15" : "border-sun/70 bg-sun/10",
                ].join(" ")}
                onClick={() => addToOrder(item.key)}
              >
                <span aria-hidden="true">{item.icon}{position >= 0 ? ` · ${position + 1}` : ""}</span>
              </button>
            );
          })}
        </div>
      )}

      {order.length === EXPLORER_PRESSURE_ITEMS.length && !isResolved && (
        <button
          type="button"
          data-check-pressure-order
          aria-label={confirmLabel}
          className="min-h-24 w-full rounded-xl border-2 border-teal bg-teal/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
          onClick={checkOrder}
        >
          <span aria-hidden="true">1 · 2 · 3 → ✅</span>
        </button>
      )}

      <div role="status" aria-live="polite" className="min-h-12 text-3xl">
        <span aria-hidden="true">{isResolved ? "🧑🙂 · 🙋🙂 · 📝⏸️ · ✨" : needsRetry ? "😟 · 😟 · ↻" : order.length === 3 ? "1 · 2 · 3 · 🤔" : "👀"}</span>
        <span className="sr-only">{isResolved ? confirmLabel : needsRetry ? t("common.tryAgain") : ""}</span>
      </div>
    </section>
  );
}

function ExplorerSharePressure({
  uiLocale,
  isResolved,
  onComplete,
}: {
  uiLocale: string;
  isResolved: boolean;
  onComplete: () => void;
}) {
  const t = useTranslations();
  const [paused, setPaused] = useState(false);
  const [helpers, setHelpers] = useState<string[]>([]);
  const [needsRetry, setNeedsRetry] = useState(false);
  const situation = t("leadershipQuest.missions.pressure-test.events.pressure-test-reflection.situation");
  const choices = t.raw("leadershipQuest.missions.pressure-test.events.pressure-test-reflection.choices") as MissionRound["choices"];
  const calmLabel = choices.find((choice) => choice.key === "stay-calm-and-work-the-list")!.label;
  const panicLabel = choices.find((choice) => choice.key === "panic-a-little-but-push-through")!.label;
  const helpLabel = choices.find((choice) => choice.key === "ask-the-team-for-help")!.label;

  function inviteHelper(helper: string) {
    setNeedsRetry(false);
    setHelpers((current) => current.includes(helper) ? current : [...current, helper]);
  }

  return (
    <section data-share-pressure className="space-y-4 rounded-xl bg-white p-4 text-center">
      <ReadAloudButton text={situation} uiLocale={uiLocale} />

      <div aria-hidden="true" className="text-4xl">
        {isResolved ? "🧒 🤝 🧑 🧑 · 📋✅" : paused ? "🧒 😌 · 📋" : "🧒 😰 · 🚨"}
      </div>

      {!paused && !isResolved && (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            data-push-through-pressure
            aria-label={panicLabel}
            className="min-h-24 rounded-xl border-2 border-coral/40 bg-coral/5 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
            onClick={() => setNeedsRetry(true)}
          >
            <span aria-hidden="true">😰 🏃 💥</span>
          </button>
          <button
            type="button"
            data-pause-pressure
            aria-label={calmLabel}
            className="min-h-24 rounded-xl border-2 border-teal bg-teal/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
            onClick={() => {
              setNeedsRetry(false);
              setPaused(true);
            }}
          >
            <span aria-hidden="true">✋ · 😮‍💨 · 📋</span>
          </button>
        </div>
      )}

      {paused && !isResolved && (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            data-pressure-helper="one"
            aria-label={helpLabel}
            aria-pressed={helpers.includes("one")}
            className="min-h-24 rounded-xl border-2 border-teal bg-teal/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
            onClick={() => inviteHelper("one")}
          >
            <span aria-hidden="true">🧒 → 🧑 🤝</span>
          </button>
          <button
            type="button"
            data-pressure-helper="two"
            aria-label={helpLabel}
            aria-pressed={helpers.includes("two")}
            className="min-h-24 rounded-xl border-2 border-teal bg-teal/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
            onClick={() => inviteHelper("two")}
          >
            <span aria-hidden="true">🤝 🧑 ← 🧒</span>
          </button>
        </div>
      )}

      {helpers.length === 2 && !isResolved && (
        <button
          type="button"
          data-restart-pressure-together
          aria-label={helpLabel}
          className="min-h-24 w-full rounded-xl border-2 border-teal bg-teal/10 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
          onClick={onComplete}
        >
          <span aria-hidden="true">🧒 + 🧑 + 🧑 → 📋✅</span>
        </button>
      )}

      <div role="status" aria-live="polite" className="min-h-12 text-3xl">
        <span aria-hidden="true">{isResolved ? "🙂 · 🙂 · 🙂 · ✨" : needsRetry ? "😰 · 💥 · ↻" : helpers.length === 2 ? "🤝 · 🤝 · 📋" : paused ? "😌 · 👀" : "👀"}</span>
        <span className="sr-only">{isResolved ? helpLabel : needsRetry ? t("common.tryAgain") : ""}</span>
      </div>
    </section>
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
