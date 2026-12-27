"use client";

import {useEffect, useRef, useState} from "react";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import type {Locale} from "@/i18n/config";

type SceneCopy = readonly [string, string, string, string, string, string, string];
const copy: Record<Locale, SceneCopy> = {
  en: ["Choose a base and test the bridge.", "Narrow base", "Wide base", "Test the bridge", "Show a hint", "The bridge fell. You can change the base and test again.", "The wider base held the bridge."],
  ro: ["Alege o bază și testează podul.", "Bază îngustă", "Bază lată", "Testează podul", "Arată un indiciu", "Podul a căzut. Poți schimba baza și încerca din nou.", "Baza mai lată a susținut podul."],
  es: ["Elige una base y prueba el puente.", "Base estrecha", "Base ancha", "Probar el puente", "Mostrar una pista", "El puente se cayó. Puedes cambiar la base y volver a probar.", "La base más ancha sostuvo el puente."],
  fr: ["Choisis une base et teste le pont.", "Base étroite", "Base large", "Tester le pont", "Voir un indice", "Le pont est tombé. Tu peux changer la base et réessayer.", "La base plus large a soutenu le pont."],
  de: ["Wähle eine Basis und teste die Brücke.", "Schmale Basis", "Breite Basis", "Brücke testen", "Tipp anzeigen", "Die Brücke ist umgefallen. Du kannst die Basis ändern und noch einmal testen.", "Die breitere Basis hat die Brücke gehalten."],
  it: ["Scegli una base e prova il ponte.", "Base stretta", "Base larga", "Prova il ponte", "Mostra un indizio", "Il ponte è caduto. Puoi cambiare la base e riprovare.", "La base più larga ha sostenuto il ponte."],
  pt: ["Escolhe uma base e testa a ponte.", "Base estreita", "Base larga", "Testar a ponte", "Mostrar uma pista", "A ponte caiu. Podes mudar a base e tentar novamente.", "A base mais larga sustentou a ponte."],
  nl: ["Kies een voet en test de brug.", "Smalle voet", "Brede voet", "Test de brug", "Toon een hint", "De brug viel om. Je kunt de voet veranderen en opnieuw testen.", "De bredere voet hield de brug overeind."],
  pl: ["Wybierz podstawę i sprawdź most.", "Wąska podstawa", "Szeroka podstawa", "Sprawdź most", "Pokaż wskazówkę", "Most się zawalił. Możesz zmienić podstawę i spróbować ponownie.", "Szersza podstawa utrzymała most."],
};

type Base = "narrow" | "wide";
const tile = "min-h-14 min-w-14 rounded-xl border-2 border-teal/40 bg-cream p-2 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal aria-pressed:border-teal aria-pressed:bg-teal/15";

export function ExplorerBridgeLab({locale, speechLocale, onComplete}: {
  locale: Locale;
  speechLocale: string;
  onComplete: () => void;
}) {
  const [instruction, narrow, wide, test, help, fallen, steady] = copy[locale];
  const [base, setBase] = useState<Base>("narrow");
  const [outcome, setOutcome] = useState<"ready" | "fallen" | "steady">("ready");
  const [hint, setHint] = useState(false);
  const scene = useRef<HTMLElement>(null);
  const previous = useRef(outcome);
  const prompt = {ready: instruction, fallen, steady}[outcome];

  useEffect(() => {
    if (previous.current === outcome) return;
    previous.current = outcome;
    const selector = outcome === "ready" ? "[data-bridge-test]"
      : outcome === "fallen" ? '[data-bridge-choice="narrow"]' : "[role=status]";
    scene.current?.querySelector<HTMLElement>(selector)?.focus();
  }, [outcome]);

  function testBridge() {
    if (base === "narrow") {
      setOutcome("fallen");
      return;
    }
    setOutcome("steady");
    onComplete();
  }

  return (
    <section ref={scene} data-explorer-bridge={outcome} aria-label={prompt}
      className="relative mt-4 grid min-w-0 grid-cols-1 gap-3 text-center">
      <div><ReadAloudButton text={prompt} uiLocale={speechLocale}/></div>
      <div aria-hidden="true" data-bridge-base={base} className="grid min-h-28 justify-items-center rounded-xl border border-teal/30 bg-fog p-2 text-3xl">
        {outcome === "fallen" ? (
          <span data-bridge-fallen>🧱 ↘️ 🧱</span>
        ) : (
          <>
            <span>{outcome === "steady" ? "🚗 ✓" : "🚗"}</span>
            <span className="h-2 w-28 rounded-sm bg-teal"></span>
            <span className="flex w-24 justify-between">
              <span className={`h-5 rounded-sm bg-coral ${base === "wide" ? "w-9" : "w-2"}`}></span>
              <span className={`h-5 rounded-sm bg-coral ${base === "wide" ? "w-9" : "w-2"}`}></span>
            </span>
          </>
        )}
      </div>
      {outcome !== "steady" && (
        <>
          <div className="grid grid-cols-2 gap-2">
            {(["narrow", "wide"] as const).map((choice) => (
              <button key={choice} type="button" className={tile} aria-pressed={base === choice}
                aria-label={choice === "wide" ? wide : narrow} data-bridge-choice={choice}
                onClick={() => {setBase(choice); setOutcome("ready");}}>
                <span aria-hidden="true">{choice === "wide" ? "▬ ▬" : "▮ ▮"}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" data-bridge-test className={tile} aria-label={test} onClick={testBridge}>
              <span aria-hidden="true">🚗 ▶</span>
            </button>
            <button type="button" className={tile} data-bridge-help aria-label={help} aria-pressed={hint} onClick={() => setHint(!hint)}>
              <span aria-hidden="true">🤝</span>
            </button>
          </div>
          {hint && <div data-bridge-hint className="text-3xl"><span aria-hidden="true">▬ ▬ → 🚗 ✓</span><span className="sr-only">{wide}</span></div>}
        </>
      )}
      <p role="status" tabIndex={-1} className="min-h-8 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal">
        <span aria-hidden="true">{outcome === "fallen" ? "↻" : outcome === "steady" ? "✓" : ""}</span>
        <span className="sr-only">{outcome === "ready" ? "" : prompt}</span>
      </p>
    </section>
  );
}
