"use client";

import {useEffect, useRef, useState} from "react";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import type {Locale} from "@/i18n/config";

const rounds = [
  {scene: "🪴", steps: ["🫘", "💧", "🌱"]},
  {scene: "📮", steps: ["📝", "✉️", "📮"]},
] as const;
const copy: Record<Locale, [string, string, string, string, string, string]> = {
  en: ["Look at the steps in order.", "Hide the example", "Put the pictures in order.", "Check your order", "Look again", "Next scene"],
  ro: ["Privește pașii în ordine.", "Ascunde exemplul", "Pune imaginile în ordine.", "Verifică ordinea", "Privește din nou", "Scena următoare"],
  es: ["Mira los pasos en orden.", "Ocultar el ejemplo", "Pon las imágenes en orden.", "Comprobar el orden", "Volver a mirar", "Siguiente escena"],
  fr: ["Regarde les étapes dans l’ordre.", "Cacher l’exemple", "Mets les images dans l’ordre.", "Vérifier l’ordre", "Regarder à nouveau", "Scène suivante"],
  de: ["Schau dir die Schritte der Reihe nach an.", "Beispiel ausblenden", "Bringe die Bilder in die richtige Reihenfolge.", "Reihenfolge prüfen", "Noch einmal schauen", "Nächste Szene"],
  it: ["Guarda i passaggi in ordine.", "Nascondi l’esempio", "Metti le immagini in ordine.", "Controlla l’ordine", "Guarda di nuovo", "Scena successiva"],
  pt: ["Observa os passos pela ordem certa.", "Esconder o exemplo", "Põe as imagens por ordem.", "Verificar a ordem", "Ver de novo", "Cena seguinte"],
  nl: ["Bekijk de stappen op volgorde.", "Verberg het voorbeeld", "Zet de plaatjes op volgorde.", "Controleer de volgorde", "Kijk opnieuw", "Volgende scène"],
  pl: ["Spójrz na kroki po kolei.", "Ukryj przykład", "Ułóż obrazki w kolejności.", "Sprawdź kolejność", "Spójrz jeszcze raz", "Następna scena"],
};
const tile = "min-h-14 min-w-14 rounded-xl border-2 border-teal/40 bg-cream px-2 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal disabled:opacity-60";

export function ExplorerSequenceLab({locale, speechLocale, retry, success, onComplete}: {
  locale: Locale;
  speechLocale: string;
  retry: string;
  success: string;
  onComplete: () => void;
}) {
  const [look, hide, arrange, check, review, next] = copy[locale];
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"model" | "arrange" | "retry" | "matched">("model");
  const [picked, setPicked] = useState<string[]>([]);
  const scene = useRef<HTMLElement>(null);
  const previous = useRef({phase, count: 0});
  const round = rounds[index]!;
  const final = index === rounds.length - 1;
  const full = picked.length === round.steps.length;
  const prompt = {model: look, arrange, retry, matched: success}[phase];

  useEffect(() => {
    if (previous.current.phase === phase && previous.current.count === picked.length) return;
    previous.current = {phase, count: picked.length};
    const selector = {
      model: "[data-sequence-hide]",
      arrange: full ? "[data-sequence-check]" : "[data-sequence-option]:not(:disabled)",
      retry: "[data-sequence-review]",
      matched: final ? "[role=status]" : "[data-sequence-next]",
    }[phase];
    scene.current?.querySelector<HTMLElement>(selector)?.focus();
  }, [phase, picked.length, full, final]);

  function verify() {
    if (!round.steps.every((picture, step) => picture === picked[step])) {
      setPhase("retry");
      return;
    }
    setPhase("matched");
    if (final) onComplete();
  }

  function showModel() {
    setPicked([]);
    setPhase("model");
  }

  return (
    <section ref={scene} data-explorer-sequence={phase} data-sequence-round={index + 1}
      aria-label={prompt} className="relative mt-4 grid min-w-0 grid-cols-1 gap-3 text-center">
      <div className="text-4xl">{round.scene}</div>
      <div><ReadAloudButton text={prompt} uiLocale={speechLocale}/></div>
      {phase === "model" ? (
        <>
          <ol data-sequence-model className="grid grid-cols-3 gap-1 rounded-xl border border-teal/30 bg-fog p-2 text-3xl">
            {round.steps.map(picture => <li key={picture}>{picture}</li>)}
          </ol>
          <button type="button" className={tile} data-sequence-hide aria-label={hide} onClick={() => setPhase("arrange")}>
            <span aria-hidden="true">🙈</span>
          </button>
        </>
      ) : (
        <>
          <ol data-sequence-picked className="grid grid-cols-3 gap-1 rounded-xl border border-teal/30 bg-fog p-2 text-3xl">
            {round.steps.map((picture, step) => <li key={picture} data-sequence-picked-item>{picked[step] ?? "▫"}</li>)}
          </ol>
          {phase === "retry" && (
            <ol data-sequence-correction aria-label={look} className="grid grid-cols-3 gap-1 rounded-xl border border-teal/30 bg-fog p-2 text-3xl">
              {round.steps.map(picture => <li key={picture}>{picture}</li>)}
            </ol>
          )}
          {phase === "arrange" && (
            <div className="flex flex-wrap justify-center gap-2">
              {[round.steps[2], round.steps[0], round.steps[1]].map(picture => (
                <button key={picture} type="button" data-sequence-option={picture} className={tile}
                  disabled={picked.includes(picture)} onClick={() => setPicked([...picked, picture])}>{picture}</button>
              ))}
            </div>
          )}
          {phase === "arrange" && full && (
            <button type="button" className={tile} data-sequence-check aria-label={check} onClick={verify}>
              <span aria-hidden="true">🔍</span>
            </button>
          )}
          {(phase === "arrange" || phase === "retry") && (
            <button type="button" className={tile} data-sequence-review aria-label={review} onClick={showModel}>
              <span aria-hidden="true">👀</span>
            </button>
          )}
        </>
      )}
      <div role="status" tabIndex={-1} className="min-h-8 text-3xl">
        <span aria-hidden="true">{phase === "retry" ? "✕ ↻" : phase === "matched" ? "✓" : ""}</span>
        <span className="sr-only">{phase === "retry" ? retry : phase === "matched" ? success : ""}</span>
      </div>
      {phase === "matched" && !final && (
        <button type="button" data-sequence-next className={tile} aria-label={next}
          onClick={() => {setIndex(index + 1); showModel();}}>
          <span aria-hidden="true">→</span>
        </button>
      )}
    </section>
  );
}
