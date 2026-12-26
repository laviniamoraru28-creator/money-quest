"use client";

import { useState } from "react";
import { ReadAloudButton } from "@/components/ui/ReadAloudButton";
import { explorerSpeechLang } from "@/lib/explorer/speech-lang";

const COPY: Record<string, readonly [string, string, string, string, string]> = {
  en: ["Each item costs two coins to make. Try a price and open the stall.", "Price", "Open the stall", "Sold", "Profit"],
  ro: ["Un obiect costă două monede. Alege prețul și deschide standul.", "Preț", "Deschide standul", "Vândute", "Profit"],
  es: ["Cada artículo cuesta dos monedas. Elige un precio y abre el puesto.", "Precio", "Abre el puesto", "Vendidos", "Ganancia"],
  fr: ["Chaque objet coûte deux pièces. Choisis un prix et ouvre le stand.", "Prix", "Ouvre le stand", "Vendus", "Bénéfice"],
  de: ["Jedes Stück kostet zwei Münzen. Wähle einen Preis und öffne den Stand.", "Preis", "Öffne den Stand", "Verkauft", "Gewinn"],
  it: ["Ogni pezzo costa due monete. Scegli il prezzo e apri il banco.", "Prezzo", "Apri il banco", "Venduti", "Guadagno"],
  pt: ["Cada objeto custa duas moedas. Escolhe um preço e abre a banca.", "Preço", "Abre a banca", "Vendidos", "Lucro"],
  nl: ["Elk voorwerp kost twee muntjes. Kies een prijs en open de kraam.", "Prijs", "Open de kraam", "Verkocht", "Winst"],
  pl: ["Wytworzenie sztuki kosztuje dwie monety. Ustal cenę i otwórz stoisko.", "Cena", "Otwórz stoisko", "Sprzedane", "Zysk"],
};

const CUSTOMER_BUDGETS = [3, 4, 5] as const;
const UNIT_COST = 2;

export function ExplorerPricingChallenge({locale, onComplete}: {locale: string; onComplete: () => void}) {
  const [price, setPrice] = useState<number | null>(null);
  const [testedPrice, setTestedPrice] = useState<number | null>(null);
  const [prompt, priceLabel, openLabel, soldLabel, profitLabel] = COPY[locale] ?? COPY.en!;
  const sold = testedPrice === null ? 0 : CUSTOMER_BUDGETS.filter(budget => budget >= testedPrice).length;
  const profit = testedPrice === null ? 0 : sold * (testedPrice - UNIT_COST);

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
        onClick={() => {if (price !== null) {setTestedPrice(price); onComplete();}}}
        className="min-h-16 rounded-2xl border-2 border-teal bg-white text-3xl disabled:opacity-50">
        <span aria-hidden="true">🏪 →</span>
      </button>
      {testedPrice !== null && (
        <div role="status" className="grid grid-cols-2 gap-xs text-xl font-bold" data-price-result>
          <span data-price-sold={sold}><span className="sr-only">{soldLabel}: </span><span aria-hidden="true">🎁 </span>{sold}</span>
          <span data-price-profit={profit}><span className="sr-only">{profitLabel}: </span><span aria-hidden="true">🪙 </span>{profit}</span>
        </div>
      )}
    </section>
  );
}
