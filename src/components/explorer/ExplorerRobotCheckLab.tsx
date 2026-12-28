"use client";

import {useEffect, useRef, useState} from "react";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import type {Locale} from "@/i18n/config";

type Copy = readonly [string, string, string, string, string, string, string, string];
const copy: Record<Locale, Copy> = {
  en: ["The robot picked a circle. Try it.", "Try the circle", "It doesn’t fit. Check the puzzle guide.", "Open the picture guide", "The guide shows a triangle. Try a piece.", "Try the triangle", "That piece still doesn’t fit. Look at the guide again.", "The triangle fits! You checked the robot’s answer."],
  ro: ["Robotul a ales un cerc. Încearcă-l.", "Încearcă cercul", "Nu se potrivește. Verifică ghidul jocului.", "Deschide ghidul cu imagini", "Ghidul arată un triunghi. Încearcă o piesă.", "Încearcă triunghiul", "Piesa tot nu se potrivește. Uită-te din nou la ghid.", "Triunghiul se potrivește! Ai verificat răspunsul robotului."],
  es: ["El robot eligió un círculo. Pruébalo.", "Prueba el círculo", "No encaja. Consulta la guía del puzle.", "Abre la guía con dibujos", "La guía muestra un triángulo. Prueba una pieza.", "Prueba el triángulo", "Esa pieza sigue sin encajar. Mira la guía otra vez.", "¡El triángulo encaja! Has comprobado la respuesta del robot."],
  fr: ["Le robot a choisi un cercle. Essaie-le.", "Essaie le cercle", "Il ne rentre pas. Regarde le guide du puzzle.", "Ouvre le guide illustré", "Le guide montre un triangle. Essaie une pièce.", "Essaie le triangle", "Cette pièce ne rentre toujours pas. Regarde à nouveau le guide.", "Le triangle rentre ! Tu as vérifié la réponse du robot."],
  de: ["Der Roboter hat einen Kreis gewählt. Probiere ihn aus.", "Probiere den Kreis aus", "Er passt nicht. Schau in die Spielanleitung.", "Öffne die Bildanleitung", "Die Anleitung zeigt ein Dreieck. Probiere ein Teil aus.", "Probiere das Dreieck aus", "Das Teil passt immer noch nicht. Schau noch mal in die Anleitung.", "Das Dreieck passt! Du hast die Antwort des Roboters geprüft."],
  it: ["Il robot ha scelto un cerchio. Provalo.", "Prova il cerchio", "Non entra. Controlla la guida del gioco.", "Apri la guida illustrata", "La guida mostra un triangolo. Prova un pezzo.", "Prova il triangolo", "Questo pezzo non entra. Riguarda la guida.", "Il triangolo entra! Hai controllato la risposta del robot."],
  pt: ["O robô escolheu um círculo. Experimenta.", "Experimenta o círculo", "Não encaixa. Vê o guia do jogo.", "Abre o guia com imagens", "O guia mostra um triângulo. Experimenta uma peça.", "Experimenta o triângulo", "A peça continua a não encaixar. Vê o guia outra vez.", "O triângulo encaixa! Verificaste a resposta do robô."],
  nl: ["De robot koos een cirkel. Probeer die.", "Probeer de cirkel", "Hij past niet. Kijk in de puzzelgids.", "Open de gids met plaatjes", "De gids toont een driehoek. Probeer een stukje.", "Probeer de driehoek", "Dat stukje past nog steeds niet. Kijk nog eens in de gids.", "De driehoek past! Je hebt het antwoord van de robot gecontroleerd."],
  pl: ["Robot wybrał koło. Wypróbuj je.", "Wypróbuj koło", "Nie pasuje. Sprawdź instrukcję układanki.", "Otwórz instrukcję obrazkową", "Instrukcja pokazuje trójkąt. Wypróbuj element.", "Wypróbuj trójkąt", "Ten element wciąż nie pasuje. Zajrzyj jeszcze raz do instrukcji.", "Trójkąt pasuje! Odpowiedź robota została sprawdzona."],
};

type Stage = "guess" | "mismatch" | "guide" | "done";
const tile = "min-h-14 min-w-0 rounded-xl border-2 border-teal/40 bg-cream p-2 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal";

export function ExplorerRobotCheckLab({locale, speechLocale, onComplete}: {
  locale: Locale; speechLocale: string; onComplete: () => void;
}) {
  const [guess, circle, mismatch, book, guide, triangle, retry, done] = copy[locale];
  const [stage, setStage] = useState<Stage>("guess");
  const [mistake, setMistake] = useState(false);
  const scene = useRef<HTMLElement>(null);
  const previous = useRef(stage);
  const prompt = {guess, mismatch, guide: mistake ? retry : guide, done}[stage];

  useEffect(() => {
    if (previous.current === stage) return;
    previous.current = stage;
    scene.current?.querySelector<HTMLElement>(stage === "done" ? "[role=status]" : "[data-robot-action]")?.focus();
  }, [stage]);

  return (
    <section ref={scene} data-explorer-robot-check={stage} aria-label={prompt} className="mt-4 grid min-w-0 gap-3 text-center">
      <div><ReadAloudButton text={prompt} uiLocale={speechLocale}/></div>
      {stage !== "done" && (
        <div role="img" aria-label={guess} className="text-3xl"><span aria-hidden="true">🤖 💬 ●</span></div>
      )}
      <div role="img" aria-label={prompt} data-robot-board={stage === "done" ? "fitted" : "empty"}
        className="rounded-xl border-2 border-teal/40 bg-fog p-3 text-4xl">
        <span aria-hidden="true">{stage === "done" ? "▲ ✓" : stage === "mismatch" ? "● ↛ △" : "△"}</span>
      </div>
      {stage === "guess" && <button type="button" className={tile} data-robot-action="try" aria-label={circle} onClick={() => setStage("mismatch")}>● →</button>}
      {stage === "mismatch" && <button type="button" className={tile} data-robot-action="guide" aria-label={book} onClick={() => setStage("guide")}>📖</button>}
      {stage === "guide" && (
        <>
          <div role="img" aria-label={guide} data-robot-guide className="rounded-xl border border-teal/30 bg-cream p-2 text-3xl">
            <span aria-hidden="true">📖 ▲ → △</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className={tile} data-robot-action="circle" aria-label={circle} onClick={() => setMistake(true)}>●</button>
            <button type="button" className={tile} data-robot-action="triangle" aria-label={triangle}
              onClick={() => {setMistake(false); setStage("done"); onComplete();}}>▲</button>
          </div>
        </>
      )}
      <p role="status" tabIndex={-1} className="min-h-8 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal">
        <span aria-hidden="true">{stage === "done" ? "✓" : mistake ? "↻" : ""}</span>
        <span className="sr-only">{stage === "done" || stage === "mismatch" || mistake ? prompt : ""}</span>
      </p>
    </section>
  );
}
