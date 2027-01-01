"use client";

import {useEffect, useRef, useState} from "react";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import type {Locale} from "@/i18n/config";

type Copy = readonly [string, string, string, string, string, string, string, string];
const copy: Record<Locale, Copy> = {
  en: ["What can we make with this box? Try two ideas.", "Make a toy garage", "Make a puppet theatre", "Drive the car inside", "Raise the curtain", "The car fits inside.", "The puppets have a stage.", "Try another idea"],
  ro: ["Ce putem face din cutia asta? Încearcă două idei.", "Fă un garaj de jucărie", "Fă un teatru de păpuși", "Bagă mașinuța în garaj", "Ridică cortina", "Mașinuța încape în garaj.", "Păpușile au o scenă.", "Încearcă altă idee"],
  es: ["¿Qué podemos hacer con esta caja? Prueba dos ideas.", "Haz un garaje de juguete", "Haz un teatro de títeres", "Mete el coche en el garaje", "Levanta el telón", "El coche cabe dentro.", "Los títeres tienen un escenario.", "Prueba otra idea"],
  fr: ["Que peut-on faire avec ce carton ? Essaie deux idées.", "Fabrique un garage miniature", "Fabrique un théâtre de marionnettes", "Fais entrer la voiture", "Lève le rideau", "La voiture rentre dans le garage.", "Les marionnettes ont une scène.", "Essaie une autre idée"],
  de: ["Was können wir aus dem Karton machen? Probiere zwei Ideen aus.", "Baue eine Spielzeuggarage", "Baue ein Puppentheater", "Fahre das Auto hinein", "Hebe den Vorhang", "Das Auto passt hinein.", "Die Puppen haben eine Bühne.", "Probiere eine andere Idee"],
  it: ["Cosa possiamo fare con questa scatola? Prova due idee.", "Costruisci un garage giocattolo", "Costruisci un teatrino dei burattini", "Fai entrare l’auto", "Alza il sipario", "L’auto entra nel garage.", "I burattini hanno un palco.", "Prova un’altra idea"],
  pt: ["O que podemos fazer com esta caixa? Experimenta duas ideias.", "Faz uma garagem de brincar", "Faz um teatro de fantoches", "Põe o carro na garagem", "Abre a cortina", "O carro cabe na garagem.", "Os fantoches têm um palco.", "Experimenta outra ideia"],
  nl: ["Wat kunnen we maken met deze doos? Probeer twee ideeën.", "Maak een speelgoedgarage", "Maak een poppentheater", "Rijd het autootje naar binnen", "Open het gordijn", "Het autootje past in de garage.", "De poppen hebben een podium.", "Probeer een ander idee"],
  pl: ["Co możemy zrobić z tego pudełka? Wypróbuj dwa pomysły.", "Zrób garaż dla samochodzika", "Zrób teatrzyk kukiełkowy", "Wjedź samochodzikiem do garażu", "Podnieś kurtynę", "Samochodzik mieści się w garażu.", "Kukiełki mają scenę.", "Wypróbuj inny pomysł"],
};
type Build = "garage" | "stage";
const builds = ["garage", "stage"] as const;
const tile = "min-h-14 min-w-0 rounded-xl border-2 border-teal/40 bg-cream p-2 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal";

export function ExplorerBoxLab({locale, speechLocale, onComplete}: {
  locale: Locale; speechLocale: string; onComplete: () => void;
}) {
  const [intro, makeGarage, makeStage, park, curtain, fits, show, again] = copy[locale];
  const [build, setBuild] = useState<Build | null>(null);
  const [tried, setTried] = useState<Build[]>([]);
  const scene = useRef<HTMLElement>(null);
  const phase = build === null ? "choose" : tried.length === 2 ? "done" : tried.includes(build) ? "result" : "test";
  const previous = useRef(phase);
  const labels = {garage: makeGarage, stage: makeStage};
  const result = build === "garage" ? fits : show;
  const action = build === "garage" ? park : curtain;
  const prompt = {choose: tried.length ? again : intro, test: action, result: result + " " + again, done: result}[phase];

  useEffect(() => {
    if (previous.current === phase) return;
    previous.current = phase;
    scene.current?.querySelector<HTMLElement>(phase === "done" ? "[role=status]" : "button[data-box-action]")?.focus();
  }, [phase]);

  return (
    <section ref={scene} data-explorer-box={phase} aria-label={prompt}
      className="mt-4 grid min-w-0 gap-3 text-center">
      <div><ReadAloudButton text={prompt} uiLocale={speechLocale}/></div>
      <div role="img" aria-label={prompt} data-box-picture={build ?? "box"}
        className="rounded-xl border border-teal/30 bg-fog p-3 text-4xl">
        <span aria-hidden="true">{build === null ? "📦" : build === "garage"
          ? phase === "test" ? "🚗 → 🅿️" : "🏠🚗 ✓"
          : phase === "test" ? "🎭 🔒" : "🎭 🐻🐰"}</span>
      </div>
      {phase === "choose" && (
        <div className="grid grid-cols-2 gap-2">
          {builds.filter(option => !tried.includes(option)).map(option => (
            <button key={option} type="button" className={tile} data-box-action={option}
              aria-label={labels[option]} onClick={() => setBuild(option)}>
              {option === "garage" ? "🚗" : "🎭"}
            </button>
          ))}
        </div>
      )}
      {phase === "test" && build && (
        <button type="button" className={tile} data-box-action="try" aria-label={action} onClick={() => {
          setTried([...tried, build]);
          if (tried.length === 1) onComplete();
        }}>{build === "garage" ? "🚗 ▶" : "🎭 ▶"}</button>
      )}
      {phase === "result" && (
        <button type="button" className={tile} data-box-action="again" aria-label={again} onClick={() => setBuild(null)}>📦 ↻</button>
      )}
      <p role="status" tabIndex={-1} className="min-h-8 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal">
        <span aria-hidden="true">{tried.length === 2 ? "🚗 🎭 ✓" : phase === "result" ? "✓" : ""}</span>
        <span className="sr-only">{phase === "result" || phase === "done" ? prompt : ""}</span>
      </p>
    </section>
  );
}
