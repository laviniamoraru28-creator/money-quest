"use client";

import {useEffect, useRef, useState} from "react";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import type {Locale} from "@/i18n/config";

type Copy = readonly [string, string, string, string, string, string, string, string, string, string];
const copy: Record<Locale, Copy> = {
  en: ["The room is busy. Choose what might help.", "Go somewhere quiet", "Take a movement break", "Ask for help", "Skip this activity", "You found a quiet place.", "You made space to move.", "Someone came to help.", "Try a different break", "Finish the activity"],
  ro: ["În cameră e agitație. Alege ce te-ar putea ajuta.", "Mergi într-un loc liniștit", "Ia o pauză de mișcare", "Cere ajutor", "Sari peste activitate", "Ai găsit un loc liniștit.", "Ai găsit loc să te miști.", "Cineva a venit să te ajute.", "Încearcă altă pauză", "Încheie activitatea"],
  es: ["Hay mucho movimiento en la sala. Elige qué podría ayudar.", "Ve a un lugar tranquilo", "Haz una pausa para moverte", "Pide ayuda", "Omite esta actividad", "Has encontrado un lugar tranquilo.", "Has encontrado espacio para moverte.", "Alguien ha venido a ayudarte.", "Prueba otra pausa", "Termina la actividad"],
  fr: ["Il y a de l’agitation dans la pièce. Choisis ce qui pourrait t’aider.", "Va dans un endroit calme", "Fais une pause pour bouger", "Demande de l’aide", "Passe cette activité", "Tu as trouvé un endroit calme.", "Tu as trouvé de la place pour bouger.", "Quelqu’un est venu t’aider.", "Essaie une autre pause", "Termine l’activité"],
  de: ["Im Raum ist viel los. Wähle, was dir helfen könnte.", "Geh an einen ruhigen Ort", "Mach eine Bewegungspause", "Bitte um Hilfe", "Überspringe diese Aktivität", "Du hast einen ruhigen Ort gefunden.", "Du hast Platz zum Bewegen gefunden.", "Jemand ist gekommen, um dir zu helfen.", "Probiere eine andere Pause", "Beende die Aktivität"],
  it: ["Nella stanza c’è confusione. Scegli cosa potrebbe aiutarti.", "Vai in un posto tranquillo", "Fai una pausa per muoverti", "Chiedi aiuto", "Salta questa attività", "Hai trovato un posto tranquillo.", "Hai trovato spazio per muoverti.", "Qualcuno è venuto ad aiutarti.", "Prova un’altra pausa", "Concludi l’attività"],
  pt: ["Há muita agitação na sala. Escolhe o que te pode ajudar.", "Vai para um sítio sossegado", "Faz uma pausa para te mexeres", "Pede ajuda", "Salta esta atividade", "Encontraste um sítio sossegado.", "Encontraste espaço para te mexeres.", "Alguém veio ajudar-te.", "Experimenta outra pausa", "Termina a atividade"],
  nl: ["Het is druk in de kamer. Kies wat je kan helpen.", "Ga naar een rustige plek", "Neem een beweegpauze", "Vraag om hulp", "Sla deze activiteit over", "Je hebt een rustige plek gevonden.", "Je hebt ruimte om te bewegen gevonden.", "Iemand kwam je helpen.", "Probeer een andere pauze", "Rond de activiteit af"],
  pl: ["W pokoju jest gwarno. Wybierz, co może ci pomóc.", "Idź w spokojne miejsce", "Zrób przerwę na ruch", "Poproś o pomoc", "Pomiń to ćwiczenie", "Masz spokojne miejsce.", "Masz miejsce na ruch.", "Ktoś przyszedł ci pomóc.", "Spróbuj innej przerwy", "Zakończ ćwiczenie"],
};
const choices = ["quiet", "movement", "help", "pass"] as const;
type Choice = (typeof choices)[number];
const icons = {quiet:"🪑", movement:"👣", help:"🤝", pass:"⏭"};
const outcomes = {quiet:"🧒 🪑 🌿", movement:"🧒 👣 ↔️", help:"🧒 🤝 🧑", pass:"⏭"};
const tile = "min-h-14 min-w-0 rounded-xl border-2 border-teal/40 bg-cream p-2 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal";

export function ExplorerBreakLab({locale, speechLocale, onComplete}: {locale: Locale; speechLocale: string; onComplete: () => void}) {
  const [busy, quiet, movement, help, pass, quietResult, movementResult, helpResult, again, finish] = copy[locale];
  const [choice, setChoice] = useState<Choice>();
  const [done, setDone] = useState(false);
  const scene = useRef<HTMLElement>(null);
  const previous = useRef({choice, done});
  const labels = {quiet, movement, help, pass};
  const result = choice ? {quiet: quietResult, movement: movementResult, help: helpResult, pass}[choice] : "";
  useEffect(() => {
    if (previous.current.choice === choice && previous.current.done === done) return;
    previous.current = {choice, done};
    const target = done ? "[role=status]" : choice
      ? choice === "pass" ? "[data-break-again]" : "[data-break-finish]" : "[data-break-choice]";
    scene.current?.querySelector<HTMLElement>(target)?.focus();
  }, [choice, done]);

  return (
    <section ref={scene} data-explorer-break={done ? "done" : choice ?? "room"} aria-label={result || busy}
      className="relative mt-4 grid min-w-0 grid-cols-1 gap-3 text-center">
      <div><ReadAloudButton text={result || busy} uiLocale={speechLocale}/></div>
      <div data-break-picture aria-hidden="true" className="rounded-xl border border-teal/30 bg-fog p-3 text-4xl">
        {choice ? outcomes[choice] : "🧒 🎈 🥁 👥"}
      </div>
      {!choice && (
        <div className="grid grid-cols-2 gap-2">
          {choices.map(id => <button key={id} type="button" className={tile} aria-label={labels[id]}
            data-break-choice={id} onClick={() => setChoice(id)}>{icons[id]}</button>)}
        </div>
      )}
      {choice && !done && (
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" className={tile} data-break-again aria-label={again} onClick={() => setChoice(undefined)}>↻</button>
          {choice !== "pass" && <button type="button" className={tile} data-break-finish aria-label={finish}
            onClick={() => {setDone(true); onComplete();}}>✓</button>}
        </div>
      )}
      <p role="status" tabIndex={-1} className="min-h-8 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal">
        <span aria-hidden="true">{done ? "✓" : ""}</span>
        <span className="sr-only">{result}</span>
      </p>
    </section>
  );
}
