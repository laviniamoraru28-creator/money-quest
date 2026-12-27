"use client";

import {useEffect, useRef, useState} from "react";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import type {Locale} from "@/i18n/config";

type SceneCopy = readonly [string, string, string, string, string, string];
const copy: Record<Locale, SceneCopy> = {
  en: ["Start the picnic.", "Rain changed the plan. Choose what to do indoors.", "Move the picnic indoors", "Play a game indoors", "You moved the picnic indoors.", "You chose to play together indoors."],
  ro: ["Începe picnicul.", "Ploaia a schimbat planul. Alege ce să faci înăuntru.", "Mută picnicul înăuntru", "Joacă un joc înăuntru", "Ai mutat picnicul înăuntru.", "Ai ales să vă jucați împreună înăuntru."],
  es: ["Empieza el pícnic.", "La lluvia cambió el plan. Elige qué hacer dentro.", "Llevar el pícnic adentro", "Jugar dentro", "Has llevado el pícnic adentro.", "Habéis elegido jugar juntos dentro."],
  fr: ["Commence le pique-nique.", "La pluie change le plan. Choisis quoi faire à l’intérieur.", "Déplacer le pique-nique à l’intérieur", "Jouer à l’intérieur", "Tu as déplacé le pique-nique à l’intérieur.", "Vous avez choisi de jouer ensemble à l’intérieur."],
  de: ["Beginne das Picknick.", "Der Regen ändert den Plan. Wähle, was ihr drinnen macht.", "Picknick nach drinnen verlegen", "Drinnen spielen", "Du hast das Picknick nach drinnen verlegt.", "Ihr habt euch für ein Spiel drinnen entschieden."],
  it: ["Inizia il picnic.", "La pioggia cambia il piano. Scegli cosa fare al chiuso.", "Sposta il picnic al chiuso", "Fai un gioco al chiuso", "Hai spostato il picnic al chiuso.", "Avete scelto di giocare insieme al chiuso."],
  pt: ["Começa o piquenique.", "A chuva mudou o plano. Escolhe o que fazer lá dentro.", "Levar o piquenique para dentro", "Jogar lá dentro", "Levaste o piquenique para dentro.", "Escolheram jogar juntos lá dentro."],
  nl: ["Begin met de picknick.", "De regen verandert het plan. Kies wat je binnen wilt doen.", "Verplaats de picknick naar binnen", "Speel binnen een spel", "Je hebt de picknick naar binnen verplaatst.", "Jullie hebben gekozen om samen binnen te spelen."],
  pl: ["Zacznij piknik.", "Deszcz zmienił plan. Wybierz, co zrobisz w domu.", "Przenieś piknik do domu", "Zagraj w domu", "Piknik przeniósł się do domu.", "Wybraliście wspólną grę w domu."],
};

const tile = "min-h-14 min-w-0 rounded-xl border-2 border-teal/40 bg-cream p-2 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal";

export function ExplorerPlanLab({locale, speechLocale, onComplete}: {
  locale: Locale;
  speechLocale: string;
  onComplete: () => void;
}) {
  const [start, change, picnic, play, moved, played] = copy[locale];
  const [phase, setPhase] = useState<"outdoors" | "rain" | "picnic" | "play">("outdoors");
  const scene = useRef<HTMLElement>(null);
  const previous = useRef(phase);
  const done = phase === "picnic" || phase === "play";
  const prompt = {outdoors: start, rain: change, picnic: moved, play: played}[phase];

  useEffect(() => {
    if (phase === previous.current) return;
    previous.current = phase;
    scene.current?.querySelector<HTMLElement>(done ? "[role=status]" : "[data-plan-choice]")?.focus();
  }, [phase, done]);

  function choose(next: "picnic" | "play") {
    setPhase(next);
    onComplete();
  }

  return (
    <section ref={scene} data-explorer-plan={phase} aria-label={prompt}
      className="relative mt-4 grid min-w-0 grid-cols-1 gap-3 text-center">
      <div><ReadAloudButton text={prompt} uiLocale={speechLocale}/></div>
      <div aria-hidden="true" className="grid min-h-20 content-center gap-2 rounded-xl border border-teal/30 bg-fog p-2 text-3xl">
        {done ? <><span>🏠</span><span data-plan-outcome={phase}>🧒 {phase === "picnic" ? "🧺 🥪" : "🎲 🧩"} 👧</span></>
          : phase === "rain" ? <span data-plan-rain>🌧️ 🧺 → 🏠</span>
          : <span>☀️ 🌳 🧺</span>}
      </div>
      {phase === "outdoors" && (
        <button type="button" className={tile} data-plan-start aria-label={start} onClick={() => setPhase("rain")}>
          <span aria-hidden="true">🧺 ▶</span>
        </button>
      )}
      {phase === "rain" && (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className={tile} data-plan-choice="picnic" aria-label={picnic} onClick={() => choose("picnic")}>
            <span aria-hidden="true">🏠 🧺</span>
          </button>
          <button type="button" className={tile} data-plan-choice="play" aria-label={play} onClick={() => choose("play")}>
            <span aria-hidden="true">🏠 🎲</span>
          </button>
        </div>
      )}
      <p role="status" tabIndex={-1} className="min-h-8 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal">
        <span aria-hidden="true">{done ? "✓" : ""}</span>
        <span className="sr-only">{done ? prompt : ""}</span>
      </p>
    </section>
  );
}
