"use client";

import {useEffect, useRef, useState} from "react";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import type {Locale} from "@/i18n/config";

const copy: Record<Locale, [string, string, string, string, string]> = {
  en: ["Wave to your friend.", "Look at what your friend can see.", "Step past the tree.", "Wait until your friend looks up.", "Next scene"],
  ro: ["Fă-i cu mâna prietenului tău.", "Privește ce poate vedea prietenul tău.", "Treci de copac.", "Așteaptă până când prietenul tău ridică privirea.", "Scena următoare"],
  es: ["Saluda a tu amigo con la mano.", "Mira lo que puede ver tu amigo.", "Pasa al otro lado del árbol.", "Espera a que tu amigo levante la mirada.", "Siguiente escena"],
  fr: ["Fais signe à ton ami.", "Regarde ce que ton ami peut voir.", "Passe de l’autre côté de l’arbre.", "Attends que ton ami relève la tête.", "Scène suivante"],
  de: ["Winke deinem Freund.", "Schau, was dein Freund sehen kann.", "Geh am Baum vorbei.", "Warte, bis dein Freund aufblickt.", "Nächste Szene"],
  it: ["Saluta il tuo amico con la mano.", "Guarda cosa può vedere il tuo amico.", "Passa dall’altra parte dell’albero.", "Aspetta che il tuo amico alzi lo sguardo.", "Scena successiva"],
  pt: ["Acena ao teu amigo.", "Vê o que o teu amigo consegue ver.", "Passa para o outro lado da árvore.", "Espera até o teu amigo levantar os olhos.", "Cena seguinte"],
  nl: ["Zwaai naar je vriend.", "Kijk wat je vriend kan zien.", "Loop langs de boom.", "Wacht tot je vriend opkijkt.", "Volgende scène"],
  pl: ["Pomachaj do kolegi.", "Sprawdź, co widzi twój kolega.", "Przejdź obok drzewa.", "Poczekaj, aż kolega podniesie wzrok.", "Następna scena"],
};
const steps = ["first-wave", "look", "adjust", "second-wave", "reply"] as const;

export function ExplorerPerspectiveLab({locale, speechLocale, success, onComplete}: {
  locale: Locale;
  speechLocale: string;
  success: string;
  onComplete: () => void;
}) {
  const [wave, look, move, wait, next] = copy[locale];
  const [round, setRound] = useState(0);
  const [step, setStep] = useState(0);
  const scene = useRef<HTMLElement>(null);
  const previous = useRef("0:0");
  const coordinate = `${round}:${step}`;
  const final = round === 1;
  const action = steps[step]!;
  const reply = action === "reply";
  const ready = step >= 3;
  const prompt = [wave, look, final ? wait : move, wave, success][step]!;
  const icon = ["👋", "👀", final ? "⏳" : "👣", "👋", "→"][step]!;
  const actionLabel = reply ? next : prompt;

  useEffect(() => {
    if (previous.current === coordinate) return;
    previous.current = coordinate;
    scene.current?.querySelector<HTMLElement>(reply && final ? "[role=status]" : "[data-perspective-action]")?.focus();
  }, [coordinate, reply, final]);

  function advance() {
    if (reply) {
      setRound(1);
      setStep(0);
      return;
    }
    setStep(step + 1);
    if (step === 3 && final) onComplete();
  }

  return (
    <section ref={scene} data-explorer-perspective={action} data-perspective-round={round + 1}
      aria-label={prompt} className="relative mt-4 grid min-w-0 grid-cols-1 gap-3 text-center">
      <div><ReadAloudButton text={prompt} uiLocale={speechLocale}/></div>
      <div className="rounded-2xl border-2 border-teal/30 bg-fog p-3 text-3xl">
        <div aria-hidden="true" className="flex min-h-14 flex-wrap items-center justify-center gap-2">
          {!final && ready && <span>🌳</span>}
          <span>🧒{step === 1 || reply ? "👋" : ""}</span>
          {!final && !ready && <span data-perspective-obstacle>🌳</span>}
          <span>👧{reply ? "👋" : ""}</span>
          {final && !ready && <span data-perspective-obstacle>📖</span>}
        </div>
        <div role="status" tabIndex={-1} className="min-h-9">
          <span aria-hidden="true" data-perspective-feedback={reply ? "waved-back" : step === 1 ? "no-reply" : "neutral"}>
            {reply ? "👋 ✓" : step === 1 ? "… ❓" : step === 2 ? (final ? "👧 → 📖" : "👧 → 🌳") : ""}
          </span>
          <span className="sr-only">{reply ? success : step === 1 ? look : ""}</span>
        </div>
      </div>
      {(!reply || !final) && (
        <button type="button" data-perspective-action aria-label={actionLabel}
          className="min-h-14 rounded-xl border-2 border-teal/40 bg-cream p-2 text-4xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal"
          onClick={advance}>
          <span aria-hidden="true">{icon}</span>
        </button>
      )}
    </section>
  );
}
