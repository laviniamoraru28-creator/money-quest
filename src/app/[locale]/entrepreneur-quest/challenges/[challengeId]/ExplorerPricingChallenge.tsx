"use client";

import { useState } from "react";
import { ReadAloudButton } from "@/components/ui/ReadAloudButton";
import { explorerSpeechLang } from "@/lib/explorer/speech-lang";

const COPY: Record<string, readonly [string, string, string, string, string]> = {
  en: ["Each item costs two coins to make. Try two different prices and compare.", "Price", "Open the stall", "Sold", "Profit"],
  ro: ["Un obiect costă două monede. Încearcă două prețuri diferite și compară.", "Preț", "Deschide standul", "Vândute", "Profit"],
  es: ["Cada artículo cuesta dos monedas. Prueba dos precios distintos y compara.", "Precio", "Abre el puesto", "Vendidos", "Ganancia"],
  fr: ["Chaque objet coûte deux pièces. Essaie deux prix différents et compare.", "Prix", "Ouvre le stand", "Vendus", "Bénéfice"],
  de: ["Jedes Stück kostet zwei Münzen. Probiere zwei verschiedene Preise und vergleiche.", "Preis", "Öffne den Stand", "Verkauft", "Gewinn"],
  it: ["Ogni pezzo costa due monete. Prova due prezzi diversi e confrontali.", "Prezzo", "Apri il banco", "Venduti", "Guadagno"],
  pt: ["Cada objeto custa duas moedas. Experimenta dois preços diferentes e compara.", "Preço", "Abre a banca", "Vendidos", "Lucro"],
  nl: ["Elk voorwerp kost twee muntjes. Probeer twee verschillende prijzen en vergelijk.", "Prijs", "Open de kraam", "Verkocht", "Winst"],
  pl: ["Wytworzenie sztuki kosztuje dwie monety. Wypróbuj dwie różne ceny i porównaj.", "Cena", "Otwórz stoisko", "Sprzedane", "Zysk"],
};

const CUSTOMER_BUDGETS = [3, 4, 5] as const;
const UNIT_COST = 2;

export function ExplorerPricingChallenge({locale, onComplete}: {locale: string; onComplete: () => void}) {
  const [price, setPrice] = useState<number | null>(null);
  const [testedPrice, setTestedPrice] = useState<number | null>(null);
  const [comparedPrices, setComparedPrices] = useState<number[]>([]);
  const [prompt, priceLabel, openLabel, soldLabel, profitLabel] = COPY[locale] ?? COPY.en!;
  function openStall() {
    if (price === null) return;
    setTestedPrice(price);
    if (comparedPrices.includes(price)) return;
    setComparedPrices([...comparedPrices, price]);
    if (comparedPrices.length === 1) onComplete();
  }

  return (
    <section data-explorer-pricing className="mt-sm grid gap-sm text-center" aria-label={prompt}>
      <div className="flex justify-center"><ReadAloudButton text={prompt} uiLocale={explorerSpeechLang()} /></div>
      <div aria-hidden="true" className="text-2xl">🪙{UNIT_COST} → 🎁</div>
      <div className="grid grid-cols-3 gap-2xs">
        {CUSTOMER_BUDGETS.map(amount => (
          <button key={amount} type="button" data-price-option={amount} aria-label={`${priceLabel}: ${amount}`}
            aria-pressed={price === amount} onClick={() => {setPrice(amount); setTestedPrice(null);}}
            className="min-h-16 rounded-2xl border-2 border-teal/50 bg-white px-1 text-xl aria-pressed:border-teal aria-pressed:bg-teal/10">
            <span aria-hidden="true">🏷️{amount}</span>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2xs text-xl">
        {CUSTOMER_BUDGETS.map(budget => (
          <div key={budget} className="rounded-xl bg-white p-2xs" aria-hidden="true">
            <div>🧑</div><div>🪙{budget}</div>
            {testedPrice !== null && <div>{budget >= testedPrice ? "🎁✓" : "✋"}</div>}
          </div>
        ))}
      </div>
      <button type="button" data-price-open aria-label={openLabel} disabled={price === null || testedPrice !== null}
        onClick={openStall}
        className="min-h-16 rounded-2xl border-2 border-teal bg-white text-3xl disabled:opacity-50">
        <span aria-hidden="true">🏪 →</span>
      </button>
      <div role="status" className="grid gap-2xs text-xl font-bold">
        {comparedPrices.map(trialPrice => {
          const sold = CUSTOMER_BUDGETS.filter(budget => budget >= trialPrice).length;
          const profit = sold * (trialPrice - UNIT_COST);
          const isCurrentTrial = testedPrice === trialPrice;
          return (
            <div key={trialPrice} data-price-trial={trialPrice} data-price-result={isCurrentTrial ? "" : undefined}
              className="grid grid-cols-3 gap-2xs rounded-xl bg-white p-2xs">
              <span><span className="sr-only">{priceLabel}: </span><span aria-hidden="true">🏷️ </span>{trialPrice}</span>
              <span data-price-sold={isCurrentTrial ? sold : undefined}><span className="sr-only">{soldLabel}: </span><span aria-hidden="true">🎁 </span>{sold}</span>
              <span data-price-profit={isCurrentTrial ? profit : undefined}><span className="sr-only">{profitLabel}: </span><span aria-hidden="true">🪙 </span>{profit}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
