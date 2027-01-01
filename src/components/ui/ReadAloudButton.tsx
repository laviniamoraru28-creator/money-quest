"use client";

import {ActionIcon} from "./ActionIcon";
import {useEffect, useState} from "react";
import { useTranslations } from "next-intl";
import { useReadAloud } from "@/lib/accessibility/use-read-aloud";

/**
 * A small, optional button next to a block of text — never required
 * to understand the activity, since the text is always fully visible
 * on screen regardless (see use-read-aloud.ts's own doc comment).
 *
 * Shows real visible text ("Listen" / "Stop"), not just
 * an icon with a hidden aria-label — the redesign brief specifically
 * asked for child-friendly *visible* wording here, and an icon-only
 * speaker button doesn't give a child who can't yet reliably parse
 * icons any way to know what it does.
 *
 * When the browser has no speech support, the button itself still
 * doesn't render (there's nothing it could do), but a quiet, visible
 * explanation takes its place instead of the control just vanishing
 * with no reason given - mirrors the header's own PageReadAloud fix
 * (issue #79's Listen-coverage audit: "clear accessible fallback when
 * browser voice unavailable" applies everywhere Listen appears, not
 * only the header). `checked` avoids flashing that note during
 * SSR/pre-hydration in browsers that do support speech.
 */
export function ReadAloudButton({ text, uiLocale }: { text: string; uiLocale: string }) {
  const t = useTranslations();
  const { isSupported, isSpeaking, speak, stop } = useReadAloud(uiLocale);
  const [checked, setChecked] = useState(false);
  useEffect(() => { setChecked(true); }, []);

  useEffect(() => { stop(); }, [text, stop]);

  if (!isSupported) {
    return checked ? (
      <p role="status" className="text-xs text-ink/60">{t("a11y.readAloudUnsupportedLabel")}</p>
    ) : null;
  }

  return (
    <button
      type="button"
      onClick={() => (isSpeaking ? stop() : speak(text))}
      aria-label={isSpeaking ? t("a11y.stopReadingLabel") : t("a11y.listenToLessonLabel")}
      title={isSpeaking ? t("a11y.stopReadingLabel") : t("a11y.listenToLessonLabel")}
      className="inline-flex h-touch-min shrink-0 items-center gap-3xs rounded-full border border-teal/30 bg-white px-2xs text-sm font-medium text-teal-text hover:bg-cream"
    >
      <ActionIcon name="sound"/>
      <span>{isSpeaking ? t("a11y.stopReadingLabel") : t("a11y.listenToLessonLabel")}</span>
    </button>
  );
}
