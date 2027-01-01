"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { AdventureAvatar } from "@/components/AdventureAvatar";
import { ReadAloudButton } from "@/components/ui/ReadAloudButton";
import { explorerLeadershipProjectCopy } from "@/content/leadership-quest/explorer-project-copy";
import { isSupportedLocale, type Locale } from "@/i18n/config";
import { useLocalProgress } from "@/lib/local-progress/use-local-progress";
import { useCollaborativeProjects } from "@/lib/leadership-quest/use-collaborative-projects";
import { PROJECT_ROLES, type ProjectRoleId } from "@/lib/leadership-quest/collaborative-projects";

/** Prefixed to match the exact project ids the 12 Leadership missions
 * themselves create and persist to (`missions/[missionId]/page.tsx`'s
 * `explorerProjectId`) - this page is a second entry point into the
 * SAME collaborative-projects store, not a separate feature, so an
 * id mismatch here would silently create disconnected duplicate
 * projects instead of showing a child's real mission progress. */
const PROJECT_IDS = ["explorer-community-garden", "explorer-community-fair", "explorer-accessible-exhibition"] as const;
type ProjectId = (typeof PROJECT_IDS)[number];
type CopyProjectId = "community-garden" | "community-fair" | "accessible-exhibition";

const COPY_PROJECT_ID: Record<ProjectId, CopyProjectId> = {
  "explorer-community-garden": "community-garden",
  "explorer-community-fair": "community-fair",
  "explorer-accessible-exhibition": "accessible-exhibition",
};

const PROJECT_ICONS: Record<ProjectId, string> = {
  "explorer-community-garden": "🌱",
  "explorer-community-fair": "🎪",
  "explorer-accessible-exhibition": "♿",
};
const ROLE_ICONS: Record<ProjectRoleId, string> = {
  leader: "🧭",
  organizer: "📋",
  communicator: "💬",
  resourceManager: "🧰",
};
const TEAMMATE_NAMES: Record<ProjectRoleId, string> = {
  leader: "Nadia",
  organizer: "Oren",
  communicator: "Priya",
  resourceManager: "Theo",
};

