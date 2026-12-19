"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { MissionMechanic } from "@/game-engine/mechanics/MissionMechanic";
import { ReadAloudButton } from "@/components/ui/ReadAloudButton";
import type { MissionRound } from "@/game-engine/types";

const teamHelpCopy: Record<string, readonly [string, string, string, string]> = {
  en: ["Offer help", "Yes, please. Take one box.", "Take one box", "One box each."],
  ro: ["Oferă ajutor", "Da, te rog. Ia o cutie.", "Ia o cutie", "Fiecare are o cutie."],
  es: ["Ofrece ayuda", "Sí, por favor. Toma una caja.", "Toma una caja", "Una caja para cada uno."],
  fr: ["Propose ton aide", "Oui, merci. Prends une boîte.", "Prends une boîte", "Une boîte chacun."],
  de: ["Biete Hilfe an", "Ja, bitte. Nimm eine Kiste.", "Nimm eine Kiste", "Jeder hat eine Kiste."],
  it: ["Offri aiuto", "Sì, grazie. Prendi una scatola.", "Prendi una scatola", "Una scatola a testa."],
  pt: ["Oferece ajuda", "Sim, por favor. Pega numa caixa.", "Pega numa caixa", "Uma caixa para cada um."],
  nl: ["Bied hulp aan", "Ja, graag. Pak één doos.", "Pak één doos", "Ieder heeft één doos."],
  pl: ["Zaproponuj pomoc", "Tak, proszę. Weź jedno pudełko.", "Weź jedno pudełko", "Każde z was ma jedno pudełko."],
};

/**
 * One Leadership Lab scenario (brief section 11) — a short, standalone
 * practice prompt, collapsed by default so the list stays scannable.
 * Reuses MissionMechanic exactly like every larger mission's decision
 * point, rather than a bespoke "short scenario" component — the shape
 * (situation + a few choices, each with its own consequence) is
 * identical, just shorter content.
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

  const [credits, setCredits] = useState<string[]>(() => isCompleted ? ["art", "plant"] : []);
  const [offeredHelp, setOfferedHelp] = useState(false);
  const [retry, setRetry] = useState(false);
  const contributors = [{id:"art", avatar:"👩🏽‍🎨", work:"🎨"}, {id:"plant", avatar:"👨🏻‍🌾", work:"🌱"}];
  const target = contributors.find(person => !credits.includes(person.id));
  const practiceCredit = isExplorer && scenarioId === "lab-credit-for-idea";

  const help = teamHelpCopy[uiLocale.split("-")[0] || "en"] ?? teamHelpCopy.en!;
  const helpMessage = isCompleted ? help[3] : offeredHelp ? help[1] : help[0];

  const round: MissionRound = {
    id: scenarioId,
    mechanic: "mission",
    prompt: "",
    hint: "",
    explanation: "",
    situation: t(`leadershipQuest.lab.${scenarioId}.situation`),
    choices: choiceKeys.map((key) => ({
      key,
      label: t(`leadershipQuest.lab.${scenarioId}.choices.${key}.label`),
      consequence: t(`leadershipQuest.lab.${scenarioId}.choices.${key}.consequence`),
    })),
  };

  return (
    <div className="rounded-md border border-ink/10 bg-cream p-sm">
      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        aria-expanded={isOpen}
        className="flex min-h-touch-min-child w-full items-center justify-between gap-xs text-left"
      >
        <span className="font-medium text-ink">{t(`leadershipQuest.lab.${scenarioId}.title`)}</span>
        <span aria-hidden="true" className="shrink-0 text-lg">
          {isCompleted ? "✅" : isOpen ? "▲" : "▼"}
        </span>
      </button>

      {isOpen && (
        <div className="mt-sm">
          {practiceCredit ? <section data-credit-practice className="space-y-3 rounded-xl bg-white p-4 text-center">
            <ReadAloudButton text={round.situation} uiLocale={uiLocale}/>
            <div aria-hidden="true" className="text-3xl">{target ? target.work + " → ⭐ → ?" : "🎨 ⭐ · 🌱 ⭐"}</div>
            <div className="grid grid-cols-2 gap-3">
              {contributors.map(person => <button type="button" key={person.id} data-contributor={person.id}
                disabled={credits.includes(person.id)}
                className="min-h-20 rounded-xl border-2 border-teal text-3xl"
                onClick={()=>{
                  if (person.id !== target?.id) { setRetry(true); return; }
                  setRetry(false);
                  const next = [...credits, person.id];
                  setCredits(next);
                  if (next.length === contributors.length) onAnswer("point-out-whose-idea-it-was");
                }}>
                {person.avatar} {person.work} {credits.includes(person.id) ? "⭐" : ""}
              </button>)}
            </div>
            <div role="status">{retry ? "↻" : credits.length === contributors.length ? "✓" : ""}</div>
          </section> : isExplorer && scenarioId === "lab-tired-teammate" ? (
            <section data-team-help className="space-y-3 rounded-xl bg-white p-4 text-center">
              <ReadAloudButton text={helpMessage} uiLocale={uiLocale}/>
              <div role="status" className="text-3xl">
                <span aria-hidden="true">{isCompleted ? "🙂 📦 · 🧒 📦" : offeredHelp ? "😮‍💨 📦📦 · 👍" : "😮‍💨 📦📦 · 🧒"}</span>
                <span className="sr-only">{helpMessage}</span>
              </div>
              {!isCompleted && (
                <button type="button" data-help-step={offeredHelp ? "share" : "offer"}
                  aria-label={offeredHelp ? help[2] : help[0]}
                  className="min-h-20 min-w-24 rounded-xl border-2 border-teal text-3xl"
                  onClick={() => offeredHelp ? onAnswer("take-something-off-their-plate") : setOfferedHelp(true)}>
                  {offeredHelp ? "📦 → 🧒" : "🧒 🤲 ?"}
                </button>
              )}
            </section>
          ) : <MissionMechanic
            round={round}
            currencyCode={currencyCode}
            uiLocale={uiLocale}
            usesCurrency={false}
            isExplorer={isExplorer}
            onAnswer={(_isCorrect, choiceKey) => {
              if (choiceKey) onAnswer(choiceKey);
            }}
            isResolved={isCompleted}
          />}
        </div>
      )}
    </div>
  );
}
