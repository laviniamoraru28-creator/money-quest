"use client";

import { useState } from "react";
import { ReadAloudButton } from "@/components/ui/ReadAloudButton";
import { explorerSpeechLang } from "@/lib/explorer/speech-lang";

const COPY: Record<string, readonly [string, string, string, string, string, string]> = {
  en: ["Use up to five practice coins to make items", "Coins left", "Simple item", "Special item", "Start again", "Finish"],
  ro: ["Folosește până la cinci monede de probă ca să faci obiecte", "Monede rămase", "Obiect simplu", "Obiect special", "Reia", "Gata"],
  es: ["Usa hasta cinco monedas de práctica para crear artículos", "Monedas restantes", "Artículo sencillo", "Artículo especial", "Volver a empezar", "Terminar"],
  fr: ["Utilise jusqu’à cinq pièces pour fabriquer des objets", "Pièces restantes", "Objet simple", "Objet spécial", "Recommencer", "Terminer"],
  de: ["Stelle mit bis zu fünf Übungsmünzen Gegenstände her", "Übrige Münzen", "Einfaches Stück", "Besonderes Stück", "Neu beginnen", "Fertig"],
  it: ["Usa fino a cinque monete di prova per creare oggetti", "Monete rimaste", "Oggetto semplice", "Oggetto speciale", "Ricomincia", "Finisci"],
  pt: ["Usa até cinco moedas de treino para criar objetos", "Moedas restantes", "Objeto simples", "Objeto especial", "Recomeçar", "Terminar"],
  nl: ["Maak spullen met maximaal vijf oefenmuntjes", "Muntjes over", "Eenvoudig voorwerp", "Bijzonder voorwerp", "Opnieuw beginnen", "Klaar"],
  pl: ["Użyj do pięciu monet treningowych, by zrobić przedmioty", "Pozostałe monety", "Prosty przedmiot", "Wyjątkowy przedmiot", "Zacznij od nowa", "Zakończ"],
};

export function ExplorerBudgetChallenge({locale, onComplete}: {locale: string; onComplete: () => void}) {
  const [simple, setSimple] = useState(0);
  const [special, setSpecial] = useState(0);
  const [finished, setFinished] = useState(false);
  const remaining = 5-simple-3*special;
  const [prompt, coins, simpleItem, specialItem, reset, finish] = COPY[locale] ?? COPY.en!;

  return (
    <section data-explorer-budget className="mt-sm grid gap-sm text-center" aria-label={prompt}>
      <div className="flex justify-center"><ReadAloudButton text={prompt} uiLocale={explorerSpeechLang()} /></div>
      <p role="status" data-budget-remaining={remaining} className="font-bold">
        <span className="sr-only">{coins}: </span>{remaining}<span aria-hidden="true"> {"🪙".repeat(remaining)}</span>
      </p>
      <div className="grid grid-cols-2 gap-xs">
        <button type="button" data-budget-buy="simple" disabled={finished || remaining < 1}
          aria-label={`${simpleItem}: 1`} onClick={() => setSimple(simple+1)}
          className="min-h-20 rounded-2xl border-2 border-teal bg-white p-xs text-2xl disabled:opacity-50">
          <span aria-hidden="true">🪙1 → 🧵</span>
        </button>
        <button type="button" data-budget-buy="special" disabled={finished || remaining < 3}
          aria-label={`${specialItem}: 3`} onClick={() => setSpecial(special+1)}
          className="min-h-20 rounded-2xl border-2 border-teal bg-white p-xs text-2xl disabled:opacity-50">
          <span aria-hidden="true">🪙3 → 🎁</span>
        </button>
      </div>
      <div role="status" data-budget-items={simple+special} className="min-h-10 text-2xl">
        <span aria-hidden="true">{"🧵".repeat(simple)}{"🎁".repeat(special)}</span>
        <span className="sr-only">{simpleItem}: {simple}. {specialItem}: {special}.</span>
      </div>
      <div className="grid grid-cols-2 gap-xs">
        <button type="button" aria-label={reset} data-budget-reset onClick={() => {setSimple(0); setSpecial(0); setFinished(false);}}
          className="min-h-16 rounded-2xl border-2 border-teal bg-white text-3xl"><span aria-hidden="true">↻</span></button>
        <button type="button" aria-label={finish} data-budget-finish disabled={remaining === 5 || finished}
          onClick={() => {setFinished(true); onComplete();}}
          className="min-h-16 rounded-2xl border-2 border-teal bg-white text-3xl disabled:opacity-50"><span aria-hidden="true">✓</span></button>
      </div>
    </section>
  );
}
