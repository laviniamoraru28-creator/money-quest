"use client";

import { useParams } from "next/navigation";
import { useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { useLocalProgress } from "@/lib/local-progress/use-local-progress";
import { getLessonStructureById, getNextActivityAcrossWorlds, getPreviousActivityAcrossWorlds, getActivityPosition, getActivityHref } from "@/content/catalog";
import { buildActivityDetailFromLesson } from "@/lib/domain/activity";
import type { LocalizedLessonText } from "@/content/curriculum/localized-types";
import { LessonPlayer } from "@/components/lesson/LessonPlayer";

export default function LessonPage() {
  const params = useParams<{ worldId: string; activityId: string }>();
  const router = useRouter();
  const t = useTranslations();
  const locale = useLocale();
  const { state, isLoaded, completeActivity, recordLastActivity } = useLocalProgress();

  const requestedStructure = getLessonStructureById(params.activityId);
  const requestedWorldId = requestedStructure?.worldId;
  const correctId = requestedStructure && state.ageBand && requestedStructure.ageBand !== state.ageBand
    ? `${state.ageBand}-${requestedStructure.topicId}-l1`
    : null;

  useEffect(() => {
    if (isLoaded && correctId && requestedWorldId) {
      router.replace(`/play/world/${requestedWorldId}/lesson/${correctId}`);
    }
  }, [isLoaded, correctId, requestedWorldId, router]);

  // Resuming must cover an UNFINISHED activity too, not only a
  // completed one - a child who opens a lesson but never submits an
  // answer should still resume straight back into it. Gated on NOT
  // already completed: re-opening a FINISHED lesson (including a page
  // reload right after finishing it) must not keep bumping its
  // timestamp - `completeActivity()`'s own write already recorded the
  // correct, stable resume point at the moment it was finished.
  //
  // Depends on `isAlreadyCompleted` (a primitive boolean), never on
  // `state.completedActivityIds` itself - `readFromStorage()`
  // allocates a brand-new array on every read, so ANY unrelated
  // persist elsewhere in the app (even a no-op, like a wrong-answer
  // attempt that intentionally changes nothing) would otherwise give
  // this array a new reference and wrongly re-fire this effect,
  // overwriting the activity's resume timestamp on every keystroke.
  const isAlreadyCompleted = !!requestedStructure && state.completedActivityIds.includes(requestedStructure.id);
  useEffect(() => {
    if (isLoaded && requestedStructure && !correctId && requestedStructure.worldId === params.worldId && !isAlreadyCompleted) {
      recordLastActivity("money", requestedStructure.id);
    }
  }, [isLoaded, requestedStructure, correctId, params.worldId, isAlreadyCompleted, recordLastActivity]);

  if (!isLoaded) return <div className="grid min-h-screen place-items-center bg-fog text-ink/70">{t("common.loading")}</div>;

  const structure = requestedStructure;
  if (!structure || !state.ageBand || correctId || structure.worldId !== params.worldId) {
    return (
      <main id="main-content" tabIndex={-1} className="grid min-h-screen place-items-center bg-fog px-sm text-center">
        <div>
          <p className="text-base text-ink/70">{t("play.lessonNotAvailable")}</p>
          <Link href={`/play/world/${params.worldId}`} className="mt-sm inline-block text-teal-text hover:underline">
            {t("play.backToTheWorld")}
          </Link>
        </div>
      </main>
    );
  }

  // t.raw() — next-intl's API for a structured JSON value, not a
  // single interpolated string — since a lesson's shape doesn't
  // decompose into flat per-field t() calls (see activity.ts's own
  // comment on buildActivityDetailFromLesson).
  const localizedText = t.raw(`curriculum.${structure.id}`) as LocalizedLessonText;
  const activity = buildActivityDetailFromLesson(structure, localizedText, state.completedActivityIds, state.currencyCode, state.ageBand);

  const nextEntry = getNextActivityAcrossWorlds(params.worldId, state.ageBand, structure.id, t);
  const nextActivityHref = nextEntry ? getActivityHref(nextEntry.worldId, nextEntry) : null;
  const previousEntry = getPreviousActivityAcrossWorlds(params.worldId, state.ageBand, structure.id, t);
  const previousActivityHref = previousEntry ? getActivityHref(previousEntry.worldId, previousEntry) : null;
  const activityPosition = getActivityPosition(params.worldId, state.ageBand, structure.id, t);

  return (
    <div className="min-h-screen bg-fog px-sm py-lg">
      <main id="main-content" tabIndex={-1} data-explorer-answers={state.ageBand === "explorer" ? "" : undefined} className="mx-auto max-w-[700px]">
        <LessonPlayer key={`${locale}:${params.activityId}`}
          activity={activity}
          backToWorldHref={`/play/world/${params.worldId}`}
          nextActivityHref={nextActivityHref}
          previousActivityHref={previousActivityHref}
          activityPosition={activityPosition}
          onComplete={(activityId, wasCorrect, xpReward, coinRewardMinorUnits) => {
            const result = completeActivity(activityId, wasCorrect, xpReward, coinRewardMinorUnits, {inlineReward: true, quest: "money"});
            return { xpAwarded: result.xpAwarded, coinsAwarded: result.coinsAwarded };
          }}
        />
      </main>
    </div>
  );
}
