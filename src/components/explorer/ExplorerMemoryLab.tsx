"use client";

import {useEffect, useRef, useState} from "react";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import type {Locale} from "@/i18n/config";

const objects = [
  {id: "apple", icon: "🍎", group: "fruit"},
  {id: "socks", icon: "🧦", group: "clothes"},
  {id: "pear", icon: "🍐", group: "fruit"},
  {id: "hat", icon: "🧢", group: "clothes"},
] as const;
const groups = [{id: "fruit", icon: "🍇"}, {id: "clothes", icon: "👕"}] as const;
const recallChoices = [objects[3], {id: "shoe", icon: "👟"}, objects[0], objects[1], {id: "banana", icon: "🍌"}, objects[2]];
const instructions: Record<Locale, [string, string, string, string]> = {
  en: ["Tap an object, then its basket.", "Hide the objects", "Tap the four objects you put in the baskets.", "Look again"],
  ro: ["Atinge un obiect, apoi coșul potrivit.", "Ascunde obiectele", "Atinge cele patru obiecte pe care le-ai pus în coșuri.", "Privește din nou"],
  es: ["Toca un objeto y luego su cesta.", "Ocultar los objetos", "Toca los cuatro objetos que pusiste en las cestas.", "Volver a mirar"],
  fr: ["Touche un objet, puis son panier.", "Cacher les objets", "Touche les quatre objets que tu as mis dans les paniers.", "Regarder à nouveau"],
  de: ["Tippe auf einen Gegenstand und dann auf seinen Korb.", "Gegenstände verstecken", "Tippe auf die vier Gegenstände, die du in die Körbe gelegt hast.", "Noch einmal schauen"],
  it: ["Tocca un oggetto, poi il suo cestino.", "Nascondi gli oggetti", "Tocca i quattro oggetti che hai messo nei cestini.", "Guarda di nuovo"],
  pt: ["Toca num objeto e depois no cesto certo.", "Esconder os objetos", "Toca nos quatro objetos que puseste nos cestos.", "Ver de novo"],
  nl: ["Tik op een voorwerp en daarna op de juiste mand.", "Verberg de voorwerpen", "Tik op de vier voorwerpen die je in de manden hebt gelegd.", "Kijk opnieuw"],
  pl: ["Dotknij przedmiotu, a potem właściwego koszyka.", "Ukryj przedmioty", "Dotknij czterech przedmiotów, które były w koszykach.", "Spójrz jeszcze raz"],
};

const tile = "min-h-14 min-w-14 rounded-xl border-2 border-teal/40 bg-cream p-2 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal aria-pressed:border-teal aria-pressed:bg-teal/15 disabled:opacity-60";

export function ExplorerMemoryLab({locale, speechLocale, onComplete, retry, success}: {
  locale: Locale;
  speechLocale: string;
  onComplete: () => void;
  retry: string;
  success: string;
}) {
  const [sortPrompt, hide, recallPrompt, review] = instructions[locale];
  const [phase, setPhase] = useState<"sort" | "recall" | "done">("sort");
  const [picked, setPicked] = useState<(typeof objects)[number] | null>(null);
  const [sorted, setSorted] = useState<string[]>([]);
  const [recalled, setRecalled] = useState<string[]>([]);
  const [mistake, setMistake] = useState(false);
  const scene = useRef<HTMLElement>(null);
  const previous = useRef({phase, sorted: sorted.length, recalled: recalled.length});

  useEffect(() => {
    const moved = previous.current.phase !== phase || previous.current.sorted !== sorted.length || previous.current.recalled !== recalled.length;
    previous.current = {phase, sorted: sorted.length, recalled: recalled.length};
    if (!moved) return;
    const target = phase === "done"
      ? "[role=status]"
      : phase === "recall"
        ? "[data-memory-recall]:not(:disabled)"
        : "[data-memory-cover], [data-memory-item]:not(:disabled)";
    scene.current?.querySelector<HTMLElement>(target)?.focus();
  }, [phase, sorted.length, recalled.length]);

  function place(group: (typeof groups)[number]["id"]) {
    if (!picked) return;
    if (picked.group !== group) {
      setMistake(true);
      return;
    }
    setSorted([...sorted, picked.id]);
    setPicked(null);
    setMistake(false);
  }

  function recall(id: string) {
    if (!sorted.includes(id)) {
      setMistake(true);
      return;
    }
    const next = [...recalled, id];
    setRecalled(next);
    setMistake(false);
    if (next.length === objects.length) {
      setPhase("done");
      onComplete();
    }
  }

  return (
    <section ref={scene} data-explorer-memory={phase} aria-label={phase === "sort" ? sortPrompt : recallPrompt} className="relative mt-4 grid min-w-0 grid-cols-1 gap-4 break-words">
      <div><ReadAloudButton text={phase === "done" ? success : phase === "sort" ? sortPrompt : recallPrompt} uiLocale={speechLocale}/></div>
      {phase === "sort" ? (
        <>
          <div aria-hidden="true" className="text-center text-2xl">🍒 → 🍇　🧤 → 👕</div>
          <div className="flex flex-wrap gap-2">
            {objects.map(object => (
              <button key={object.id} type="button" className={tile} data-memory-item={object.id}
                aria-pressed={picked?.id === object.id} disabled={sorted.includes(object.id)}
                onClick={() => {setPicked(object); setMistake(false);}}>
                {object.icon}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {groups.map(group => (
              <button key={group.id} type="button" className={tile} data-memory-group={group.id} disabled={!picked} onClick={() => place(group.id)}>
                <span className="block">{group.icon}</span>
                <span className="block">{objects.filter(object => object.group === group.id && sorted.includes(object.id)).map(object => object.icon).join(" ")}</span>
              </button>
            ))}
          </div>
          {sorted.length === objects.length && (
            <button type="button" className={tile} data-memory-cover aria-label={hide} onClick={() => {setRecalled([]); setPhase("recall");}}>🙈</button>
          )}
        </>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {recallChoices.map(object => (
              <button key={object.id} type="button" className={tile} data-memory-recall={object.id}
                disabled={phase === "done" || recalled.includes(object.id)} aria-pressed={recalled.includes(object.id)}
                onClick={() => recall(object.id)}>
                {object.icon}{recalled.includes(object.id) && <span aria-hidden="true">✓</span>}
              </button>
            ))}
          </div>
          {phase !== "done" && (
            <button type="button" className={tile} data-memory-review aria-label={review} onClick={() => {setMistake(false); setPhase("sort");}}>👀</button>
          )}
        </>
      )}
      <div role="status" tabIndex={-1} className="min-h-8 text-2xl">
        <span aria-hidden="true">{phase === "done" ? "✓" : mistake ? "✕ ↻" : phase === "recall" ? "●".repeat(recalled.length) : ""}</span>
        <span className="sr-only">{phase === "done" ? success : mistake ? retry : ""}</span>
      </div>
    </section>
  );
}
