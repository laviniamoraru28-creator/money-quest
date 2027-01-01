"use client";

import {useLayoutEffect} from "react";
import {agencyHubPaths} from "@/components/AgencyMissionLink";
import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useLocalProgress } from "@/lib/local-progress/use-local-progress";
import { useAgencyMission } from "@/lib/agency/use-agency-mission";
import { getMission } from "@/lib/agency/missions";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ReadAloudButton } from "@/components/ui/ReadAloudButton";
import { LessonAssistant } from "@/components/lesson/LessonAssistant";
import { isSupportedLocale } from "@/i18n/config";

const EXPLORER_MISSION_ICONS: Record<string, string> = {
  "money-explorer-week-one": "🪙",
  "ai-explorer-helper-robot": "🤖",
  "leadership-explorer-fort": "🏰",
  "entrepreneur-explorer-lemonade": "🍋",
};

const EXPLORER_NODE_ICONS: Record<string, string> = {
  monday: "🛍️",
  wednesday: "🚌",
  friday: "🎉",
  question1: "🤖❓",
  question2: "🤖✅",
  "sharing-blocks": "🧱",
  "someone-left-out": "😟",
  pricing: "🏷️",
  weather: "🌧️",
  recovery: "🤝",
  result: "🎉",
};

const EXPLORER_CHOICE_ICONS: Record<string, string> = {
  save: "🐷",
  treat: "🍦",
  "pay-trip": "🚌🪙",
  "skip-trip": "🏠",
  "ask-for-help": "🤝",
  "reorganise-budget": "🧺",
  "trust-the-robot": "🤖",
  "check-with-grownup": "🧑‍🤝‍🧑",
  "try-again": "🔄",
  "share-the-blocks": "🧱🤲",
  "keep-best-blocks": "🧱🙋",
  "invite-them-in": "👋🙂",
  "keep-building-without-them": "🏰😟",
  "share-now-instead": "🤲✨",
  "price-it-fair": "🍋🪙",
  "price-it-high": "🍋🪙🪙",
  "move-under-a-tent": "🍋⛺",
  "pack-up-for-the-day": "📦",
  "try-a-new-price-tomorrow": "🏷️🔄",
};

const EXPLORER_RESOURCE_ICONS: Record<string, string> = {
  coins: "🪙",
  confidence: "⭐",
  teamSpirit: "❤️",
};

const EXPLORER_OUTCOME_ICONS: Record<string, string> = {
  "saved-monday": "🐷🪙",
  "spent-on-treat": "😋🍦",
  "paid-trip": "🚌🙂",
  "skipped-trip": "🏠🪙",
  "got-help": "🤝🪙",
  reorganised: "🧺✅",
  "trusted-wrong-answer": "🤖❌",
  "checked-first": "🔍✅",
  "trusted-right-answer": "🤖✅",
  "checked-again": "🔍👍",
  "got-help-ai-explorer": "🤝🔍",
  "tried-again": "🤖🔄",
  "shared-blocks": "🙂🧱🙂",
  "kept-best-blocks": "🙂🧱😟",
  "invited-them-in": "🙂🏰🙂",
  "kept-building-without-them": "🏰　😟",
  "got-help-leadership-explorer": "🤝🏰",
  "shared-now-instead": "🤲🧱🙂",
  "priced-it-fair": "🙂🙂🍋",
  "priced-it-high": "🍋😕",
  "moved-under-tent": "⛺🍋🙂",
  "packed-up-for-the-day": "🌧️📦",
  "got-help-entrepreneur-explorer": "🤝🍋",
  "tried-new-price-tomorrow": "🌅🏷️",
};

/**
 * One generic page renders every Agency mission, driven entirely by
 * AGENCY_MISSIONS + the `agency.missions.<id>.*` translation keys -
 * same "structural id in, localized content out" pattern as every
 * other quest/mission page here (see e.g.
 * real-life-quests/missions/[missionId]/page.tsx), rather than one
 * hand-written page per mission.
 *
 * Deliberately plain: no custom animation, no extra navigation
 * screens, large touch-friendly buttons, one decision visible at a
 * time - brief Phase 9's "avoid excessive animations, unnecessary
 * screens" and Phase 5's Explorer requirements (large elements, no
 * more than a couple of choices, minimal mandatory reading backed by
 * read-aloud).
 */
