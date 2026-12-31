"use client";

import {useEffect, useRef, useState} from "react";
import {REGIONAL_LOCALES, type Locale} from "@/i18n/config";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";

const narration = {
  en: ["Press the town’s moon stamp onto the coin.", "The moon shows which town made the coin. Tap the coin to pay for bread.", "The shop took your coin and gave you bread."],
  ro: ["Apasă ștampila cu lună a orașului pe monedă.", "Luna arată ce oraș a făcut moneda. Atinge moneda ca să cumperi pâine.", "Magazinul a luat moneda și ți-a dat pâine."],
  es: ["Estampa la luna del pueblo en la moneda.", "La luna muestra qué pueblo hizo la moneda. Toca la moneda para pagar el pan.", "La tienda recibió tu moneda y te dio pan."],
  fr: ["Imprime la lune de la ville sur la pièce.", "La lune montre quelle ville a fabriqué la pièce. Touche la pièce pour payer le pain.", "La boutique a pris ta pièce et t’a donné du pain."],
  de: ["Drücke den Mondstempel der Stadt auf die Münze.", "Der Mond zeigt, welche Stadt die Münze geprägt hat. Tippe auf die Münze, um das Brot zu bezahlen.", "Der Laden hat deine Münze genommen und dir Brot gegeben."],
  it: ["Imprimi il timbro con la luna della città sulla moneta.", "La luna mostra quale città ha fatto la moneta. Tocca la moneta per pagare il pane.", "Il negozio ha preso la moneta e ti ha dato il pane."],
  pt: ["Carimba a lua da cidade na moeda.", "A lua mostra onde a moeda foi feita. Toca na moeda para pagar o pão.", "A loja recebeu a moeda e deu-te o pão."],
  nl: ["Druk het maanstempel van de stad op de munt.", "De maan laat zien welke stad de munt maakte. Tik op de munt om het brood te betalen.", "De winkel nam je munt aan en gaf je brood."],
  pl: ["Odbij pieczęć miasta z księżycem na monecie.", "Księżyc pokazuje, które miasto zrobiło monetę. Dotknij monety, żeby zapłacić za chleb.", "Sklep przyjął twoją monetę i dał ci chleb."],
} satisfies Record<Locale, readonly [string, string, string]>;

type Props = {
  locale: Locale;
  ready: boolean;
  saved: boolean;
  saveLabel: string;
  saveError: string;
  onSave: () => void;
};

export function ExplorerMuseumCoinStamp({locale, ready, saved, saveLabel, saveError, onSave}: Props) {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const action = useRef<HTMLButtonElement>(null);
  const save = useRef<HTMLButtonElement>(null);
  const line = narration[locale][step];

  useEffect(() => {
    if (step === 1) action.current?.focus();
    if (step === 2) save.current?.focus();
  }, [step]);

  return <div className="mt-4 grid gap-4" data-explorer-museum-coin-stamp={step}>
    {step < 2 && <p data-museum-objective className="sr-only">{line}</p>}
    <ReadAloudButton text={line} uiLocale={REGIONAL_LOCALES[locale]}/>
    <div role="status" className="rounded-xl bg-fog p-4 text-2xl">
      <span aria-hidden="true" data-coin-scene>
        {step === 0 ? "🏘️ 🌙 · ⚪" : step === 1 ? "🏘️ 🌙 → 🪙🌙" : "🪙🌙 → 🏪 · 🍞 → 🙋 ✓"}
      </span>
      <span className="sr-only">{step > 0 ? line : ""}</span>
    </div>
    {step < 2 ? <button key={step} ref={action} type="button" aria-label={line}
      data-coin-action={step === 0 ? "stamp" : "pay"} onClick={() => setStep(step === 0 ? 1 : 2)}
      className="min-h-12 justify-self-start rounded-xl border-2 border-teal px-5 py-3 text-2xl">
      <span aria-hidden="true">{step === 0 ? "🌙 ↓ ⚪" : "🪙🌙 → 🏪"}</span>
    </button> : <button ref={save} type="button" disabled={!ready} onClick={onSave}
      className="min-h-12 justify-self-start rounded-xl bg-teal px-5 py-3 font-semibold text-white" data-coin-save>
      <span aria-hidden="true">{saved ? "✓ 📘 " : "→ 📘 "}</span>{saveLabel}
    </button>}
    {saveError && <p role="status">{saveError}</p>}
  </div>;
}
