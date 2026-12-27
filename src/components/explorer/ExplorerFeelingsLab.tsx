"use client";

import {useEffect, useRef, useState} from "react";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import type {Locale} from "@/i18n/config";

type SceneCopy = readonly [string, string, string, string, string, string, string, string, string, string, string];
const copy: Record<Locale, SceneCopy> = {
  en: ["See what happens to the tower.", "How might this friend feel?", "Sad", "Frustrated", "Surprised", "Skip the feeling", "What could help your friend?", "Take a break", "Ask for help", "Your friend takes a quiet break.", "A friend comes to help rebuild."],
  ro: ["Vezi ce se întâmplă cu turnul.", "Cum s-ar putea simți copilul?", "Trist", "Frustrat", "Surprins", "Sari peste alegerea emoției", "Ce l-ar putea ajuta?", "Ia o pauză", "Cere ajutor", "Copilul ia o pauză în liniște.", "Un prieten vine să ajute la reconstruirea turnului."],
  es: ["Mira qué pasa con la torre.", "¿Cómo podría sentirse?", "Triste", "Frustrado", "Sorprendido", "Omitir la emoción", "¿Qué podría ayudarle?", "Tomar un descanso", "Pedir ayuda", "Tu amigo descansa en un lugar tranquilo.", "Un amigo viene a ayudar a reconstruir."],
  fr: ["Regarde ce qui arrive à la tour.", "Que pourrait ressentir ton ami ?", "Triste", "Frustré", "Surpris", "Passer cette étape", "Qu’est-ce qui pourrait l’aider ?", "Faire une pause", "Demander de l’aide", "Ton ami fait une pause au calme.", "Un ami vient aider à reconstruire."],
  de: ["Schau, was mit dem Turm passiert.", "Wie könnte sich dein Freund fühlen?", "Traurig", "Frustriert", "Überrascht", "Gefühl überspringen", "Was könnte deinem Freund helfen?", "Eine Pause machen", "Um Hilfe bitten", "Dein Freund macht eine ruhige Pause.", "Ein Freund kommt und hilft beim Wiederaufbau."],
  it: ["Guarda cosa succede alla torre.", "Come potrebbe sentirsi il tuo amico?", "Triste", "Frustrato", "Sorpreso", "Salta la scelta dell’emozione", "Che cosa potrebbe aiutarlo?", "Fai una pausa", "Chiedi aiuto", "Il tuo amico si prende una pausa tranquilla.", "Un amico viene ad aiutare a ricostruire."],
  pt: ["Vê o que acontece à torre.", "Como se poderá sentir o teu amigo?", "Triste", "Frustrado", "Surpreendido", "Saltar a escolha da emoção", "O que o poderá ajudar?", "Fazer uma pausa", "Pedir ajuda", "O teu amigo faz uma pausa num sítio calmo.", "Um amigo vem ajudar a reconstruir."],
  nl: ["Kijk wat er met de toren gebeurt.", "Hoe zou je vriend zich kunnen voelen?", "Verdrietig", "Gefrustreerd", "Verbaasd", "Sla het gevoel over", "Wat zou je vriend kunnen helpen?", "Neem een pauze", "Vraag om hulp", "Je vriend neemt even rustig pauze.", "Een vriend komt helpen met opbouwen."],
  pl: ["Zobacz, co stanie się z wieżą.", "Jak może się czuć twój kolega?", "Smutny", "Sfrustrowany", "Zaskoczony", "Pomiń wybór emocji", "Co może mu pomóc?", "Zrób przerwę", "Poproś o pomoc", "Twój kolega robi sobie spokojną przerwę.", "Kolega przychodzi pomóc w odbudowie."],
};
const feelings = ["😢", "😣", "😮"] as const;
const tile = "min-h-14 min-w-14 rounded-xl border-2 border-teal/40 bg-cream p-2 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal";

export function ExplorerFeelingsLab({locale, speechLocale, onComplete}: {
  locale: Locale;
  speechLocale: string;
  onComplete: () => void;
}) {
  const [watch, feel, sad, frustrated, surprised, pass, support, pause, help, pauseResult, helpResult] = copy[locale];
  const [phase, setPhase] = useState<"tower" | "feel" | "support" | "pause" | "help">("tower");
  const [feeling, setFeeling] = useState<string>();
  const scene = useRef<HTMLElement>(null);
  const previous = useRef(phase);
  const prompt = {tower: watch, feel, support, pause: pauseResult, help: helpResult}[phase];
  const done = phase === "pause" || phase === "help";

  useEffect(() => {
    if (phase === previous.current) return;
    previous.current = phase;
    const selector = done ? "[role=status]" : phase === "feel" ? "[data-feeling-choice]" : "[data-feeling-support]";
    scene.current?.querySelector<HTMLElement>(selector)?.focus();
  }, [phase, done]);

  function chooseSupport(next: "pause" | "help") {
    setPhase(next);
    onComplete();
  }

  return (
    <section ref={scene} aria-label={prompt} data-explorer-feelings={phase}
      className="relative mt-4 grid min-w-0 grid-cols-1 gap-3 text-center">
      <div><ReadAloudButton text={prompt} uiLocale={speechLocale}/></div>
      <div aria-hidden="true" className="grid min-h-20 content-center gap-1 rounded-xl border border-teal/30 bg-fog p-2 text-3xl">
        {phase === "tower" ? <><span>🧱</span><span>🧱 🧱 🧒</span></>
          : phase === "pause" ? <span data-feeling-result="pause">🧒 ⏸️ 🪑</span>
          : phase === "help" ? <span data-feeling-result="help">🧒 🤝 👧 🧱</span>
          : <span data-feeling-setback>🧱 ↘️ 🧱 🧒 {feeling}</span>}
      </div>
      {phase === "tower" && (
        <button type="button" className={tile} data-feeling-watch aria-label={watch} onClick={() => setPhase("feel")}>
          <span aria-hidden="true">▶</span>
        </button>
      )}
      {phase === "feel" && (
        <div className="flex flex-wrap justify-center gap-2">
          {feelings.map((icon, index) => (
            <button key={icon} type="button" className={tile} data-feeling-choice={index}
              aria-label={[sad, frustrated, surprised][index]} onClick={() => {setFeeling(icon); setPhase("support");}}>
              <span aria-hidden="true">{icon}</span>
            </button>
          ))}
          <button type="button" className={tile} data-feeling-pass aria-label={pass} onClick={() => setPhase("support")}>
            <span aria-hidden="true">⏭</span>
          </button>
        </div>
      )}
      {phase === "support" && (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className={tile} data-feeling-support="pause" aria-label={pause} onClick={() => chooseSupport("pause")}>
            <span aria-hidden="true">⏸️ 🪑</span>
          </button>
          <button type="button" className={tile} data-feeling-support="help" aria-label={help} onClick={() => chooseSupport("help")}>
            <span aria-hidden="true">🙋 🤝</span>
          </button>
        </div>
      )}
      <p role="status" tabIndex={-1} className="text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal">
        <span aria-hidden="true">{done ? "✓" : ""}</span>
        <span className="sr-only">{done ? prompt : ""}</span>
      </p>
    </section>
  );
}
