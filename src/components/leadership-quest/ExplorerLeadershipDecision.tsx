"use client";

import { useState } from "react";
import type { MissionRound } from "@/game-engine/types";
import { ReadAloudButton } from "@/components/ui/ReadAloudButton";
import { explorerSpeechLang } from "@/lib/explorer/speech-lang";

type Choice = MissionRound["choices"][number];

type Scene = {
  scene: string;
  actionIcons: Record<string, string>;
  preferredKeys: string[];
  reactions: Record<string, { faces: string; trust: number; progress: number }>;
};

const SCENES: Record<string, Scene> = {
  "meet-your-team-reflection": scene("🤝", ["excited", "nervous-but-ready"], ["🎉", "🌱"]),
  "everyone-has-an-idea-choice": scene("💡💡", ["combine-both-ideas", "let-them-decide-together"], ["🧩", "🗳️"]),
  "missing-task-choice": scene("📋❓", ["ask-what-happened", "do-it-yourself-quietly"], ["👂", "🙋"]),
  "big-mistake-choice": scene("🧱💥", ["talk-privately", "fix-it-yourself"], ["🤝", "🛠️"]),
  "angry-customer-choice": scene("😠🛍️", ["listen-first", "apologise-and-fix-it"], ["👂", "🧰"]),
  "better-idea-choice": scene("💡✨", ["combine-ideas", "ask-the-team-to-vote"], ["🧩", "🗳️"]),
  "team-conflict-choice": scene("😟⚡😟", ["hear-both-sides", "find-common-ground"], ["👂👂", "🤝"]),
  "motivation-problem-choice": scene("😴🎯", ["check-in-with-each-person", "explain-the-goal-again"], ["💬", "🗺️"]),
  "the-deadline-choice": scene("⏰📋", ["explain-the-new-plan-to-everyone", "ask-the-team-what-to-cut"], ["📣", "✂️"]),
  "pressure-test-reflection": scene("🌪️🧘", ["stay-calm-and-work-the-list", "ask-the-team-for-help"], ["✅", "🙋"]),
  "final-challenge-choice-1": scene("🏁🤝", ["trust-the-team-to-handle-it", "ask-for-a-quick-check-in"], ["🌟", "💬"]),
  "final-challenge-choice-2": scene("🎊🏆", ["celebrate-what-the-team-achieved", "thank-each-person-individually"], ["🎉", "💛"]),
};

function scene(sceneIcon: string, keys: string[], icons: string[]): Scene {
  return {
    scene: sceneIcon,
    preferredKeys: keys,
    actionIcons: Object.fromEntries(keys.map((key, index) => [key, icons[index] ?? "🤝"])),
    reactions: Object.fromEntries(keys.map((key, index) => [key, {
      faces: index === 0 ? "🙂 🙂 🙂" : "😊 🙂 😊",
      trust: index === 0 ? 2 : 3,
      progress: index === 0 ? 3 : 2,
    }])),
  };
}

export function explorerLeadershipChoices(eventId: string, choices: Choice[]): Choice[] {
  const preferred = SCENES[eventId]?.preferredKeys;
  if (!preferred) return choices.slice(0, 2);
  const selected = preferred.map(key => choices.find(choice => choice.key === key)).filter((choice): choice is Choice => Boolean(choice));
  return selected.length === 2 ? selected : choices.slice(0, 2);
}

export function ExplorerLeadershipDecision({
  eventId,
  situation,
  choices,
  resolvedChoiceKey,
  onChoose,
}: {
  eventId: string;
  situation: string;
  choices: Choice[];
  resolvedChoiceKey?: string;
  onChoose: (choiceKey: string) => void;
}) {
  const config = SCENES[eventId] ?? scene("🤝", choices.slice(0, 2).map(choice => choice.key), ["🤲", "👋"]);
  const availableChoices = explorerLeadershipChoices(eventId, choices);
  const [localChoice, setLocalChoice] = useState<string | null>(null);
  const selectedKey = localChoice ?? resolvedChoiceKey ?? null;
  const selectedChoice = availableChoices.find(choice => choice.key === selectedKey);
  const reaction = selectedKey ? config.reactions[selectedKey] : undefined;

  function choose(choice: Choice) {
    if (selectedKey) return;
    setLocalChoice(choice.key);
    onChoose(choice.key);
  }

  return (
    <section data-explorer-leadership-decision={eventId} aria-label={situation} className="min-w-0">
      <div className="min-w-0 overflow-hidden rounded-3xl bg-gradient-to-b from-teal/10 to-cream p-xs text-center">
        <div aria-hidden="true" className="text-5xl motion-safe:animate-pulse">{config.scene}</div>
        <div aria-hidden="true" className="mt-xs grid min-w-0 grid-cols-4 gap-2xs text-3xl">
          <span className="min-w-0">💡</span><span className="min-w-0">🔧</span><span className="min-w-0">🎤</span><span className="min-w-0">📋</span>
        </div>
      </div>

      <div className="mt-xs flex justify-center">
        <ReadAloudButton text={[situation, ...availableChoices.map(choice => choice.label)].join(". ")} uiLocale={explorerSpeechLang()} />
      </div>

      <div className="mt-sm grid min-w-0 grid-cols-[repeat(2,minmax(0,1fr))] gap-xs">
        {availableChoices.map(choice => {
          const isSelected = selectedKey === choice.key;
          return (
            <button
              key={choice.key}
              type="button"
              data-explorer-leadership-action={choice.key}
              aria-label={choice.label}
              aria-pressed={isSelected}
              disabled={Boolean(selectedKey)}
              onClick={() => choose(choice)}
              className="min-h-28 min-w-0 rounded-3xl border-4 border-teal/25 bg-white p-xs text-center shadow-resting focus-visible:outline focus-visible:outline-4 focus-visible:outline-gold aria-pressed:border-teal aria-pressed:bg-teal/5 disabled:opacity-100"
            >
              <span aria-hidden="true" className="block text-5xl">{config.actionIcons[choice.key] ?? "🤝"}</span>
              {isSelected && <span aria-hidden="true" className="mt-2xs block text-3xl text-success-text">✓</span>}
              <span className="answer-label sr-only">{choice.label}</span>
            </button>
          );
        })}
      </div>

      {selectedChoice && reaction && (
        <div data-explorer-leadership-reaction className="mt-sm rounded-3xl border-4 border-gold/50 bg-gold/10 p-sm text-center" role="status">
          <div aria-hidden="true" className="text-4xl motion-safe:animate-bounce">{reaction.faces}</div>
          <div aria-hidden="true" className="mt-xs grid grid-cols-2 gap-xs text-2xl">
            <div className="rounded-2xl bg-white p-xs">🤝 {"●".repeat(reaction.trust)}{"○".repeat(3 - reaction.trust)}</div>
            <div className="rounded-2xl bg-white p-xs">🌱 {"●".repeat(reaction.progress)}{"○".repeat(3 - reaction.progress)}</div>
          </div>
          <span className="sr-only">{selectedChoice.consequence}</span>
          <div className="mt-xs flex justify-center">
            <ReadAloudButton text={selectedChoice.consequence} uiLocale={explorerSpeechLang()} />
          </div>
        </div>
      )}
    </section>
  );
}
