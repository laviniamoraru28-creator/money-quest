"use client";

import {useEffect, useRef, useState} from "react";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import type {Locale} from "@/i18n/config";

const rounds = [
  {item: "🍎", counts: [2, 4]},
  {item: "🖍️", counts: [5, 3]},
] as const;
const copy: Record<Locale, [string, string, string, string, string]> = {
  en: ["Open both boxes.", "Which box has more?", "Left box", "Right box", "Next scene"],
  ro: ["Deschide ambele cutii.", "În care cutie sunt mai multe?", "Cutia din stânga", "Cutia din dreapta", "Scena următoare"],
  es: ["Abre las dos cajas.", "¿En qué caja hay más?", "Caja izquierda", "Caja derecha", "Siguiente escena"],
  fr: ["Ouvre les deux boîtes.", "Dans quelle boîte y en a-t-il le plus ?", "Boîte de gauche", "Boîte de droite", "Scène suivante"],
  de: ["Öffne beide Schachteln.", "In welcher Schachtel sind mehr?", "Linke Schachtel", "Rechte Schachtel", "Nächste Szene"],
  it: ["Apri entrambe le scatole.", "In quale scatola ce ne sono di più?", "Scatola a sinistra", "Scatola a destra", "Scena successiva"],
  pt: ["Abre as duas caixas.", "Em que caixa há mais?", "Caixa da esquerda", "Caixa da direita", "Cena seguinte"],
  nl: ["Open beide dozen.", "In welke doos zitten er meer?", "Linkerdoos", "Rechterdoos", "Volgende scène"],
  pl: ["Otwórz oba pudełka.", "W którym pudełku jest więcej?", "Lewe pudełko", "Prawe pudełko", "Następna scena"],
};
const sides = [0, 1] as const;
type Side = (typeof sides)[number];
const tile = "min-h-14 min-w-0 rounded-xl border-2 border-teal/40 bg-cream p-2 focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal";

export function ExplorerPerceptionLab({locale, speechLocale, retry, success, onComplete}: {
  locale: Locale;
  speechLocale: string;
  retry: string;
  success: string;
  onComplete: () => void;
}) {
  const [openLabel, compareLabel, left, right, next] = copy[locale];
  const labels = [left, right];
  const [index, setIndex] = useState(0);
  const [opened, setOpened] = useState<Side[]>([]);
  const [guess, setGuess] = useState<Side | null>(null);
  const [complete, setComplete] = useState(false);
  const scene = useRef<HTMLElement>(null);
  const previous = useRef("");
  const round = rounds[index]!;
  const final = index === rounds.length - 1;
  const ready = opened.length === sides.length;
  const prompt = complete ? success : ready ? compareLabel : openLabel;
  const coordinate = `${index}:${opened.length}:${complete}`;

  useEffect(() => {
    const moved = previous.current && previous.current !== coordinate;
    previous.current = coordinate;
    if (!moved) return;
    const selector = complete ? final ? "[role=status]" : "[data-perception-next]"
      : opened.length === 1 ? "[data-perception-open]" : "[data-perception-box]";
    scene.current?.querySelector<HTMLElement>(selector)?.focus();
  }, [coordinate, complete, final, opened.length]);

  function act(side: Side) {
    if (!opened.includes(side)) {
      setOpened([...opened, side]);
      return;
    }
    if (!ready) return;
    setGuess(side);
    if (round.counts[side] > round.counts[1 - side]!) {
      setComplete(true);
      if (final) onComplete();
    }
  }

  return (
    <section ref={scene} aria-label={prompt} data-explorer-perception data-perception-round={index + 1}
      className="relative mt-4 grid min-w-0 grid-cols-1 gap-3 text-center">
      <div aria-hidden="true" className="text-3xl">{ready ? "●● ✓　│　●" : "📦 → 🔍"}</div>
      <div><ReadAloudButton text={prompt} uiLocale={speechLocale}/></div>
      <div className="grid grid-cols-2 gap-2">
        {sides.map(side => {
          const revealed = opened.includes(side);
          const count = round.counts[side];
          return (
            <button key={side} type="button" className={tile} data-perception-box={side}
              data-perception-open={revealed ? undefined : ""}
              aria-label={revealed ? `${labels[side]}, ${count} ${round.item}` : labels[side]}
              disabled={complete || (revealed && !ready)} onClick={() => act(side)}>
              {revealed ? (
                <span aria-hidden="true" className="mx-auto grid w-fit grid-cols-2 gap-0.5 text-xl sm:text-3xl">
                  {Array.from({length: count}, (_, item) => <span key={item} data-perception-item>{round.item}</span>)}
                </span>
              ) : <span aria-hidden="true" className="text-4xl">📦</span>}
              {guess === side && <span aria-hidden="true" className="block text-2xl">{complete ? "✓" : "✕"}</span>}
            </button>
          );
        })}
      </div>
      <div role="status" tabIndex={-1} className="min-h-8 text-2xl">
        <span aria-hidden="true">{complete ? "✓" : guess !== null ? "↻" : ""}</span>
        <span className="sr-only">{complete ? success : guess !== null ? retry : ""}</span>
      </div>
      {complete && !final && (
        <button type="button" data-perception-next aria-label={next} className={tile}
          onClick={() => {setIndex(index + 1); setOpened([]); setGuess(null); setComplete(false);}}>
          <span aria-hidden="true" className="text-3xl">→</span>
        </button>
      )}
    </section>
  );
}
