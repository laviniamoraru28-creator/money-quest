"use client";

import { useEffect } from "react";
import { Link } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useLocalProgress } from "@/lib/local-progress/use-local-progress";
import { getStandardScenarioForAgeBand } from "@/simulator/all-scenarios";
import { SimulatorShell } from "@/simulator/components/SimulatorShell";
import { ReadAloudButton } from "@/components/ui/ReadAloudButton";

/**
 * Connects the Money Life Simulator — found during the final pre-launch
 * audit to be fully built (engine, 4 scenarios, 5 UI components,
 * already decoupled from the old Server Action) but reachable from no
 * page at all. `SimulatorShell` already took the same onComplete
 * callback signature GameShell and LessonPlayer use, so this page is a
 * thin wrapper, not new architecture — no account, no database, same
 * localStorage-only model as everything else under /play.
 */
export default function SimulatorPage() {
  const t = useTranslations();
  const uiLocale = useLocale();
  const { state, isLoaded, completeActivity, recordLastActivity } = useLocalProgress();

  const scenario = state.ageBand ? getStandardScenarioForAgeBand(state.ageBand, t) : undefined;

  // Resuming must cover an UNFINISHED activity too, not only a
  // completed one - see the lesson/game pages' identical effect
  // (including why this is gated on NOT already completed, and why it
  // depends on a primitive boolean rather than `state.completedActivityIds`
  // itself - that array gets a new reference on every unrelated
  // persist elsewhere in the app).
  const isAlreadyCompleted = !!state.ageBand && state.completedActivityIds.includes(`simulator-${state.ageBand}`);
  useEffect(() => {
    if (isLoaded && scenario && state.ageBand && !isAlreadyCompleted) {
      recordLastActivity("money", `simulator-${state.ageBand}`);
    }
  }, [isLoaded, scenario, state.ageBand, isAlreadyCompleted, recordLastActivity]);

  if (!isLoaded) return <div className="grid min-h-screen place-items-center bg-fog text-ink/70">{t("common.loading")}</div>;

  if (!scenario || !state.ageBand) {
    return (
      <main id="main-content" tabIndex={-1} className="grid min-h-screen place-items-center bg-fog px-sm text-center">
        <div>
          <p className="text-base text-ink/70">{t("play.chooseLevelFirst")}</p>
          <Link href="/play" className="mt-sm inline-block text-teal-text hover:underline">
            {t("play.goToWorldMap")}
          </Link>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-fog px-sm py-lg">
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-[700px]">
        <div className="mb-sm mt-2xs flex flex-wrap items-center gap-2xs">
          <p className="text-xs text-ink/70">{t("play.virtualMoneyExplainer")}</p>
          <ReadAloudButton text={t("play.virtualMoneyExplainer")} uiLocale={uiLocale} />
        </div>
        <SimulatorShell
          scenario={scenario}
          currencyCode={state.currencyCode}
          simulationActivityId={`simulator-${state.ageBand}`}
          backHref="/play"
          onComplete={(activityId, wasCorrect, xpReward, coinRewardMinorUnits) => {
            const result = completeActivity(activityId, wasCorrect, xpReward, coinRewardMinorUnits, {inlineReward: true, quest: "money"});
            return { xpAwarded: result.xpAwarded, coinsAwarded: result.coinsAwarded };
          }}
        />
      </main>
    </div>
  );
}
