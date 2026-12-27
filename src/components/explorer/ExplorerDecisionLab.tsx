"use client";

import {useEffect, useRef, useState} from "react";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import type {Locale} from "@/i18n/config";

const rounds = [
  {toy: "🧸", goal: "⚽", budget: 5, price: 2},
  {toy: "🚗", goal: "🧩", budget: 6, price: 3},
] as const;
const copy: Record<Locale, [string, string, string, string, string, string]> = {
  en: ["Pause and check your coins.", "Choose the toy or keep enough for your goal.", "Buy the toy", "Save for your goal", "Now you are short of coins for your goal. Try again.", "Next scene"],
  ro: ["Oprește-te și verifică monedele.", "Alege jucăria sau păstrează destule monede pentru ce ți-ai propus.", "Cumpără jucăria", "Păstrează monedele pentru ce ți-ai propus", "Acum îți lipsesc monede pentru ce ți-ai propus. Încearcă din nou.", "Scena următoare"],
  es: ["Haz una pausa y mira tus monedas.", "Elige el juguete o guarda lo suficiente para tu meta.", "Comprar el juguete", "Ahorrar para tu meta", "Ahora te faltan monedas para tu meta. Inténtalo de nuevo.", "Siguiente escena"],
  fr: ["Fais une pause et regarde tes pièces.", "Choisis le jouet ou garde assez de pièces pour ton objectif.", "Acheter le jouet", "Économiser pour ton objectif", "Il te manque maintenant des pièces pour ton objectif. Réessaie.", "Scène suivante"],
  de: ["Halte kurz inne und schau auf deine Münzen.", "Wähle das Spielzeug oder behalte genug Münzen für dein Ziel.", "Spielzeug kaufen", "Für dein Ziel sparen", "Jetzt fehlen dir Münzen für dein Ziel. Versuch es noch einmal.", "Nächste Szene"],
  it: ["Fermati e controlla le monete.", "Scegli il giocattolo o tieni abbastanza monete per il tuo obiettivo.", "Compra il giocattolo", "Risparmia per il tuo obiettivo", "Ora ti mancano delle monete per il tuo obiettivo. Riprova.", "Scena successiva"],
  pt: ["Faz uma pausa e vê as tuas moedas.", "Escolhe o brinquedo ou guarda moedas suficientes para o teu objetivo.", "Comprar o brinquedo", "Poupar para o teu objetivo", "Agora faltam-te moedas para o teu objetivo. Tenta novamente.", "Cena seguinte"],
  nl: ["Stop even en bekijk je munten.", "Kies het speelgoed of houd genoeg munten over voor je doel.", "Koop het speelgoed", "Spaar voor je doel", "Nu kom je munten tekort voor je doel. Probeer het opnieuw.", "Volgende scène"],
  pl: ["Zatrzymaj się i sprawdź swoje monety.", "Wybierz zabawkę albo zachowaj dość monet na swój cel.", "Kup zabawkę", "Oszczędzaj na swój cel", "Teraz brakuje ci monet na twój cel. Spróbuj ponownie.", "Następna scena"],
};

const tile = "min-h-14 min-w-0 rounded-xl border-2 border-teal/40 bg-cream p-2 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal";

function Coins({count}: {count: number}) {
  return (
    <span className="flex flex-wrap items-center justify-center gap-0.5 text-xl" data-decision-coins={count}>
      <span className="sr-only">{count}</span>
      {Array.from({length: count}, (_, index) => <span key={index} aria-hidden="true">🪙</span>)}
    </span>
  );
}

export function ExplorerDecisionLab({locale, speechLocale, retry, success, onComplete}: {
  locale: Locale;
  speechLocale: string;
  retry: string;
  success: string;
  onComplete: () => void;
}) {
  const [pause, choose, buy, save, short, next] = copy[locale];
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"offer" | "budget" | "short" | "saved">("offer");
  const scene = useRef<HTMLElement>(null);
  const previous = useRef(phase);
  const round = rounds[index]!;
  const final = index === rounds.length - 1;
  const prompt = {offer: pause, budget: choose, short, saved: success}[phase];
  const remaining = phase === "short" ? round.budget - round.price : round.budget;

  useEffect(() => {
    if (previous.current === phase) return;
    previous.current = phase;
    const selector = phase === "offer" ? "[data-decision-pause]"
      : phase === "budget" ? "[data-decision-buy]"
      : phase === "short" ? "[data-decision-retry]"
      : final ? "[role=status]" : "[data-decision-next]";
    scene.current?.querySelector<HTMLElement>(selector)?.focus();
  }, [phase, final]);

  return (
    <section ref={scene} aria-label={prompt} data-explorer-decision={phase} data-decision-round={index + 1}
      className="relative mt-4 grid min-w-0 grid-cols-1 gap-3 text-center">
      <div><ReadAloudButton text={prompt} uiLocale={speechLocale}/></div>
      {phase === "offer" ? (
        <>
          <div aria-hidden="true" className="text-4xl">⏳ {round.toy}</div>
          <button type="button" className={tile} data-decision-pause aria-label={pause} onClick={() => setPhase("budget")}>
            <span aria-hidden="true">⏸</span>
          </button>
        </>
      ) : (
        <>
          <div data-decision-pocket className="rounded-xl border border-teal/30 bg-fog p-2">
            <span aria-hidden="true" className="text-3xl">👛</span>
            <Coins count={remaining}/>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-teal/30 bg-fog p-2">
              <span aria-hidden="true" className="text-3xl">{round.toy}</span>
              <Coins count={round.price}/>
            </div>
            <div data-decision-goal className="rounded-xl border border-teal/30 bg-fog p-2">
              <span aria-hidden="true" className="text-3xl">🎯 {round.goal}</span>
              <Coins count={round.budget}/>
            </div>
          </div>
          {phase === "budget" && (
            <div className="grid grid-cols-2 gap-2">
              <button type="button" data-decision-buy aria-label={buy} className={tile} onClick={() => setPhase("short")}>
                <span aria-hidden="true">🛒 {round.toy}</span>
              </button>
              <button type="button" data-decision-save aria-label={save} className={tile} onClick={() => {setPhase("saved"); if (final) onComplete();}}>
                <span aria-hidden="true">🐷 🎯</span>
              </button>
            </div>
          )}
        </>
      )}
      <div role="status" tabIndex={-1} className="min-h-8 text-3xl">
        <span aria-hidden="true">{phase === "short" ? "🎯 ✕" : phase === "saved" ? "🎯 ✓" : ""}</span>
        <span className="sr-only">{phase === "short" ? short : phase === "saved" ? success : ""}</span>
      </div>
      {phase === "short" && (
        <button type="button" data-decision-retry aria-label={retry} className={tile} onClick={() => setPhase("budget")}>
          <span aria-hidden="true">↻</span>
        </button>
      )}
      {phase === "saved" && !final && (
        <button type="button" data-decision-next aria-label={next} className={tile} onClick={() => {setIndex(index + 1); setPhase("offer");}}>
          <span aria-hidden="true">→</span>
        </button>
      )}
    </section>
  );
}
