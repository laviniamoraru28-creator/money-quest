"use client";

import {useEffect, useRef, useState} from "react";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import type {Locale} from "@/i18n/config";

type SceneCopy = readonly [string, string, string, string, string, string, string, string];
const copy: Record<Locale, SceneCopy> = {
  en: ["Ask both friends what they want to play.", "Ask the first friend", "Ask the second friend", "Which game goes first?", "Play with the ball", "Play with the blocks", "Give the other friend a turn", "Both friends had a turn."],
  ro: ["Întreabă-i pe amândoi ce vor să joace.", "Întreabă primul prieten", "Întreabă al doilea prieten", "Cu ce joc începeți?", "Joacă-te cu mingea", "Joacă-te cu cuburile", "Acum e rândul celuilalt prieten", "Fiecare prieten a avut un rând."],
  es: ["Pregunta a tus dos amigos a qué quieren jugar.", "Pregunta al primer amigo", "Pregunta al segundo amigo", "¿A qué jugáis primero?", "Jugar con la pelota", "Jugar con los bloques", "Dale un turno al otro amigo", "Los dos amigos han tenido su turno."],
  fr: ["Demande aux deux amis à quoi ils veulent jouer.", "Demande au premier ami", "Demande au deuxième ami", "Par quel jeu commencez-vous ?", "Jouer au ballon", "Jouer avec les cubes", "C’est au tour de l’autre ami", "Les deux amis ont eu leur tour."],
  de: ["Frag beide Freunde, was sie spielen möchten.", "Frag den ersten Freund", "Frag den zweiten Freund", "Welches Spiel kommt zuerst?", "Mit dem Ball spielen", "Mit den Bausteinen spielen", "Lass den anderen Freund an die Reihe", "Beide Freunde waren an der Reihe."],
  it: ["Chiedi a entrambi gli amici a cosa vogliono giocare.", "Chiedi al primo amico", "Chiedi al secondo amico", "Con quale gioco iniziate?", "Gioca con la palla", "Gioca con i mattoncini", "Dai un turno all’altro amico", "Entrambi gli amici hanno avuto il proprio turno."],
  pt: ["Pergunta aos dois amigos o que querem jogar.", "Pergunta ao primeiro amigo", "Pergunta ao segundo amigo", "Que jogo vem primeiro?", "Jogar à bola", "Brincar com os blocos", "Dá a vez ao outro amigo", "Os dois amigos tiveram a sua vez."],
  nl: ["Vraag beide vrienden wat ze willen spelen.", "Vraag het aan de eerste vriend", "Vraag het aan de tweede vriend", "Welk spel doen jullie eerst?", "Speel met de bal", "Speel met de blokken", "Geef de andere vriend een beurt", "Beide vrienden zijn aan de beurt geweest."],
  pl: ["Zapytaj oboje przyjaciół, w co chcą się bawić.", "Zapytaj pierwszą osobę", "Zapytaj drugą osobę", "Od której zabawy zaczniecie?", "Bawcie się piłką", "Bawcie się klockami", "Daj drugiej osobie kolej", "Obie osoby miały swoją kolej."],
};

const activities = ["ball", "blocks"] as const;
type Activity = (typeof activities)[number];
const icons = {ball:"⚽", blocks:"🧱"};
const faces = {ball:"🧒", blocks:"👧"};
const tile = "min-h-14 min-w-0 rounded-xl border-2 border-teal/40 bg-cream p-2 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal disabled:opacity-60";

export function ExplorerTurnsLab({locale, speechLocale, onComplete}: {
  locale: Locale;
  speechLocale: string;
  onComplete: () => void;
}) {
  const [ask, firstFriend, secondFriend, choose, ball, blocks, next, success] = copy[locale];
  const actionLabels = {ball, blocks};
  const [heard, setHeard] = useState<Activity[]>([]);
  const [first, setFirst] = useState<Activity>();
  const [done, setDone] = useState(false);
  const scene = useRef<HTMLElement>(null);
  const previous = useRef({count: 0, first, done});
  const ready = heard.length === activities.length;
  const second = first === "ball" ? "blocks" : "ball";
  const prompt = done ? success : first ? next : ready ? choose : ask;

  useEffect(() => {
    if (previous.current.count === heard.length && previous.current.first === first && previous.current.done === done) return;
    previous.current = {count: heard.length, first, done};
    const target = done ? "[role=status]" : first ? "[data-turn-next]"
      : ready ? "[data-turn-choice]" : "[data-turn-ask]:not(:disabled)";
    scene.current?.querySelector<HTMLElement>(target)?.focus();
  }, [heard.length, first, done, ready]);

  return (
    <section ref={scene} data-explorer-turns={done ? "done" : first ? "first" : ready ? "choose" : "ask"}
      aria-label={prompt} className="relative mt-4 grid min-w-0 grid-cols-1 gap-3 text-center">
      <div><ReadAloudButton text={prompt} uiLocale={speechLocale}/></div>
      {!first ? (
        <div className="grid grid-cols-2 gap-2">
          {activities.map((activity, index) => heard.includes(activity) ? (
            <div key={activity} data-turn-preference={activity} role="img" aria-label={actionLabels[activity]}
              className="rounded-xl border border-teal/30 bg-fog p-2 text-3xl">
              <span aria-hidden="true">{faces[activity]} 💭 {icons[activity]}</span>
            </div>
          ) : (
            <button key={activity} type="button" data-turn-ask={activity} className={tile}
              aria-label={index === 0 ? firstFriend : secondFriend} onClick={() => setHeard([...heard, activity])}>
              <span aria-hidden="true">{faces[activity]} ❔</span>
            </button>
          ))}
        </div>
      ) : (
        <ol className="grid grid-cols-2 gap-2 rounded-xl border border-teal/30 bg-fog p-2 text-3xl">
          <li data-turn-played={first} aria-label={actionLabels[first]}>{icons[first]} ✓</li>
          <li data-turn-played={done ? second : undefined} aria-label={actionLabels[second]}>{icons[second]} {done ? "✓" : "⌛"}</li>
        </ol>
      )}
      {ready && !first && (
        <div className="grid grid-cols-2 gap-2">
          {activities.map(activity => (
            <button key={activity} type="button" className={tile} data-turn-choice={activity}
              aria-label={actionLabels[activity]} onClick={() => setFirst(activity)}>{icons[activity]}</button>
          ))}
        </div>
      )}
      {first && !done && (
        <button type="button" data-turn-next className={tile} aria-label={next} onClick={() => {setDone(true); onComplete();}}>
          <span aria-hidden="true">→ {icons[second]}</span>
        </button>
      )}
      <p role="status" tabIndex={-1} className="min-h-8 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal">
        <span aria-hidden="true">{done ? "🧒 ✓ 👧" : ""}</span>
        <span className="sr-only">{done ? success : ""}</span>
      </p>
    </section>
  );
}
