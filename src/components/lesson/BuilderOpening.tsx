"use client";

import {useEffect, useRef, useState, type ReactNode} from "react";
import {useLocale} from "next-intl";
import {skipScene} from "@/content/cinematic-copy";
import type {Locale} from "@/i18n/config";

export const replayOpening = {
  en: "Replay introduction", ro: "Revezi introducerea", es: "Repetir introducción",
  fr: "Revoir l’introduction", de: "Einführung wiederholen", it: "Rivedi l’introduzione",
  pt: "Rever introdução", nl: "Intro opnieuw bekijken", pl: "Powtórz wprowadzenie",
} satisfies Record<Locale, string>;

const control = "min-h-12 rounded-xl border-2 border-teal bg-white px-3 py-2 text-base font-bold text-teal-text focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal [overflow-wrap:anywhere]";

export function BuilderOpening({title, stageId, renderStory, children}: {
  title: string;
  stageId: string;
  renderStory: (finish: () => void) => ReactNode;
  children: ReactNode;
}) {
  const locale = useLocale() as Locale;
  const [phase, setPhase] = useState<"opening" | "task" | "replay">("opening");
  const story = useRef<HTMLDivElement>(null);
  const task = useRef<HTMLDivElement>(null);
  const practicing = phase === "task";
  const finish = () => setPhase("task");

  useEffect(() => {
    window.dispatchEvent(new Event("moneyquest-stop-speech"));
    const target = practicing ? task.current : story.current;
    target?.focus({preventScroll:true});
    target?.scrollIntoView({block:"start"});
  }, [practicing]);

  // Mount the activity only after entry. Keep it mounted during replays so
  // that partial answers and feedback survive without writing progress.
  return <>
    {!practicing && <div ref={story} role="group" aria-label={title} tabIndex={-1} className="scroll-mt-24">
      <div className="mb-xs flex justify-end">
        <button type="button" data-skip-opening className={control} onClick={finish}>
          {skipScene[locale]} <span aria-hidden="true">↷</span>
        </button>
      </div>
      {renderStory(finish)}
    </div>}
    {phase !== "opening" && <div ref={task} hidden={!practicing} role="group" aria-label={title}
      tabIndex={-1} data-builder-activity={stageId} className="scroll-mt-24">
      <button type="button" data-replay-opening className={control+" mb-xs"} onClick={() => setPhase("replay")}>
        <span aria-hidden="true">↻ </span>{replayOpening[locale]}
      </button>
      {children}
    </div>}
  </>;
}
