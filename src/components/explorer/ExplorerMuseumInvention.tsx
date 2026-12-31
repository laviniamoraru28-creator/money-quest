"use client";

import {useEffect, useRef, useState} from "react";
import {REGIONAL_LOCALES, type Locale} from "@/i18n/config";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";

const copy = {
  en: ["The shopper needs to carry three apples. Try one carrier first.", "Only one apple fits in the little bag. Two stay behind.", "All three apples fit in the basket. One test showed what helps.", "Try the little bag", "Try the basket"],
  ro: ["Cumpărătorul are de dus trei mere. Încearcă mai întâi un singur obiect.", "În punguță încape doar un măr. Două rămân pe masă.", "Toate cele trei mere încap în coș. Ai încercat și ai văzut ce ajută.", "Încearcă punguța", "Încearcă coșul"],
  es: ["La persona necesita llevar tres manzanas. Prueba primero una forma de llevarlas.", "En la bolsita solo cabe una manzana. Dos se quedan en la mesa.", "Las tres manzanas caben en la cesta. La prueba mostró qué ayuda.", "Prueba la bolsita", "Prueba la cesta"],
  fr: ["La personne doit porter trois pommes. Essaie d’abord un seul contenant.", "Une seule pomme tient dans le petit sac. Deux restent sur la table.", "Les trois pommes tiennent dans le panier. Le test montre ce qui aide.", "Essaie le petit sac", "Essaie le panier"],
  de: ["Die Person möchte drei Äpfel tragen. Probiere zuerst einen Behälter aus.", "In die kleine Tasche passt nur ein Apfel. Zwei bleiben auf dem Tisch.", "Alle drei Äpfel passen in den Korb. Der Test zeigt, was hilft.", "Probiere die kleine Tasche", "Probiere den Korb"],
  it: ["La persona deve portare tre mele. Prova prima un solo contenitore.", "Nel sacchetto entra una sola mela. Due restano sul tavolo.", "Nel cestino entrano tutte e tre. La prova ha mostrato cosa funziona.", "Prova il sacchetto", "Prova il cestino"],
  pt: ["A pessoa precisa de levar três maçãs. Experimenta primeiro um só recipiente.", "No saco pequeno só cabe uma maçã. Duas ficam na mesa.", "As três maçãs cabem no cesto. O teste mostrou o que ajuda.", "Experimenta o saco pequeno", "Experimenta o cesto"],
  nl: ["De klant moet drie appels meenemen. Probeer eerst één draagmiddel.", "In het tasje past maar één appel. Twee blijven op tafel.", "Alle drie de appels passen in de mand. De proef liet zien wat helpt.", "Probeer het tasje", "Probeer de mand"],
  pl: ["Klient ma zabrać trzy jabłka. Wypróbuj najpierw jeden sposób.", "Do małej torby mieści się tylko jedno jabłko. Dwa zostają na stole.", "Wszystkie trzy jabłka mieszczą się w koszyku. Próba pokazała, co pomaga.", "Wypróbuj małą torbę", "Wypróbuj koszyk"],
} satisfies Record<Locale, readonly [string, string, string, string, string]>;

type Props = {
  locale: Locale;
  ready: boolean;
  saved: boolean;
  saveLabel: string;
  saveError: string;
  onSave: () => void;
};

export function ExplorerMuseumInvention({locale, ready, saved, saveLabel, saveError, onSave}: Props) {
  const [trial, setTrial] = useState<"ready" | "bag" | "basket">("ready");
  const save = useRef<HTMLButtonElement>(null);
  const [prompt, bagResult, basketResult, bag, basket] = copy[locale];
  const packed = trial === "basket";
  const result = packed ? basketResult : trial === "bag" ? bagResult : "";

  useEffect(() => {
    if (packed) save.current?.focus();
  }, [packed]);

  return <div className="mt-4 grid gap-4" data-explorer-museum-invention={trial}>
    {!result && <p data-museum-objective className="sr-only">{prompt}</p>}
    <ReadAloudButton text={result || prompt} uiLocale={REGIONAL_LOCALES[locale]}/>
    <div role="status" className="flex flex-wrap gap-4 rounded-xl bg-fog p-4 text-2xl">
      <span aria-hidden="true" data-invention-table>{packed ? "✓" : trial === "bag" ? "🍎 🍎" : "🍎 🍎 🍎"}</span>
      <span aria-hidden="true" data-invention-packed>{packed ? "🧺 🍎 🍎 🍎" : trial === "bag" ? "🛍️ 🍎 · ↻" : "→ 🙋"}</span>
      <span className="sr-only">{result}</span>
    </div>
    {packed ? <button ref={save} type="button" disabled={!ready} onClick={onSave}
      className="min-h-12 justify-self-start rounded-xl bg-teal px-5 py-3 font-semibold text-white" data-invention-save>
      <span aria-hidden="true">{saved ? "✓ 📘 " : "→ 📘 "}</span>{saveLabel}
    </button> : <div className="flex flex-wrap gap-3">
      <button type="button" data-invention-try="bag" aria-label={bag} onClick={() => setTrial("bag")}
        className="min-h-12 min-w-12 rounded-xl border-2 border-teal px-4 text-2xl">🛍️</button>
      <button type="button" data-invention-try="basket" aria-label={basket} onClick={() => setTrial("basket")}
        className="min-h-12 min-w-12 rounded-xl border-2 border-teal px-4 text-2xl">🧺</button>
    </div>}
    {saveError && <p role="status">{saveError}</p>}
  </div>;
}
