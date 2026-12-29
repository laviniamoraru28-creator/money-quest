"use client";

import {useState, type ReactNode} from "react";
import {REGIONAL_LOCALES, type Locale} from "@/i18n/config";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";

const labels = {
  en: ["Tap the card to pay two play coins.", "You paid two. Three are left.", "Try again"],
  ro: ["Atinge cardul ca să plătești două monede de joc.", "Ai plătit două. Au rămas trei.", "Încearcă din nou"],
  es: ["Toca la tarjeta para pagar dos monedas del juego.", "Has pagado dos. Quedan tres.", "Inténtalo otra vez"],
  fr: ["Touche la carte pour payer deux pièces de jeu.", "Tu as payé deux pièces. Il en reste trois.", "Réessaie"],
  de: ["Tippe auf die Karte, um zwei Spielmünzen zu zahlen.", "Du hast zwei bezahlt. Drei sind übrig.", "Noch einmal"],
  it: ["Tocca la carta per pagare due monete del gioco.", "Ne hai pagate due. Ne restano tre.", "Riprova"],
  pt: ["Toca no cartão para pagar duas moedas de jogo.", "Pagaste duas. Restam três.", "Tenta novamente"],
  nl: ["Tik op de kaart om twee speelmunten te betalen.", "Je hebt er twee betaald. Er zijn er nog drie.", "Probeer opnieuw"],
  pl: ["Dotknij karty, żeby zapłacić dwie monety z gry.", "Płacisz dwie. Zostały trzy.", "Spróbuj ponownie"],
} satisfies Record<Locale, readonly [string, string, string]>;

export function ExplorerMuseumPayment({locale, children}: {locale: Locale; children: ReactNode}) {
  const [paid, setPaid] = useState(false);
  const [instruction, feedback, retry] = labels[locale];

  return (
    <div className="mt-4 grid gap-4" data-explorer-museum-payment>
      <ReadAloudButton text={paid ? feedback : instruction} uiLocale={REGIONAL_LOCALES[locale]}/>
      <div role="status" className="flex flex-wrap items-center gap-2 rounded-xl bg-fog p-4 text-xl">
        <span aria-hidden="true">💳</span>
        <span data-museum-play-balance>{paid ? 3 : 5}</span>
        <span aria-hidden="true">🪙</span>
        {paid && <span aria-hidden="true">✓</span>}
        {paid && <span className="sr-only">{feedback}</span>}
      </div>
      <button type="button" disabled={paid} aria-label={instruction} onClick={() => setPaid(true)}
        className="min-h-12 rounded-xl border-2 border-teal bg-white px-4 py-3 text-2xl disabled:opacity-60"
        data-museum-pay>
        <span aria-hidden="true">💳 → 🥪 · 2 🪙</span>
      </button>
      {paid && (
        <div className="flex flex-wrap items-start gap-3">
          {children}
          <button type="button" aria-label={retry} onClick={() => setPaid(false)}
            className="min-h-12 rounded-xl border border-teal px-4 py-3" data-museum-payment-retry>
            <span aria-hidden="true">↻</span>
          </button>
        </div>
      )}
    </div>
  );
}
