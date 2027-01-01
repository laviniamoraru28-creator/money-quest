"use client";

import {useEffect, useRef, useState} from "react";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import type {Locale} from "@/i18n/config";

const items = ["📒", "✏️", "🍎"] as const;
type Item = (typeof items)[number];
type Mode = "checklist" | "steps";
type SceneCopy = readonly [string, string, string, string, string, string];

const copy: Record<Locale, SceneCopy> = {
  en: ["Choose pictures together or one step at a time.", "Picture checklist", "One step at a time", "Tap the matching things to pack them.", "Try the picture in the clue.", "Your bag is ready."],
  ro: ["Alege toate imaginile sau câte un pas pe rând.", "Listă cu imagini", "Câte un pas pe rând", "Atinge obiectele din imagini ca să le pui în ghiozdan.", "Încearcă obiectul din imaginea-indiciu.", "Ghiozdanul tău este gata."],
  es: ["Elige todas las imágenes o un paso a la vez.", "Lista con imágenes", "Un paso a la vez", "Toca los objetos de las imágenes para guardarlos.", "Prueba con el objeto de la pista.", "Tu mochila está lista."],
  fr: ["Choisis toutes les images ou une étape à la fois.", "Liste en images", "Une étape à la fois", "Touche les objets montrés pour les ranger.", "Essaie l’objet montré par l’indice.", "Ton sac est prêt."],
  de: ["Wähle alle Bilder oder einen Schritt nach dem anderen.", "Bilderliste", "Schritt für Schritt", "Tippe auf die gezeigten Dinge, um sie einzupacken.", "Versuche es mit dem Ding auf dem Hinweisbild.", "Deine Tasche ist fertig gepackt."],
  it: ["Scegli tutte le immagini o un passo alla volta.", "Lista con immagini", "Un passo alla volta", "Tocca gli oggetti mostrati per metterli nello zaino.", "Prova con l’oggetto nell’immagine che ti aiuta.", "Il tuo zaino è pronto."],
  pt: ["Escolhe todas as imagens ou um passo de cada vez.", "Lista com imagens", "Um passo de cada vez", "Toca nos objetos das imagens para os guardar.", "Experimenta o objeto mostrado na pista.", "A tua mochila está pronta."],
  nl: ["Kies alle plaatjes of één stap tegelijk.", "Lijst met plaatjes", "Eén stap tegelijk", "Tik op de afgebeelde spullen om ze in te pakken.", "Probeer het voorwerp op het voorbeeldplaatje.", "Je tas is klaar."],
  pl: ["Wybierz wszystkie obrazki albo jeden krok na raz.", "Lista obrazkowa", "Jeden krok na raz", "Dotknij pokazanych przedmiotów, żeby je spakować.", "Spróbuj spakować przedmiot pokazany na obrazku.", "Twój plecak jest gotowy."],
};

const tile = "min-h-14 min-w-14 rounded-xl border-2 border-teal/40 bg-cream p-2 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal aria-pressed:border-teal aria-pressed:bg-teal/15 disabled:opacity-60";

export function ExplorerSupportLab({locale, speechLocale, onComplete}: {
  locale: Locale;
  speechLocale: string;
  onComplete: () => void;
}) {
  const [select, checklist, steps, pack, retry, success] = copy[locale];
  const [mode, setMode] = useState<Mode>();
  const [packed, setPacked] = useState<Item[]>([]);
  const [mistake, setMistake] = useState(false);
  const scene = useRef<HTMLElement>(null);
  const previous = useRef({mode, count: 0});
  const remaining = items.filter(item => !packed.includes(item));
  const clue = remaining[0];
  const complete = remaining.length === 0;
  const prompt = complete ? success : mistake ? retry : mode ? pack : select;

  useEffect(() => {
    if (previous.current.mode === mode && previous.current.count === packed.length) return;
    previous.current = {mode, count: packed.length};
    scene.current?.querySelector<HTMLElement>(complete ? "[role=status]" : "[data-support-item]:not(:disabled)")?.focus();
  }, [mode, packed.length, complete]);

  function add(item: Item) {
    if (mode === "steps" && item !== clue) {
      setMistake(true);
      return;
    }
    setMistake(false);
    const next = [...packed, item];
    setPacked(next);
    if (next.length === items.length) onComplete();
  }

  return (
    <section ref={scene} data-explorer-support={complete ? "done" : mode ?? "select"} aria-label={prompt}
      className="relative mt-4 grid min-w-0 grid-cols-1 gap-3 text-center">
      <div><ReadAloudButton text={prompt} uiLocale={speechLocale}/></div>
      {!complete && (
        <div className="grid grid-cols-2 gap-2">
          {(["checklist", "steps"] as const).map((choice, index) => (
            <button key={choice} type="button" className={tile} data-support-mode={choice}
              aria-label={index === 0 ? checklist : steps} aria-pressed={mode === choice}
              onClick={() => {setMode(choice); setMistake(false);}}>
              <span aria-hidden="true">{index === 0 ? "▣ ▣ ▣" : "▣ →"}</span>
            </button>
          ))}
        </div>
      )}
      <div data-support-bag className="rounded-xl border border-teal/30 bg-fog p-2 text-3xl">
        🎒 {packed.map(item => <span data-support-packed={item} key={item}>{item}</span>)}
      </div>
      {mode && !complete && (
        <>
          <div className="flex flex-wrap justify-center gap-2 rounded-xl border border-teal/30 bg-fog p-2 text-3xl">
            {(mode === "checklist" ? items : [clue]).map(item => (
              <span key={item} data-support-clue={item}>{item}{item && packed.includes(item) ? "✓" : ""}</span>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {[items[2], items[0], items[1]].map(item => (
              <button key={item} type="button" data-support-item={item} className={tile} disabled={packed.includes(item)}
                onClick={() => add(item)}>{item}</button>
            ))}
          </div>
        </>
      )}
      <p role="status" tabIndex={-1} className="min-h-8 text-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal">
        <span aria-hidden="true">{complete ? "✓" : mistake ? "✕ ↻" : ""}</span>
        <span className="sr-only">{complete ? success : mistake ? retry : ""}</span>
      </p>
    </section>
  );
}
