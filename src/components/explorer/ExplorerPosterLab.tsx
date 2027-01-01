"use client";

import {useEffect, useRef, useState} from "react";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import type {Locale} from "@/i18n/config";

type Copy = readonly [string, string, string, string, string, string, string, string, string];
const copy: Record<Locale, Copy> = {
  en: ["Ask both friends what they want to do.", "Ask the friend with curly hair", "Ask the friend with glasses", "I want to paint.", "I want to hang the poster.", "Who wants to paint?", "Who wants to hang the poster?", "Look at what each friend chose. Try again.", "You shared the jobs. The poster is up!"],
  ro: ["Întreabă-i pe amândoi ce vor să facă.", "Întreabă prietenul cu părul creț", "Întreabă prietenul cu ochelari", "Vreau să pictez.", "Vreau să pun afișul pe perete.", "Cine vrea să picteze?", "Cine vrea să pună afișul pe perete?", "Uită-te ce a ales fiecare. Încearcă din nou.", "Ați împărțit sarcinile. Afișul e pe perete!"],
  es: ["Pregunta a los dos qué quieren hacer.", "Pregunta al amigo de pelo rizado", "Pregunta al amigo con gafas", "Quiero pintar.", "Quiero colgar el cartel.", "¿Quién quiere pintar?", "¿Quién quiere colgar el cartel?", "Mira qué eligió cada uno. Inténtalo de nuevo.", "Repartisteis las tareas. ¡El cartel ya está colgado!"],
  fr: ["Demande à chaque ami ce qu’il veut faire.", "Demande à l’ami aux cheveux bouclés", "Demande à l’ami qui porte des lunettes", "Je veux peindre.", "Je veux accrocher l’affiche.", "Qui veut peindre ?", "Qui veut accrocher l’affiche ?", "Regarde le choix de chaque ami. Réessaie.", "Vous avez partagé les tâches. L’affiche est accrochée !"],
  de: ["Frag beide Freunde, was sie machen möchten.", "Frag den Freund mit den Locken", "Frag den Freund mit der Brille", "Ich möchte malen.", "Ich möchte das Plakat aufhängen.", "Wer möchte malen?", "Wer möchte das Plakat aufhängen?", "Schau, was jeder gewählt hat. Versuch es noch mal.", "Ihr habt die Aufgaben geteilt. Das Plakat hängt!"],
  it: ["Chiedi a entrambi gli amici cosa vogliono fare.", "Chiedi all’amico con i capelli ricci", "Chiedi all’amico con gli occhiali", "Voglio dipingere.", "Voglio appendere il poster.", "Chi vuole dipingere?", "Chi vuole appendere il poster?", "Guarda cosa ha scelto ciascuno. Riprova.", "Avete diviso i compiti. Il poster è appeso!"],
  pt: ["Pergunta aos dois amigos o que querem fazer.", "Pergunta ao amigo de cabelo encaracolado", "Pergunta ao amigo de óculos", "Quero pintar.", "Quero pendurar o cartaz.", "Quem quer pintar?", "Quem quer pendurar o cartaz?", "Vê o que cada amigo escolheu. Tenta outra vez.", "Dividiram as tarefas. O cartaz está pendurado!"],
  nl: ["Vraag beide vrienden wat ze willen doen.", "Vraag het aan de vriend met krullen", "Vraag het aan de vriend met de bril", "Ik wil schilderen.", "Ik wil de poster ophangen.", "Wie wil schilderen?", "Wie wil de poster ophangen?", "Kijk wat ieder koos. Probeer opnieuw.", "Jullie hebben de taken verdeeld. De poster hangt!"],
  pl: ["Zapytaj oboje przyjaciół, co chcą robić.", "Zapytaj przyjaciela z kręconymi włosami", "Zapytaj przyjaciela w okularach", "Chcę malować.", "Chcę powiesić plakat.", "Kto chce malować?", "Kto chce powiesić plakat?", "Sprawdź, co wybrało każde z nich. Spróbuj jeszcze raz.", "Podzieliliście się zadaniami. Plakat już wisi!"],
};
const friends = ["paint", "hang"] as const;
type Friend = (typeof friends)[number];
type Stage = "ask" | Friend | "done";
const faces = {paint: "🧑‍🦱", hang: "🤓"};
const icons = {paint: "🖌️", hang: "📌"};
const tile = "min-h-14 min-w-0 rounded-xl border-2 border-teal/40 bg-cream p-2 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal";

export function ExplorerPosterLab({locale, speechLocale, onComplete}: {
  locale: Locale; speechLocale: string; onComplete: () => void;
}) {
  const [ask, askPainter, askHanger, wantsPaint, wantsHang, paint, hang, retry, done] = copy[locale];
  const [asked, setAsked] = useState<Friend[]>([]);
  const [stage, setStage] = useState<Stage>("ask");
  const [mistake, setMistake] = useState(false);
  const scene = useRef<HTMLElement>(null);
  const hasInteracted = useRef(false);
  const askLabels = {paint: askPainter, hang: askHanger};
  const answers = {paint: wantsPaint, hang: wantsHang};
  const prompt = mistake ? retry : {ask, paint, hang, done}[stage];

  useEffect(() => {
    if (!hasInteracted.current) return;
    scene.current?.querySelector<HTMLElement>(stage === "done" ? "[role=status]" : "button[data-poster-friend]:not(:disabled)")?.focus();
  }, [stage, asked]);

  function choose(friend: Friend) {
    hasInteracted.current = true;
    if (stage === "ask") {
      setAsked([...asked, friend]);
      if (asked.length === 1) setStage("paint");
      return;
    }
    if (stage !== friend) {
      setMistake(true);
      return;
    }
    setMistake(false);
    setStage(stage === "paint" ? "hang" : "done");
    if (stage === "hang") onComplete();
  }

  return (
    <section ref={scene} data-explorer-poster={stage} aria-label={prompt} className="mt-4 grid min-w-0 gap-3 text-center">
      <div><ReadAloudButton text={prompt} uiLocale={speechLocale}/></div>
      <div role="img" aria-label={prompt} data-poster-art={stage === "done" ? "on-wall" : stage === "hang" ? "painted" : "blank"}
        className="rounded-xl border border-teal/30 bg-fog p-3 text-4xl">
        <span aria-hidden="true">{stage === "done" ? "📌 🖼️" : stage === "hang" ? "🖼️" : "📄"}</span>
      </div>
      {stage !== "ask" && stage !== "done" && <span aria-hidden="true" className="text-3xl">{icons[stage]} →</span>}
      {stage !== "done" && (
        <div className="grid grid-cols-2 gap-2">
          {friends.map(friend => (
            <button key={friend} type="button" className={tile} data-poster-friend={friend}
              aria-label={asked.includes(friend) ? answers[friend] : askLabels[friend]}
              disabled={stage === "ask" && asked.includes(friend)} onClick={() => choose(friend)}>
              <span aria-hidden="true">{faces[friend]} {asked.includes(friend) ? icons[friend] : "💬"}</span>
            </button>
          ))}
        </div>
      )}
      <p role="status" tabIndex={-1} className="min-h-8 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal">
        <span aria-hidden="true">{stage === "done" ? "✓" : mistake ? "↻" : ""}</span>
        <span className="sr-only">{stage === "done" || mistake ? prompt : ""}</span>
      </p>
    </section>
  );
}
