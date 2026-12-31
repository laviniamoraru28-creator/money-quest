"use client";

import {useEffect, useRef, useState} from "react";
import {REGIONAL_LOCALES, type Locale} from "@/i18n/config";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";

const narration = {
  en: ["The baker wants an apple. Tap what you offer for the bread.", "The baker keeps the bread. Try the apple.", "You gave the baker an apple. The baker gave you the bread.", "Offer the carrot", "Offer the apple"],
  ro: ["Brutarul vrea un măr. Atinge ce oferi la schimb pentru pâine.", "Brutarul păstrează pâinea. Încearcă mărul.", "I-ai dat brutarului un măr. Brutarul ți-a dat pâinea.", "Oferă morcovul", "Oferă mărul"],
  es: ["El panadero quiere una manzana. Toca lo que ofreces a cambio del pan.", "El panadero se queda con el pan. Prueba con la manzana.", "Le diste una manzana al panadero y él te dio el pan.", "Ofrecer la zanahoria", "Ofrecer la manzana"],
  fr: ["Le boulanger veut une pomme. Touche ce que tu lui proposes en échange du pain.", "Le boulanger garde le pain. Essaie avec la pomme.", "Tu as donné une pomme au boulanger. Il t’a donné le pain.", "Proposer la carotte", "Proposer la pomme"],
  de: ["Der Bäcker möchte einen Apfel. Tippe an, was du ihm für das Brot anbietest.", "Der Bäcker behält das Brot. Versuch es mit dem Apfel.", "Du hast dem Bäcker einen Apfel gegeben. Er hat dir das Brot gegeben.", "Die Karotte anbieten", "Den Apfel anbieten"],
  it: ["Il fornaio vuole una mela. Tocca quello che offri in cambio del pane.", "Il fornaio tiene il pane. Prova con la mela.", "Hai dato una mela al fornaio. Lui ti ha dato il pane.", "Offri la carota", "Offri la mela"],
  pt: ["O padeiro quer uma maçã. Toca no que ofereces em troca do pão.", "O padeiro fica com o pão. Experimenta a maçã.", "Deste uma maçã ao padeiro e ele deu-te o pão.", "Oferecer a cenoura", "Oferecer a maçã"],
  nl: ["De bakker wil een appel. Tik aan wat je voor het brood aanbiedt.", "De bakker houdt het brood. Probeer de appel.", "Je gaf de bakker een appel. De bakker gaf jou het brood.", "Bied de wortel aan", "Bied de appel aan"],
  pl: ["Piekarz chce jabłko. Dotknij tego, co oferujesz w zamian za chleb.", "Piekarz zatrzymuje chleb. Spróbuj z jabłkiem.", "Dajesz piekarzowi jabłko, a on daje ci chleb.", "Zaoferuj marchewkę", "Zaoferuj jabłko"],
} satisfies Record<Locale, readonly [string, string, string, string, string]>;

type Props = {
  locale: Locale;
  ready: boolean;
  saved: boolean;
  saveLabel: string;
  saveError: string;
  onSave: () => void;
};

export function ExplorerMuseumBarter({locale, ready, saved, saveLabel, saveError, onSave}: Props) {
  const [step, setStep] = useState<"offer" | "retry" | "swapped">("offer");
  const saveButton = useRef<HTMLButtonElement>(null);
  const [instruction, refusal, exchanged, carrotLabel, appleLabel] = narration[locale];
  const feedback = step === "swapped" ? exchanged : step === "retry" ? refusal : "";
  const swapped = step === "swapped";

  useEffect(() => {
    if (swapped) saveButton.current?.focus();
  }, [swapped]);

  return <div className="mt-4 grid gap-4" data-explorer-museum-barter={step}>
    {!feedback && <p data-museum-objective className="sr-only">{instruction}</p>}
    <ReadAloudButton text={feedback || instruction} uiLocale={REGIONAL_LOCALES[locale]}/>
    <div role="status" className="rounded-xl bg-fog p-4 text-2xl">
      <div aria-hidden="true" className="flex flex-wrap items-center gap-4">
        <span data-barter-learner>🙋 {swapped ? "🍞 🥕" : "🍎 🥕"}</span>
        <span>{swapped ? "⇄ ✓" : step === "retry" ? "↻" : "⇄"}</span>
        <span data-barter-baker>🧑‍🍳 {swapped ? "🍎" : "🍞 💭 🍎"}</span>
      </div>
      <span className="sr-only">{feedback}</span>
    </div>
    {swapped ? <button ref={saveButton} type="button" disabled={!ready} onClick={onSave}
      className="min-h-12 justify-self-start rounded-xl bg-teal px-5 py-3 font-semibold text-white" data-barter-save>
      <span aria-hidden="true">{saved ? "✓ 📘 " : "→ 📘 "}</span>{saveLabel}
    </button> : <div className="flex flex-wrap gap-3">
      <button type="button" aria-label={carrotLabel} data-barter-carrot onClick={() => setStep("retry")}
        className="min-h-12 min-w-12 rounded-xl border-2 border-teal px-4 text-2xl">🥕</button>
      <button type="button" aria-label={appleLabel} data-barter-apple onClick={() => setStep("swapped")}
        className="min-h-12 min-w-12 rounded-xl border-2 border-teal px-4 text-2xl">🍎</button>
    </div>}
    {saveError && <p role="status">{saveError}</p>}
  </div>;
}
