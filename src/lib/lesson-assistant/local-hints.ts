import type { Locale } from "@/i18n/config";

export type LocalHintAction = "understand" | "more" | "challenge";

/**
 * Reviewed, pre-written fallback hints - never model-generated, never
 * personalised, never the result of any network call. This covers the
 * case the AI helper's own `disabled`/`unavailable` status leaves dead:
 * a visitor with no way to reach the live API (today, everyone, since
 * MQ_AI_ENABLED is false in production) sees these instead of nothing,
 * for lessons that have them.
 *
 * Deliberately a small pilot set, not full curriculum coverage (see
 * docs/IMPLEMENTATION-TRACKER.md HLP-02 / issue #79 comment 7528597389):
 * scaling this to every lesson needs educational and Muse UX review
 * first, same as any other new child-facing copy - this is the
 * mechanism and a worked example, not the final content.
 *
 * Only `en`/`ro` are filled in for the pilot; the other 7 locales fall
 * back to no local hint (same as an unpiloted lesson) rather than an
 * untranslated placeholder - `getLocalHint` returns null for those,
 * and the caller already handles "no hint available" correctly.
 */
const pilotHints: Partial<Record<string, Partial<Record<Locale, Partial<Record<LocalHintAction, string>>>>>> = {
  "explorer-money_basics-l1": {
    en: {
      understand: "A coin and a banknote are both money. A card is not money by itself - it is a key that reaches money kept safely somewhere else.",
      more: "Look around your home for one coin and one banknote. They can look very different, but both buy things.",
      challenge: "A coin, a banknote and a card are on a table. Which one is NOT money by itself? (Answer: the card - it only unlocks money kept elsewhere.)",
    },
    ro: {
      understand: "O monedă și o bancnotă sunt amândouă bani. Cardul nu este el însuși bani - este o cheie care ajunge la bani ținuți în siguranță în altă parte.",
      more: "Caută prin casă o monedă și o bancnotă. Pot fi foarte diferite, dar amândouă cumpără lucruri.",
      challenge: "O monedă, o bancnotă și un card sunt pe masă. Care NU este bani prin el însuși? (Răspuns: cardul - doar deblochează bani ținuți în altă parte.)",
    },
  },
  "builder-saving-l1": {
    en: {
      understand: "Every coin you save today is a coin you chose not to spend today. That trade-off is the whole idea of saving.",
      more: "If you saved 2 coins a week, how many would you have after 5 weeks? (Answer: 10.)",
      challenge: "You want a toy that costs 20 coins. You save 4 coins a week. How many weeks until you can buy it? (Answer: 5 weeks.)",
    },
    ro: {
      understand: "Fiecare monedă pe care o economisești azi este o monedă pe care ai ales să nu o cheltui azi. Acesta e tot sensul economisirii.",
      more: "Dacă ai economisi 2 monede pe săptămână, câte ai avea după 5 săptămâni? (Răspuns: 10.)",
      challenge: "Vrei o jucărie care costă 20 de monede. Economisești 4 monede pe săptămână. În câte săptămâni o poți cumpăra? (Răspuns: 5 săptămâni.)",
    },
  },
  "money-explorer-week-one": {
    en: {
      understand: "Saving means keeping a coin for later instead of spending it now. Both choices are okay - saving just means you'll have it when you need it.",
      more: "If you save your pocket money for 2 weeks instead of 1, you'll have twice as much saved up.",
      challenge: "You have 25 coins. A trip costs 10. If you skip the trip, how many coins do you keep? (Answer: 25 - none are spent.)",
    },
    ro: {
      understand: "Economisirea înseamnă să păstrezi o monedă pentru mai târziu, nu să o cheltuiești acum. Ambele alegeri sunt bune - economisirea înseamnă doar că o vei avea când ai nevoie.",
      more: "Dacă economisești banii de buzunar 2 săptămâni în loc de 1, vei avea de două ori mai mult economisit.",
      challenge: "Ai 25 de monede. O excursie costă 10. Dacă renunți la excursie, câte monede îți rămân? (Răspuns: 25 - nu cheltuiești nimic.)",
    },
  },
};

export function getLocalHint(lessonId: string, action: LocalHintAction, locale: Locale): string | null {
  return pilotHints[lessonId]?.[locale]?.[action] ?? null;
}

export function hasAnyLocalHint(lessonId: string, locale: Locale): boolean {
  const forLocale = pilotHints[lessonId]?.[locale];
  return !!forLocale && Object.keys(forLocale).length > 0;
}
