"use client";

import {useEffect, useRef, useState} from "react";
import {REGIONAL_LOCALES, type Locale} from "@/i18n/config";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";

const narration = {
  en: ["Put the coin on the counter to buy bread.", "You bought bread with a coin. On another visit, tap the card to buy bread.", "You bought bread both times. Coins can still be used today."],
  ro: ["Pune moneda pe tejghea ca să cumperi pâine.", "Ai cumpărat pâine cu o monedă. La următoarea vizită, apropie cardul de aparat ca să plătești.", "Ai cumpărat pâine de fiecare dată. Și azi poți plăti cu monede."],
  es: ["Pon la moneda en el mostrador para comprar pan.", "Compraste pan con una moneda. En otra visita, acerca la tarjeta al lector para pagar.", "Compraste pan las dos veces. Todavía se pueden usar monedas."],
  fr: ["Pose la pièce sur le comptoir pour acheter du pain.", "Tu as acheté du pain avec une pièce. Une autre fois, approche la carte du lecteur pour payer.", "Tu as acheté du pain les deux fois. On peut encore payer avec des pièces."],
  de: ["Lege die Münze auf die Theke, um Brot zu kaufen.", "Du hast Brot mit einer Münze gekauft. Halte beim nächsten Besuch die Karte ans Lesegerät.", "Du hast beide Male Brot gekauft. Münzen kann man heute noch benutzen."],
  it: ["Metti la moneta sul bancone per comprare il pane.", "Hai comprato il pane con una moneta. In un’altra visita, avvicina la carta al lettore per pagare.", "Hai comprato il pane tutte e due le volte. Si possono usare ancora le monete."],
  pt: ["Põe a moeda no balcão para comprares pão.", "Compraste pão com uma moeda. Noutra visita, aproxima o cartão do leitor para pagar.", "Compraste pão das duas vezes. Ainda podes pagar com moedas."],
  nl: ["Leg de munt op de toonbank om brood te kopen.", "Je kocht brood met een munt. Houd bij een volgend bezoek de pas tegen de lezer.", "Je kocht beide keren brood. Je kunt nog steeds met munten betalen."],
  pl: ["Połóż monetę na ladzie, żeby kupić chleb.", "Kupujesz chleb za monetę. Przy kolejnej wizycie przyłóż kartę do czytnika, żeby zapłacić.", "Za każdym razem kupujesz chleb. Nadal można płacić monetami."],
} satisfies Record<Locale, readonly [string, string, string]>;

type Props = {
  locale: Locale;
  ready: boolean;
  saved: boolean;
  saveLabel: string;
  saveError: string;
  onSave: () => void;
};

export function ExplorerMuseumPaymentTimeline({locale, ready, saved, saveLabel, saveError, onSave}: Props) {
  const [visit, setVisit] = useState<0 | 1 | 2>(0);
  const nextAction = useRef<HTMLButtonElement>(null);
  const text = narration[locale][visit];

  useEffect(() => {
    if (visit > 0) nextAction.current?.focus();
  }, [visit]);

  return <div className="mt-4 grid gap-4" data-explorer-museum-payment-timeline={visit}>
    {visit < 2 && <p data-museum-objective className="sr-only">{text}</p>}
    <ReadAloudButton text={text} uiLocale={REGIONAL_LOCALES[locale]}/>
    <div role="status" className="flex flex-wrap gap-4 rounded-xl bg-fog p-4 text-2xl">
      <span aria-hidden="true" data-timeline-cash>{visit === 0 ? "🏪 🥖" : "🪙 → 🥖 ✓"}</span>
      {visit > 0 && <span aria-hidden="true" data-timeline-card>{visit === 1 ? "🏪 🥖" : "💳 → 🥖 ✓"}</span>}
      <span className="sr-only">{visit > 0 ? text : ""}</span>
    </div>
    {visit === 2 ? <button ref={nextAction} type="button" disabled={!ready} data-timeline-save onClick={onSave}
      className="min-h-12 justify-self-start rounded-xl bg-teal px-5 py-3 font-semibold text-white">
      <span aria-hidden="true">{saved ? "✓ 📘 " : "→ 📘 "}</span>{saveLabel}
    </button> : <button key={visit} ref={nextAction} type="button" aria-label={text}
      data-timeline-pay={visit === 0 ? "cash" : "card"} onClick={() => setVisit(visit === 0 ? 1 : 2)}
      className="min-h-12 justify-self-start rounded-xl border-2 border-teal px-5 py-3 text-2xl">
      <span aria-hidden="true">{visit === 0 ? "🪙 → 🏪" : "💳 → 📶"}</span>
    </button>}
    {saveError && <p role="status">{saveError}</p>}
  </div>;
}
