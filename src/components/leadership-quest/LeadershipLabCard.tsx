"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { MissionMechanic } from "@/game-engine/mechanics/MissionMechanic";
import type { MissionRound } from "@/game-engine/types";
import { AdventureAvatar } from "@/components/AdventureAvatar";
import { ReadAloudButton } from "@/components/ui/ReadAloudButton";

const SCENE_ICONS: Record<string, string> = {
  "lab-rejected-idea": "💡💔",
  "lab-quiet-teammate": "🙂🤫",
  "lab-hide-or-tell": "🧩⚠️",
  "lab-doesnt-agree": "🗺️↔️",
  "lab-credit-for-idea": "💡🏅",
  "lab-tired-teammate": "😴📦",
  "lab-new-member": "👋🧰",
  "lab-mixed-feedback": "🧩🔧",
};

function actionIcon(choiceKey: string): string {
  if (/help|team|together|introduce|settle-in/.test(choiceKey)) return "🤝";
  if (/ask|check-in|tell|point-out|say-what/.test(choiceKey)) return "💬";
  if (/fix|change|explain|plan/.test(choiceKey)) return "🧩";
  if (/give|take-something/.test(choiceKey)) return "📦";
  if (/hide|avoid/.test(choiceKey)) return "🙈";
  if (/later|after/.test(choiceKey)) return "⏳";
  if (/quiet|nothing|move-on|word-for-it|figure-it-out/.test(choiceKey)) return "✋";
  return "👀";
}

function reactionIcon(choiceKey: string): string {
  if (/help|ask|check|tell|introduce|point|liked|small-task/.test(choiceKey)) return "🙂✨";
  if (/hide|avoid|not-good|nothing/.test(choiceKey)) return "😟…";
  return "🙂";
}

/**
 * One Leadership Lab scenario. Builder and Strategist retain the
 * existing reflective decision mechanic. Explorer gets a separate
 * pictorial action scene: large tap targets, selected-child avatar,
 * optional narration for every action and an immediate teammate
 * reaction. The saved choice, badge and completion contracts remain
 * exactly the same for every band.
 */
export function LeadershipLabCard({
  scenarioId,
  choiceKeys,
  currencyCode,
  uiLocale,
  isExplorer,
  isCompleted,
  onAnswer,
}: {
  scenarioId: string;
  choiceKeys: string[];
  currencyCode: string;
  uiLocale: string;
  isExplorer: boolean;
  isCompleted: boolean;
  onAnswer: (choiceKey: string) => void;
}) {
  const t = useTranslations();
  const [isOpen, setIsOpen] = useState(false);
  const [chosenKey, setChosenKey] = useState<string | null>(null);

  const situation = t(`leadershipQuest.lab.${scenarioId}.situation`);
  const choices = choiceKeys.map((key) => ({
    key,
    label: t(`leadershipQuest.lab.${scenarioId}.choices.${key}.label`),
    consequence: t(`leadershipQuest.lab.${scenarioId}.choices.${key}.consequence`),
  }));
  const round: MissionRound = {
    id: scenarioId,
    mechanic: "mission",
    prompt: "",
    hint: "",
    explanation: "",
    situation,
    choices,
  };
  const chosen = choices.find((choice) => choice.key === chosenKey);

  return (
    <div className="rounded-md border border-ink/10 bg-cream p-sm" data-lab-scenario={scenarioId}>
      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        aria-expanded={isOpen}
        className="flex min-h-touch-min-child w-full items-center justify-between gap-xs text-left"
      >
        <span className="flex items-center gap-xs font-medium text-ink">
          {isExplorer && <span aria-hidden="true" className="text-2xl">{SCENE_ICONS[scenarioId] ?? "🤝"}</span>}
          {t(`leadershipQuest.lab.${scenarioId}.title`)}
        </span>
        <span aria-hidden="true" className="shrink-0 text-lg">
          {isCompleted ? "✅" : isOpen ? "▲" : "▼"}
        </span>
      </button>

      {isOpen && isExplorer && (
        <div className="mt-sm" data-explorer-leadership-lab>
          <div className="grid grid-cols-[auto_1fr] items-center gap-sm rounded-2xl bg-fog p-sm">
            <AdventureAvatar animated size={88} />
            <div className="grid min-h-24 place-items-center rounded-2xl border-2 border-teal/20 bg-white">
              <span
                aria-hidden="true"
                data-teammate-reaction
                className="text-5xl motion-safe:animate-pulse"
              >
                {chosenKey ? reactionIcon(chosenKey) : SCENE_ICONS[scenarioId] ?? "🙂"}
              </span>
            </div>
          </div>

          <div className="mt-sm flex items-start gap-xs rounded-xl border border-teal/20 bg-white p-sm">
            <span aria-hidden="true" className="text-2xl">👀</span>
            <p className="flex-1 text-base font-medium text-ink">{situation}</p>
            <ReadAloudButton text={situation} uiLocale={uiLocale} />
          </div>

          <div className="mt-sm grid gap-sm sm:grid-cols-3">
            {choices.map((choice) => {
              const selected = chosenKey === choice.key;
              return (
                <div key={choice.key} className="grid gap-2xs">
                  <button
                    type="button"
                    data-explorer-action={choice.key}
                    disabled={isCompleted || Boolean(chosenKey)}
                    aria-pressed={selected}
                    onClick={() => {
                      setChosenKey(choice.key);
                      onAnswer(choice.key);
                    }}
                    className={[
                      "min-h-32 rounded-2xl border-4 p-sm text-center shadow-resting focus-visible:outline focus-visible:outline-4 focus-visible:outline-gold",
                      selected ? "border-teal bg-teal/10" : "border-ink/15 bg-white",
                      chosenKey && !selected ? "opacity-50" : "",
                    ].join(" ")}
                  >
                    <span aria-hidden="true" className="block text-5xl">{actionIcon(choice.key)}</span>
                    <span className="mt-2xs block text-base font-bold text-ink">{choice.label}</span>
                  </button>
                  <ReadAloudButton text={choice.label} uiLocale={uiLocale} />
                </div>
              );
            })}
          </div>

          {chosen && (
            <div data-visible-consequence className="mt-sm flex items-start gap-xs rounded-xl border-2 border-teal/30 bg-teal/5 p-sm">
              <span aria-hidden="true" className="text-3xl">{reactionIcon(chosen.key)}</span>
              <p className="flex-1 text-base text-ink">{chosen.consequence}</p>
              <ReadAloudButton text={chosen.consequence} uiLocale={uiLocale} />
            </div>
          )}
        </div>
      )}

      {isOpen && !isExplorer && (
        <div className="mt-sm">
          <MissionMechanic
            round={round}
            currencyCode={currencyCode}
            uiLocale={uiLocale}
            usesCurrency={false}
            isExplorer={false}
            onAnswer={(_isCorrect, choiceKey) => {
              if (choiceKey) onAnswer(choiceKey);
            }}
            isResolved={isCompleted}
          />
        </div>
      )}
    </div>
  );
}
