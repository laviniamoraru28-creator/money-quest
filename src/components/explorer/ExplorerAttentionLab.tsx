"use client";

import {useEffect, useRef, useState} from "react";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import type {Locale} from "@/i18n/config";

const rounds = [
  {source: "📺", distraction: "🚗 🐶 🎈", target: "🍐", options: ["🍎", "🍐", "🍋"]},
  {source: "📱", distraction: "📩 🎁 ⚽", target: "🧦", options: ["🧦", "🧤", "🧢"]},
] as const;
const instructions: Record<Locale, [string, string, string]> = {
  en: ["Pause the screen.", "Find the matching picture.", "Next scene"],
  ro: ["Pune ecranul pe pauză.", "Atinge imaginea la fel.", "Scena următoare"],
  es: ["Pon la pantalla en pausa.", "Toca la imagen que coincide.", "Siguiente escena"],
  fr: ["Mets l’écran en pause.", "Touche l’image identique.", "Scène suivante"],
  de: ["Halte den Bildschirm an.", "Tippe auf das gleiche Bild.", "Nächste Szene"],
  it: ["Metti lo schermo in pausa.", "Tocca l’immagine uguale.", "Scena successiva"],
  pt: ["Coloca o ecrã em pausa.", "Toca na imagem igual.", "Cena seguinte"],
  nl: ["Pauzeer het scherm.", "Tik op hetzelfde plaatje.", "Volgende scène"],
  pl: ["Wstrzymaj obraz na ekranie.", "Dotknij takiego samego obrazka.", "Następna scena"],
};
const tile = "min-h-14 min-w-14 rounded-xl border-2 border-teal/40 bg-cream p-2 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal";

export function ExplorerAttentionLab({locale, speechLocale, retry, success, onComplete}: {
  locale: Locale;
  speechLocale: string;
  retry: string;
  success: string;
  onComplete: () => void;
}) {
  const [pauseLabel, matchLabel, nextLabel] = instructions[locale];
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"busy" | "matching" | "matched">("busy");
  const [mistake, setMistake] = useState(false);
  const scene = useRef<HTMLElement>(null);
  const previousPhase = useRef(phase);
  const round = rounds[index]!;
  const final = index === rounds.length - 1;
  const prompt = phase === "busy" ? pauseLabel : phase === "matching" ? matchLabel : success;

  useEffect(() => {
    if (phase === previousPhase.current) return;
    previousPhase.current = phase;
    const selector = phase === "busy" ? "[data-attention-pause]"
      : phase === "matching" ? "[data-attention-option]"
        : final ? "[role=status]" : "[data-attention-next]";
    scene.current?.querySelector<HTMLElement>(selector)?.focus();
  }, [phase, final]);

  function match(icon: string) {
    if (icon !== round.target) {
      setMistake(true);
      return;
    }
    setMistake(false);
    setPhase("matched");
    if (final) onComplete();
  }

  return (
    <section ref={scene} data-explorer-attention={phase} data-attention-round={index + 1}
      aria-label={prompt} className="relative mt-4 grid min-w-0 grid-cols-1 gap-3 text-center">
      <div><ReadAloudButton text={prompt} uiLocale={speechLocale}/></div>
      <div data-attention-target className="rounded-2xl border-2 border-teal/30 bg-fog p-3 text-4xl">{round.target}</div>
      {phase === "busy" ? (
        <div className="rounded-2xl border-2 border-teal/30 bg-fog p-3">
          <div data-attention-distraction aria-hidden="true" className="mb-2 text-3xl">{round.distraction}</div>
          <button type="button" data-attention-pause aria-label={pauseLabel} className={tile} onClick={() => setPhase("matching")}>
            <span aria-hidden="true">{round.source} ⏸</span>
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap justify-center gap-2">
            {round.options.map(icon => (
              <button key={icon} type="button" data-attention-option={icon}
                disabled={phase==="matched"} className={tile} onClick={() => match(icon)}>{icon}</button>
            ))}
        </div>
      )}
      <div role="status" tabIndex={-1} className="min-h-8 text-2xl">
        <span aria-hidden="true">{mistake ? "✕ ↻" : phase === "matched" ? "✓" : ""}</span>
        <span className="sr-only">{mistake ? retry : phase === "matched" ? success : ""}</span>
      </div>
      {phase === "matched" && !final && (
        <button type="button" data-attention-next aria-label={nextLabel} className={tile} onClick={() => {setIndex(index + 1); setPhase("busy");}}>
          <span aria-hidden="true">→</span>
        </button>
      )}
    </section>
  );
}