export default function ExplorerLeadershipProjectsPage() {
  const rawLocale = useLocale();
  const locale: Locale = isSupportedLocale(rawLocale) ? rawLocale : "en";
  const copy = explorerLeadershipProjectCopy[locale];
  const t = useTranslations();
  const { state: progress, isLoaded: progressLoaded } = useLocalProgress();
  const {
    state,
    isLoaded,
    startProject,
    switchToProject,
    addResource,
    adjustResource,
    setTeammateDifficulty,
    giveAssistance,
    recordDecision,
  } = useCollaborativeProjects();
  const [selectedProjectId, setSelectedProjectId] = useState<ProjectId>("explorer-community-garden");
  const [selectedRoleId, setSelectedRoleId] = useState<ProjectRoleId>("leader");

  if (!progressLoaded || !isLoaded) {
    return <div className="grid min-h-screen place-items-center bg-fog text-ink/70">{t("common.loading")}</div>;
  }

  if (progress.ageBand !== "explorer") {
    return (
      <main id="main-content" tabIndex={-1} className="grid min-h-screen place-items-center bg-fog px-sm text-center">
        <Link href="/leadership-quest" className="min-h-touch-min-child rounded-xl border-2 border-teal px-md py-sm font-bold text-teal-text">
          {t("leadershipQuest.hubTitle")}
        </Link>
      </main>
    );
  }

  const activeId = state.activeProjectId;
  const activeProject = activeId ? state.projects[activeId] : undefined;
  const teammateRole = activeProject
    ? PROJECT_ROLES.find(({ id }) => activeProject.roles[id]?.holder === "teammate")?.id
    : undefined;
  const teammate = teammateRole ? activeProject?.teammates[teammateRole] : undefined;
  const helpRecorded = activeProject?.decisions.some((decision) => decision.eventId === "help-a-teammate") ?? false;

  return (
    <div className="min-h-screen bg-fog px-sm py-lg">
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-[860px]">
        <Link href="/leadership-quest" className="inline-flex min-h-touch-min-child items-center rounded-xl border-2 border-teal px-sm py-2xs font-bold text-teal-text">
          <span aria-hidden="true">←</span>
          <span className="ml-2xs">{t("leadershipQuest.hubTitle")}</span>
        </Link>

        <div className="mt-sm flex min-w-0 items-center gap-sm">
          <AdventureAvatar animated size={96} />
          <div className="min-w-0 flex-1">
            <h1 className="break-words font-display text-3xl font-bold text-ink">{copy.title}</h1>
            <ReadAloudButton text={copy.title} uiLocale={locale} />
          </div>
        </div>

        <section aria-labelledby="project-picker-heading" className="mt-md">
          <h2 id="project-picker-heading" className="text-xl font-bold">{copy.chooseProject}</h2>
          <div className="mt-sm grid min-w-0 grid-cols-1 gap-sm sm:grid-cols-3">
            {PROJECT_IDS.map((projectId) => {
              const started = Boolean(state.projects[projectId]);
              const active = activeId === projectId;
              return (
                <button
                  key={projectId}
                  type="button"
                  data-project-picker={projectId}
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedProjectId(projectId);
                    if (started) switchToProject(projectId);
                  }}
                  className={[
                    "min-h-36 min-w-0 w-full rounded-3xl border-4 bg-white p-sm text-center shadow-resting focus-visible:outline focus-visible:outline-4 focus-visible:outline-gold",
                    active || selectedProjectId === projectId ? "border-teal" : "border-ink/15",
                  ].join(" ")}
                >
                  <span aria-hidden="true" className="block text-6xl">{PROJECT_ICONS[projectId]}</span>
                  <span className="mt-2xs block break-words text-lg font-bold">{copy.projects[COPY_PROJECT_ID[projectId]]}</span>
                  {started && <span className="mt-2xs block text-sm text-teal-text">✓ {copy.open}</span>}
                </button>
              );
            })}
          </div>
        </section>

        {!state.projects[selectedProjectId] && (
          <section aria-labelledby="role-picker-heading" className="mt-md rounded-3xl border-2 border-teal/20 bg-cream p-md">
            <h2 id="role-picker-heading" className="text-xl font-bold">{copy.chooseRole}</h2>
            <ReadAloudButton text={copy.chooseRole} uiLocale={locale} />
            <div className="mt-sm grid min-w-0 grid-cols-[repeat(2,minmax(0,1fr))] gap-sm sm:grid-cols-4">
              {PROJECT_ROLES.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  data-project-role={role.id}
                  aria-pressed={selectedRoleId === role.id}
                  onClick={() => setSelectedRoleId(role.id)}
                  className={[
                    "min-h-32 min-w-0 w-full rounded-2xl border-4 bg-white p-sm text-center focus-visible:outline focus-visible:outline-4 focus-visible:outline-gold",
                    selectedRoleId === role.id ? "border-teal" : "border-ink/15",
                  ].join(" ")}
                >
                  <span aria-hidden="true" className="block text-5xl">{ROLE_ICONS[role.id]}</span>
                  <span className="mt-2xs block break-words font-bold">{t(role.labelKey)}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              data-start-project={selectedProjectId}
              onClick={() => startProject(selectedProjectId, copy.projects[COPY_PROJECT_ID[selectedProjectId]], selectedRoleId, TEAMMATE_NAMES)}
              className="mt-md min-h-14 w-full rounded-2xl bg-teal px-md py-sm text-xl font-bold text-white shadow-resting focus-visible:outline focus-visible:outline-4 focus-visible:outline-gold"
            >
              <span aria-hidden="true">▶ </span>{copy.start}
            </button>
          </section>
        )}

        {activeProject && (
          <section data-active-project={activeProject.id} className="mt-md rounded-3xl border-4 border-gold bg-cream p-md">
            <h2 className="text-center text-2xl font-bold">
              <span aria-hidden="true">{PROJECT_ICONS[activeProject.id as ProjectId]} </span>
              {copy.projects[COPY_PROJECT_ID[activeProject.id as ProjectId]]}
            </h2>

            <div className="mt-sm grid min-w-0 grid-cols-[repeat(2,minmax(0,1fr))] gap-sm sm:grid-cols-4">
              {PROJECT_ROLES.map((role) => {
                const assignment = activeProject.roles[role.id];
                const isChild = assignment?.holder === "child";
                const teamState = activeProject.teammates[role.id];
                return (
                  <div key={role.id} data-team-role={role.id} className="min-w-0 rounded-2xl border-2 border-ink/10 bg-white p-sm text-center">
                    <span aria-hidden="true" className="block text-4xl">
                      {isChild ? "🧒" : teamState?.difficultyId && !teamState.assistanceGiven ? "😟" : teamState?.assistanceGiven ? "🙂" : "😊"}
                    </span>
                    <span className="mt-2xs block font-bold">{isChild ? "★" : assignment?.teammateName}</span>
                    <span className="block break-words text-sm text-ink/70">{ROLE_ICONS[role.id]} {t(role.labelKey)}</span>
                  </div>
                );
              })}
            </div>

            <div className="mt-md grid gap-sm sm:grid-cols-2">
              {(["materials", "time"] as const).map((resourceName) => {
                const resource = activeProject.resources.find((item) => item.name === resourceName);
                const icon = resourceName === "materials" ? "🧱" : "⏳";
                const label = resourceName === "materials" ? copy.materials : copy.time;
                return (
                  <div key={resourceName} data-project-resource={resourceName} className="rounded-2xl border-2 border-teal/20 bg-white p-sm text-center">
                    <span aria-hidden="true" className="text-4xl">{icon}</span>
                    <p className="font-bold">{label}</p>
                    {!resource ? (
                      <button type="button" onClick={() => addResource(activeProject.id, resourceName, 3)} className="mt-xs min-h-touch-min-child rounded-xl bg-teal px-md py-xs font-bold text-white">
                        <span aria-hidden="true">＋</span> {copy.add}
                      </button>
                    ) : (
                      <div className="mt-xs flex items-center justify-center gap-sm">
                        <button type="button" aria-label={`${copy.use} ${label}`} disabled={resource.amount === 0} onClick={() => adjustResource(activeProject.id, resource.id, -1)} className="min-h-touch-min-child min-w-touch-min-child rounded-xl border-2 border-teal text-2xl font-bold disabled:opacity-40">−</button>
                        <strong className="text-3xl" data-resource-amount>{resource.amount}</strong>
                        <button type="button" aria-label={`${copy.add} ${label}`} onClick={() => adjustResource(activeProject.id, resource.id, 1)} className="min-h-touch-min-child min-w-touch-min-child rounded-xl border-2 border-teal text-2xl font-bold">＋</button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {teammateRole && teammate && (
              <div data-project-assistance className="mt-md rounded-2xl border-2 border-coral/30 bg-white p-md text-center">
                <span aria-hidden="true" className="text-6xl">{!teammate.difficultyId ? "😊" : teammate.assistanceGiven ? "🙂✨" : "😟📦"}</span>
                <p className="mt-xs text-lg font-bold">{copy.teammateNeedsHelp}</p>
                <ReadAloudButton text={copy.teammateNeedsHelp} uiLocale={locale} />
                {!teammate.difficultyId ? (
                  <button type="button" data-notice-difficulty onClick={() => setTeammateDifficulty(activeProject.id, teammateRole, "missing-materials")} className="mt-sm min-h-14 rounded-2xl bg-gold px-lg py-sm text-lg font-bold text-ink">
                    <span aria-hidden="true">👀 </span>{copy.notice}
                  </button>
                ) : !teammate.assistanceGiven ? (
                  <button type="button" data-give-assistance onClick={() => giveAssistance(activeProject.id, teammateRole)} className="mt-sm min-h-14 rounded-2xl bg-teal px-lg py-sm text-lg font-bold text-white">
                    <span aria-hidden="true">🤝 </span>{copy.help}
                  </button>
                ) : !helpRecorded ? (
                  <button
                    type="button"
                    data-record-assistance
                    onClick={() => recordDecision(activeProject.id, "help-a-teammate", "offer-help", "leadershipQuest.lab.lab-tired-teammate.choices.take-something-off-their-plate.consequence", 25, { kind: "assistance", involvedRoleIds: [teammateRole] })}
                    className="mt-sm min-h-14 rounded-2xl bg-success px-lg py-sm text-lg font-bold text-white"
                  >
                    <span aria-hidden="true">✓ </span>{copy.done}
                  </button>
                ) : (
                  <p data-assistance-complete className="mt-sm text-xl font-bold text-success-text">✓ {copy.helped}</p>
                )}
              </div>
            )}

            <div className="mt-md h-5 overflow-hidden rounded-full bg-ink/10" aria-label={`${activeProject.progressPercent}%`}>
              <div className="h-full rounded-full bg-teal transition-[width] motion-reduce:transition-none" style={{ width: `${activeProject.progressPercent}%` }} />
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
