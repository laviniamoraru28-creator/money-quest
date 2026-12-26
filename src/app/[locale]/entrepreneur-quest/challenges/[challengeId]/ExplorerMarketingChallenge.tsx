"use client";

import { useState } from "react";
import { ReadAloudButton } from "@/components/ui/ReadAloudButton";
import { explorerSpeechLang } from "@/lib/explorer/speech-lang";

const COPY: Record<string, readonly [string, string, string, string, string, string, string]> = {
  en: ["Show people where to find your juice stall.", "Tell a friend", "Put up a small sign", "Put up a big sign", "Share", "People who saw it", "Coins left"],
  ro: ["Arată-le oamenilor unde este standul tău de suc.", "Spune-i unui prieten", "Pune un afiș mic", "Pune un afiș mare", "Arată", "Oameni care au văzut", "Monede rămase"],
  es: ["Muestra dónde está tu puesto de zumo.", "Cuéntaselo a un amigo", "Pon un cartel pequeño", "Pon un cartel grande", "Comparte", "Personas que lo vieron", "Monedas restantes"],
  fr: ["Montre où se trouve ton stand de jus.", "Parles-en à un ami", "Pose une petite affiche", "Pose une grande affiche", "Partage", "Personnes qui l’ont vu", "Pièces restantes"],
  de: ["Zeige den Leuten, wo dein Saftstand ist.", "Sag es einem Freund", "Hänge ein kleines Schild auf", "Hänge ein großes Schild auf", "Teilen", "Erreichte Personen", "Übrige Münzen"],
  it: ["Mostra dove si trova il tuo chiosco di succo.", "Dillo a un amico", "Metti un cartello piccolo", "Metti un cartello grande", "Condividi", "Persone che lo hanno visto", "Monete rimaste"],
  pt: ["Mostra onde fica a tua banca de sumo.", "Conta a um amigo", "Coloca um cartaz pequeno", "Coloca um cartaz grande", "Partilha", "Pessoas que o viram", "Moedas restantes"],
  nl: ["Laat zien waar je sapkraam staat.", "Vertel het aan een vriend", "Hang een klein bord op", "Hang een groot bord op", "Deel", "Mensen die het zagen", "Muntjes over"],
  pl: ["Pokaż, gdzie jest twoje stoisko z sokiem.", "Powiedz znajomemu", "Powieś mały plakat", "Powieś duży plakat", "Pokaż", "Osoby, które go zobaczyły", "Pozostałe monety"],
};

const OPTIONS = [
  {id:"friend", icon:"💬", cost:0, reach:1},
  {id:"small", icon:"🪧", cost:2, reach:3},
  {id:"large", icon:"🪧🪧", cost:5, reach:5},
] as const;

export function ExplorerMarketingChallenge({ locale, onComplete }: { locale: string; onComplete: () => void }) {
  const [selected, setSelected] = useState<(typeof OPTIONS)[number] | null>(null);
  const [shared, setShared] = useState(false);
  const [prompt, friend, small, large, share, people, coins] = COPY[locale] ?? COPY.en!;
  const labels = {friend, small, large};
  const reach = shared ? selected?.reach ?? 0 : 0;
  const remaining = shared ? 5-(selected?.cost ?? 0) : 5;

  return (
    <section data-explorer-marketing className="mt-sm grid gap-sm text-center" aria-label={prompt}>
      <div className="flex justify-center"><ReadAloudButton text={prompt} uiLocale={explorerSpeechLang()} /></div>
      <div className="text-4xl" aria-hidden="true">🏪🥤</div>
      <div className="grid grid-cols-3 gap-2xs">
        {OPTIONS.map(option => (
          <button key={option.id} type="button" data-marketing-option={option.id} aria-pressed={selected?.id === option.id}
            aria-label={`${labels[option.id]}: ${option.cost}`} onClick={() => { setSelected(option); setShared(false); }}
            className="min-h-20 min-w-0 rounded-2xl border-2 border-teal/50 bg-white px-1 text-xl aria-pressed:border-teal aria-pressed:bg-teal/10">
            <span aria-hidden="true" className="block">{option.icon}🥤</span><span aria-hidden="true">🪙{option.cost}</span>
          </button>
        ))}
      </div>
      <button type="button" data-marketing-share aria-label={share} disabled={!selected || shared}
        onClick={() => { setShared(true); onComplete(); }}
        className="min-h-16 rounded-2xl border-2 border-teal bg-white text-3xl disabled:opacity-50">
        <span aria-hidden="true">{selected?.icon ?? "🪧"} → 🧑</span>
      </button>
      <div role="status" className="grid gap-xs text-xl font-bold">
        <div data-marketing-coins={remaining}><span className="sr-only">{coins}: </span>{remaining} <span aria-hidden="true">{"🪙".repeat(remaining)}</span></div>
        {shared && <div data-marketing-reach={reach}><span className="sr-only">{people}: </span>{reach} <span aria-hidden="true">{"🧑".repeat(reach)}</span></div>}
      </div>
    </section>
  );
}
