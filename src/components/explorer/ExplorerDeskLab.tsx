"use client";

import {useEffect, useRef, useState} from "react";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import type {Locale} from "@/i18n/config";

const objects = [
  {id: "pencil", icon: "✏️", place: "🫙"},
  {id: "book", icon: "📕", place: "📚"},
  {id: "toy", icon: "🧸", place: "🧺"},
] as const;
type Item = (typeof objects)[number]["id"];

type SceneCopy = readonly [string, string, string, string, string];
const copy: Record<Locale, SceneCopy> = {
  en: ["Start with any one thing on the desk.", "Tap where that thing belongs.", "Try another place.", "The desk is clear. Start drawing.", "Now there is room to draw."],
  ro: ["Începe cu orice obiect de pe birou.", "Atinge locul unde se potrivește obiectul.", "Încearcă alt loc.", "Biroul este liber. Începe să desenezi.", "Acum ai loc să desenezi."],
  es: ["Empieza con cualquier objeto del escritorio.", "Toca el lugar donde va ese objeto.", "Prueba en otro lugar.", "La mesa está despejada. Empieza a dibujar.", "Ahora hay sitio para dibujar."],
  fr: ["Commence par un objet sur le bureau.", "Touche l’endroit où il se range.", "Essaie un autre endroit.", "Le bureau est dégagé. Commence à dessiner.", "Tu as maintenant de la place pour dessiner."],
  de: ["Beginne mit einem beliebigen Ding auf dem Tisch.", "Tippe auf den Platz, an den es gehört.", "Versuche einen anderen Platz.", "Der Tisch ist frei. Fang an zu zeichnen.", "Jetzt hast du Platz zum Zeichnen."],
  it: ["Inizia con un oggetto qualsiasi sulla scrivania.", "Tocca il posto dove va quell’oggetto.", "Prova un altro posto.", "La scrivania è libera. Inizia a disegnare.", "Ora c’è spazio per disegnare."],
  pt: ["Começa por qualquer objeto na secretária.", "Toca no lugar onde esse objeto deve ficar.", "Experimenta outro lugar.", "A secretária está livre. Começa a desenhar.", "Agora tens espaço para desenhar."],
  nl: ["Begin met één ding op je bureau.", "Tik op de plek waar het hoort.", "Probeer een andere plek.", "Je bureau is leeg. Begin met tekenen.", "Nu heb je ruimte om te tekenen."],
  pl: ["Zacznij od dowolnej rzeczy na biurku.", "Dotknij miejsca, do którego pasuje ta rzecz.", "Spróbuj innego miejsca.", "Biurko jest wolne. Zacznij rysować.", "Teraz masz miejsce do rysowania."],
};

const tile = "min-h-14 min-w-14 rounded-xl border-2 border-teal/40 bg-cream p-2 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal aria-pressed:border-teal aria-pressed:bg-teal/15 disabled:opacity-60";

export function ExplorerDeskLab({locale, speechLocale, onComplete}: {
  locale: Locale;
  speechLocale: string;
  onComplete: () => void;
}) {
  const [pick, place, retry, draw, success] = copy[locale];
  const [selected, setSelected] = useState<Item>();
  const [putAway, setPutAway] = useState<Item[]>([]);
  const [mistake, setMistake] = useState(false);
  const [done, setDone] = useState(false);
  const scene = useRef<HTMLElement>(null);
  const previous = useRef({selected, count: 0, done});
  const clear = putAway.length === objects.length;
  const prompt = done ? success : clear ? draw : mistake ? retry : selected ? place : pick;

  useEffect(() => {
    if (previous.current.selected === selected && previous.current.count === putAway.length && previous.current.done === done) return;
    previous.current = {selected, count: putAway.length, done};
    const target = done ? "[role=status]" : clear ? "[data-desk-draw]"
      : selected ? "[data-desk-place]:not(:disabled)" : "[data-desk-item]:not(:disabled)";
    scene.current?.querySelector<HTMLElement>(target)?.focus();
  }, [selected, putAway.length, clear, done]);

  function put(item: Item) {
    if (item !== selected) {
      setMistake(true);
      return;
    }
    setPutAway([...putAway, selected]);
    setSelected(undefined);
    setMistake(false);
  }

  return (
    <section ref={scene} data-explorer-desk={done ? "drawn" : clear ? "clear" : "tidy"} aria-label={prompt}
      className="relative mt-4 grid min-w-0 grid-cols-1 gap-3 text-center">
      <div><ReadAloudButton text={prompt} uiLocale={speechLocale}/></div>
      <div className="flex min-h-20 flex-wrap items-center justify-center gap-2 rounded-xl border border-teal/30 bg-fog p-2">
        {clear ? done ? <span aria-hidden="true" className="text-4xl" data-desk-picture>🖼️</span>
          : <button type="button" className={tile} data-desk-draw aria-label={draw} onClick={() => {setDone(true); onComplete();}}>🎨</button>
          : objects.filter(item => !putAway.includes(item.id)).map(item => (
            <button key={item.id} type="button" className={tile} data-desk-item={item.id} aria-pressed={item.id === selected}
              onClick={() => {setSelected(item.id); setMistake(false);}}>{item.icon}</button>
          ))}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {objects.map(item => (
          <button key={item.id} type="button" className={tile} data-desk-place={item.id}
            disabled={!selected || putAway.includes(item.id)} onClick={() => put(item.id)}>
            <span>{item.place}</span>
            {putAway.includes(item.id) && <span className="block" data-desk-stored={item.id}>{item.icon} ✓</span>}
          </button>
        ))}
      </div>
      <p role="status" tabIndex={-1} className="min-h-8 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal">
        <span aria-hidden="true">{done ? "✓" : mistake ? "✕ ↻" : ""}</span>
        <span className="sr-only">{done ? success : mistake ? retry : ""}</span>
      </p>
    </section>
  );
}