export default function AgencyMissionPage() {
  const params = useParams<{ missionId: string }>();
  const t = useTranslations();
  const uiLocale = useLocale();
  const { isLoaded: progressLoaded } = useLocalProgress();
  const missionId = params.missionId;
  const def = getMission(missionId);
  const { state, choices, isLoaded, decide, requestRecovery, restart } = useAgencyMission(
    def ?? getMission("money-explorer-week-one")!
  );

  const missionTitle = def ? t(`agency.missions.${def.id}.title`) : "Money Quest Education";
  useLayoutEffect(() => {
    document.title = missionTitle;
  }, [missionTitle]);

  if (!progressLoaded || !isLoaded) {
    return <div className="grid min-h-screen place-items-center bg-fog text-ink/70">{t("common.loading")}</div>;
  }

  if (!def) {
    return (
      <main id="main-content" tabIndex={-1} className="grid min-h-screen place-items-center bg-fog px-sm text-center">
        <div>
          <p className="text-base text-ink/70">{t("errors.genericTryAgain")}</p>
          <Link href="/" className="mt-sm inline-block text-teal-text hover:underline">
            {t("nav.home")}
          </Link>
        </div>
      </main>
    );
  }

  const base = `agency.missions.${def.id}`;
  const node = def.nodes[state.currentNodeId];
  const nodePrompt = t(`${base}.nodes.${state.currentNodeId}.prompt`);
  const resourceEntries = Object.entries(state.resources);

  function outcomeTagFor(entry: (typeof state.history)[number]): string | null {
    if (entry.choiceId === "__recovery__") return null;
    const entryNode = def!.nodes[entry.nodeId];
    const choice = entryNode?.choices.find((c) => c.id === entry.choiceId);
    return choice?.consequence.outcomeTag ?? null;
  }

  function outcomeTextFor(entry: (typeof state.history)[number]): string | null {
    const tag = outcomeTagFor(entry);
    return tag ? t(`${base}.outcomes.${tag}`) : null;
  }

  if (def.band === "explorer") {
    const lastDecision = state.history.at(-1);
    const outcomeTag = lastDecision ? outcomeTagFor(lastDecision) : null;
    const outcomeIcon = outcomeTag ? EXPLORER_OUTCOME_ICONS[outcomeTag] : undefined;
    const outcomeText = outcomeIcon && lastDecision ? outcomeTextFor(lastDecision) : null;

    return (
      <div className="min-h-screen bg-fog px-sm py-md">
        <main id="main-content" tabIndex={-1} className="mx-auto max-w-[700px]">
          <h1 className="sr-only">{t(`${base}.title`)}</h1>

          <div className="flex items-center justify-center gap-sm" aria-hidden="true">
            <span className="text-7xl">{EXPLORER_MISSION_ICONS[def.id] ?? "✨"}</span>
            <span className="text-5xl">{EXPLORER_NODE_ICONS[state.currentNodeId] ?? "🎯"}</span>
          </div>

          <div aria-live="polite" className="mt-sm flex flex-wrap justify-center gap-xs">
            {resourceEntries.map(([key, value]) => (
              <div key={key} className="min-w-24 rounded-2xl border-2 border-teal/20 bg-white p-xs text-center">
                <span aria-hidden="true" className="text-4xl">{EXPLORER_RESOURCE_ICONS[key] ?? "⭐"}</span>
                <span className="sr-only">{t(`agency.resourceLabels.${key}`)}</span>
                <strong className="block text-3xl">{value}</strong>
              </div>
            ))}
          </div>

          <p role="status" data-explorer-agency-announcement className="sr-only">{outcomeText}</p>
          {outcomeIcon && outcomeText && (
            <div
              data-explorer-agency-outcome={outcomeTag}
              className="mt-sm flex flex-wrap items-center justify-center gap-xs rounded-2xl border-2 border-teal/30 bg-white p-xs"
            >
              <span aria-hidden="true" className="text-5xl">{outcomeIcon}</span>
              <ReadAloudButton text={outcomeText} uiLocale={uiLocale} />
            </div>
          )}

          {state.status !== "completed" ? (
            <section className="mt-md rounded-3xl border-4 border-gold bg-cream p-sm text-center" aria-label={nodePrompt}>
              {state.status === "recovering" && <span className="sr-only">{t("agency.recoveryBadge")}</span>}
              <div className="flex items-center justify-center gap-sm">
                <span aria-hidden="true" className="text-7xl">{state.status === "recovering" ? "😟" : "🙂"}</span>
                <ReadAloudButton text={nodePrompt} uiLocale={uiLocale} />
              </div>

              <div className="mt-sm grid min-w-0 grid-cols-[repeat(2,minmax(0,1fr))] gap-sm">
                {choices.map((choice) => {
                  const label = t(`${base}.choices.${choice.id}`);
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      data-explorer-agency-choice={choice.id}
                      disabled={!choice.affordable}
                      aria-disabled={!choice.affordable}
                      aria-label={label}
                      onClick={() => decide(choice.id)}
                      className="min-h-32 min-w-0 rounded-3xl border-4 border-teal/30 bg-white p-sm text-center shadow-resting transition-transform hover:-translate-y-1 focus-visible:outline focus-visible:outline-4 focus-visible:outline-gold disabled:opacity-40 motion-reduce:transform-none motion-reduce:transition-none"
                    >
                      <span aria-hidden="true" className="block text-6xl">{EXPLORER_CHOICE_ICONS[choice.id] ?? "✨"}</span>
                    </button>
                  );
                })}
              </div>

              {!node?.isRecoveryNode && (
                <button
                  type="button"
                  data-explorer-agency-help
                  aria-label={t("agency.askForHelpButton")}
                  onClick={() => requestRecovery()}
                  className="mt-sm min-h-20 min-w-20 rounded-full border-4 border-gold bg-white p-xs text-5xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal"
                >
                  <span aria-hidden="true">🤝</span>
                </button>
              )}
            </section>
          ) : (
            <section className="mt-md rounded-3xl border-4 border-success bg-white p-md text-center">
              <h2 className="sr-only">{t("agency.statusCompletedHeading")}</h2>
              <span aria-hidden="true" className="block text-8xl">😊✨</span>
              <ul className="mt-sm flex flex-wrap justify-center gap-xs" aria-label={t("agency.historyHeading")}>
                {state.history.map((entry, index) => {
                  const tag = outcomeTagFor(entry);
                  const outcome = tag ? t(`${base}.outcomes.${tag}`) : undefined;
                  return entry.choiceId === "__recovery__" ? null : (
                    <li key={index} aria-label={outcome} className="rounded-2xl bg-cream p-xs text-4xl">
                      <span aria-hidden="true">{(tag && EXPLORER_OUTCOME_ICONS[tag]) || "⭐"}</span>
                    </li>
                  );
                })}
              </ul>
              <button
                type="button"
                data-explorer-agency-restart
                aria-label={t("agency.restartButton")}
                onClick={() => restart()}
                className="mt-md min-h-20 min-w-20 rounded-full bg-teal p-xs text-5xl text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-gold"
              >
                <span aria-hidden="true">🔄</span>
              </button>
            </section>
          )}

          <Link href={agencyHubPaths[def.quest]} aria-label={t("common.back")} className="mt-md inline-flex min-h-14 min-w-14 items-center justify-center rounded-full border-2 border-teal bg-white text-3xl">
            <span aria-hidden="true">←</span>
          </Link>

          {isSupportedLocale(uiLocale) && (
            <div className="mt-md">
              <LessonAssistant lessonId={def.id} locale={uiLocale} quest={def.quest} activityTitle={t(`${base}.title`)} />
            </div>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-fog px-sm py-lg">
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-[700px]">
        <h1 className="break-words font-display text-2xl font-bold">{t(`${base}.title`)}</h1>
        {state.history.length === 0 && <p className="mt-2xs text-base text-ink/80">{t(`${base}.intro`)}</p>}

        {/* Resource display - always visible, never hidden behind a
            menu, so a child can see the real consequence of a choice
            the moment they make it. aria-live announces a change to
            screen reader users without needing a separate live log. */}
        <div aria-live="polite" className="mt-sm flex flex-wrap gap-xs">
          {resourceEntries.map(([key, value]) => (
            <Card key={key} variant="data" className="px-sm py-2xs text-center">
              <p className="text-xs uppercase tracking-wide text-ink">{t(`agency.resourceLabels.${key}`)}</p>
              <p className="font-display text-xl font-bold">{value}</p>
            </Card>
          ))}
        </div>

        {state.status !== "completed" ? (
          <Card variant="activity" className="mt-md">
            {state.status === "recovering" && (
              <p className="mb-xs inline-block rounded-sm bg-gold/20 px-xs py-2xs text-sm font-medium text-ink">
                {t("agency.recoveryBadge")}
              </p>
            )}
            <div className="flex items-start justify-between gap-sm">
              <p className="text-base font-medium text-ink">{nodePrompt}</p>
              <ReadAloudButton text={nodePrompt} uiLocale={uiLocale} />
            </div>

            {/* At most 2-3 choices per node by mission design (see
                validateMission's own Explorer-band test), each a full
                real <button> for native keyboard + screen reader
                support - never a custom click target. */}
            <div className="mt-sm flex flex-col gap-xs">
              {choices.map((choice) => (
                <Button
                  key={choice.id}
                  variant="quest-primary"
                  size="large"
                  disabled={!choice.affordable}
                  aria-disabled={!choice.affordable}
                  onClick={() => decide(choice.id)}
                  className="w-full justify-start text-left"
                >
                  {t(`${base}.choices.${choice.id}`)}
                </Button>
              ))}
            </div>

            {/* Always available, never only shown after things go
                wrong - brief: "Asking for help must never be
                punished." isRecoveryNode on the current node means
                we're already there; no need to offer it twice. */}
            {!node?.isRecoveryNode && (
              <button
                type="button"
                onClick={() => requestRecovery()}
                className="mt-sm text-sm font-medium text-teal-text underline-offset-2 hover:underline"
              >
                {t("agency.askForHelpButton")}
              </button>
            )}
          </Card>
        ) : (
          <Card variant="reward" className="mt-md">
            <h2 className="font-display text-xl font-bold">{t("agency.statusCompletedHeading")}</h2>
            <p className="mt-2xs text-base text-ink/80">{t("agency.statusCompletedBody")}</p>

            <h3 className="mt-sm text-sm font-medium uppercase tracking-wide text-ink">{t("agency.historyHeading")}</h3>
            <ul className="mt-2xs flex flex-col gap-2xs">
              {state.history.map((entry, index) => {
                const outcome = outcomeTextFor(entry);
                return outcome ? (
                  <li key={index} className="text-base text-ink/80">
                    {outcome}
                  </li>
                ) : null;
              })}
            </ul>

            <Button variant="quest-primary" size="large" onClick={() => restart()} className="mt-md w-full">
              {t("agency.restartButton")}
            </Button>
          </Card>
        )}
      <Link href={agencyHubPaths[def.quest]} className="mt-sm inline-flex min-h-12 items-center underline">{t("common.back")}</Link>

        {isSupportedLocale(uiLocale) && (
          <div className="mt-md">
            <LessonAssistant lessonId={def.id} locale={uiLocale} quest={def.quest} activityTitle={t(`${base}.title`)} />
          </div>
        )}
      </main>
    </div>
  );
}
