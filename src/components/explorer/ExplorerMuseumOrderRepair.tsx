"use client";

import {useEffect, useRef, useState} from "react";
import {REGIONAL_LOCALES, type Locale} from "@/i18n/config";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";

const copy = {
  en: ["The customer asked for an apple. They got a pear. Try fixing the order.", "The customer still has the pear. Look at the apple they asked for.", "You swapped the pear for an apple. The customer got what they asked for.", "Give a pear", "Give an apple"],
  ro: ["Clientul a cerut un măr și a primit o pară. Încearcă să corectezi comanda.", "Clientul are tot para. Uită-te la mărul pe care l-a cerut.", "Ai înlocuit para cu un măr. Clientul a primit ce a cerut.", "Dă o pară", "Dă un măr"],
  es: ["El cliente pidió una manzana y recibió una pera. Intenta corregir el pedido.", "El cliente sigue teniendo la pera. Mira la manzana que pidió.", "Cambiaste la pera por una manzana. El cliente recibió lo que pidió.", "Da una pera", "Da una manzana"],
  fr: ["Le client a demandé une pomme et reçu une poire. Essaie de corriger la commande.", "Le client a toujours la poire. Regarde la pomme qu’il a demandée.", "Tu as remplacé la poire par une pomme. Le client a reçu ce qu’il a demandé.", "Donne une poire", "Donne une pomme"],
  de: ["Der Kunde wollte einen Apfel und bekam eine Birne. Versuche, die Bestellung zu korrigieren.", "Der Kunde hat immer noch die Birne. Schau dir den Apfel an, den er wollte.", "Du hast die Birne gegen einen Apfel ausgetauscht. Der Kunde hat bekommen, was er wollte.", "Gib eine Birne", "Gib einen Apfel"],
  it: ["Il cliente ha chiesto una mela e ha ricevuto una pera. Prova a correggere l’ordine.", "Il cliente ha ancora la pera. Guarda la mela che ha chiesto.", "Hai sostituito la pera con una mela. Il cliente ha ricevuto ciò che aveva chiesto.", "Dai una pera", "Dai una mela"],
  pt: ["O cliente pediu uma maçã e recebeu uma pera. Tenta corrigir o pedido.", "O cliente ainda tem a pera. Olha para a maçã que pediu.", "Trocaste a pera por uma maçã. O cliente recebeu o que pediu.", "Dá uma pera", "Dá uma maçã"],
  nl: ["De klant vroeg om een appel en kreeg een peer. Probeer de bestelling te herstellen.", "De klant heeft nog steeds de peer. Kijk naar de appel waar de klant om vroeg.", "Je ruilde de peer om voor een appel. De klant kreeg wat die vroeg.", "Geef een peer", "Geef een appel"],
  pl: ["Klient prosił o jabłko, ale dostał gruszkę. Spróbuj poprawić zamówienie.", "Klient nadal ma gruszkę. Popatrz na jabłko, o które prosił.", "Wymieniasz gruszkę na jabłko. Klient dostaje to, o co prosił.", "Daj gruszkę", "Daj jabłko"],
} satisfies Record<Locale, readonly [string, string, string, string, string]>;

type Props = {
  locale: Locale;
  ready: boolean;
  saved: boolean;
  saveLabel: string;
  saveError: string;
  onSave: () => void;
};

export function ExplorerMuseumOrderRepair({locale, ready, saved, saveLabel, saveError, onSave}: Props) {
  const [step, setStep] = useState<"order" | "retry" | "fixed">("order");
  const save = useRef<HTMLButtonElement>(null);
  const [prompt, retry, success, pear, apple] = copy[locale];
  const fixed = step === "fixed";
  const feedback = fixed ? success : step === "retry" ? retry : "";

  useEffect(() => {
    if (fixed) save.current?.focus();
  }, [fixed]);

  return <div className="mt-4 grid gap-4" data-explorer-museum-repair={step}>
    {!feedback && <p data-museum-objective className="sr-only">{prompt}</p>}
    <ReadAloudButton text={feedback || prompt} uiLocale={REGIONAL_LOCALES[locale]}/>
    <div role="status" className="flex flex-wrap gap-4 rounded-xl bg-fog p-4 text-2xl">
      <span aria-hidden="true" data-repair-request>🙋 💬 🍎</span>
      <span aria-hidden="true" data-repair-received>{fixed ? "🍎 ✓" : step === "retry" ? "🍐 ↻" : "🍐 ≠ 🍎"}</span>
      <span className="sr-only">{feedback}</span>
    </div>
    {fixed ? <button ref={save} type="button" disabled={!ready} onClick={onSave}
      className="min-h-12 justify-self-start rounded-xl bg-teal px-5 py-3 font-semibold text-white" data-repair-save>
      <span aria-hidden="true">{saved ? "✓ 📘 " : "→ 📘 "}</span>{saveLabel}
    </button> : <div className="flex flex-wrap gap-3">
      <button type="button" data-repair-offer="pear" aria-label={pear} onClick={() => setStep("retry")}
        className="min-h-12 min-w-12 rounded-xl border-2 border-teal px-4 text-2xl">🍐</button>
      <button type="button" data-repair-offer="apple" aria-label={apple} onClick={() => setStep("fixed")}
        className="min-h-12 min-w-12 rounded-xl border-2 border-teal px-4 text-2xl">🍎</button>
    </div>}
    {saveError && <p role="status">{saveError}</p>}
  </div>;
}
