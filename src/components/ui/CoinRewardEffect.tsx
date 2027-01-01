"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLocale } from "next-intl";
import { reviewsCopy } from "@/content/reviews-copy";
import { isSupportedLocale, type Locale } from "@/i18n/config";
import { formatLocalizedText } from "@/lib/i18n/format-text";
import { CinematicScene } from "../CinematicScene";
import { formatCurrency } from "@/lib/currency/format";
import { useAccessibilityPrefs } from "@/lib/accessibility/use-accessibility-preferences";

type MovementKind = "reward" | "earn" | "spend";
type Movement = {
  amount: number;
  currency: string;
  kind: MovementKind;
  key: number;
  x: number;
  y: number;
  targetFound: boolean;
};
type CoinStyle = CSSProperties & { "--wallet-x": string; "--wallet-y": string };

const moveCopy: Record<Locale, { earn: string; spend: string }> = {
  en: { earn: "Added", spend: "Spent" },
  ro: { earn: "Adăugat", spend: "Cheltuit" },
  es: { earn: "Añadido", spend: "Gastado" },
  fr: { earn: "Ajouté", spend: "Dépensé" },
  de: { earn: "Hinzugefügt", spend: "Ausgegeben" },
  it: { earn: "Aggiunto", spend: "Speso" },
  pt: { earn: "Adicionado", spend: "Gasto" },
  nl: { earn: "Toegevoegd", spend: "Uitgegeven" },
  pl: { earn: "Dodano", spend: "Wydano" },
};

function walletOffset(): { x: number; y: number; targetFound: boolean } {
  const target = document.querySelector<HTMLElement>("[data-hud-wallet]");
  if (!target) return { x: 0, y: 96, targetFound: false };
  const rect = target.getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2 - window.innerWidth / 2,
    y: rect.top + rect.height / 2 - window.innerHeight / 2,
    targetFound: true,
  };
}

export function CoinRewardEffect() {
  const [movement, setMovement] = useState<Movement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sequence = useRef(0);
  const { reducedMotion } = useAccessibilityPrefs();
  const uiLocale = useLocale();
  const locale: Locale = isSupportedLocale(uiLocale) ? uiLocale : "en";

  useEffect(() => {
    const show = (kind: MovementKind, amount: number, currency: string) => {
      if (!Number.isSafeInteger(amount) || amount <= 0 || !/^[A-Z]{3}$/.test(currency)) return;
      sequence.current += 1;
      setMovement({ amount, currency, kind, key: sequence.current, ...walletOffset() });
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setMovement(null), reducedMotion ? 1400 : 2400);
    };
    const receiveAward = (event: Event) => {
      const detail = (event as CustomEvent<{ amount?: number; currency?: string }>).detail;
      if (detail && typeof detail.amount === "number" && typeof detail.currency === "string") {
        show("reward", detail.amount, detail.currency);
      }
    };
    const receiveMove = (event: Event) => {
      const detail = (event as CustomEvent<{ kind?: string; amount?: number; currency?: string }>).detail;
      if (detail && (detail.kind === "earn" || detail.kind === "spend") &&
          typeof detail.amount === "number" && typeof detail.currency === "string") {
        show(detail.kind, detail.amount, detail.currency);
      }
    };
    window.addEventListener("moneyquest-coin-award", receiveAward);
    window.addEventListener("moneyquest-wallet-move", receiveMove);
    return () => {
      window.removeEventListener("moneyquest-coin-award", receiveAward);
      window.removeEventListener("moneyquest-wallet-move", receiveMove);
      if (timer.current) clearTimeout(timer.current);
    };
  }, [reducedMotion]);

  const formatted = movement ? formatCurrency(movement.amount, movement.currency, locale) : "";
  const style: CoinStyle | undefined = movement ? {
    "--wallet-x": `${movement.x}px`,
    "--wallet-y": `${movement.y}px`,
  } : undefined;
  const visualKind = movement?.kind === "spend" ? "spend" : "earn";

  return (
    <div
      data-coin-effect-listener
      className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center"
      aria-live="polite"
      aria-atomic="true"
    >
      {movement && (
        <div
          key={movement.key}
          data-coin-movement={movement.kind}
          data-wallet-target-found={movement.targetFound ? "true" : "false"}
          data-reduced-motion={reducedMotion ? "true" : "false"}
          className="contents"
        >
          {movement.kind === "reward" ? (
            <div
              data-coin-award
              className="mq-coin-celebration relative flex max-w-[min(90vw,25rem)] flex-col items-center rounded-3xl border-2 border-gold bg-white/95 px-6 py-5 text-center shadow-floating"
            >
              <div aria-hidden="true">
                <CinematicScene controls={false} src="/cinematic/rewards/star-animation.mp4" poster="/cinematic/rewards/star-animation.webp" className="h-16 w-24 rounded-xl object-cover" />
              </div>
              <p className="text-xl font-bold text-teal-text">
                {formatLocalizedText(reviewsCopy[locale].coins, locale, { amount: formatted })}
              </p>
            </div>
          ) : (
            <div data-wallet-move-label className="rounded-2xl border-2 border-gold bg-white/95 px-5 py-3 text-center text-lg font-bold text-teal-text shadow-floating">
              <span aria-hidden="true">{movement.kind === "spend" ? "↗ " : "↘ "}</span>
              {moveCopy[locale][movement.kind]} {formatted}
            </div>
          )}
          {!reducedMotion && (
            <span
              data-coin-flight={visualKind}
              aria-hidden="true"
              className={`mq-wallet-coin mq-wallet-coin-${visualKind} absolute left-1/2 top-1/2 text-4xl`}
              style={style}
            >
              🪙
            </span>
          )}
        </div>
      )}
    </div>
  );
}
