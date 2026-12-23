"use client";

import { Suspense, useId, useState, type ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Link } from "@/i18n/navigation";
import { ReadAloudButton } from "@/components/ui/ReadAloudButton";
import { REGIONAL_LOCALES, type Locale } from "@/i18n/config";

// Matched against the raw (locale-prefixed) pathname, longest-first, so
// a quest's own sub-routes (e.g. /entrepreneur-quest/build) resolve to
// that quest even though they don't equal the hub path exactly.
// /agency isn't listed here on purpose: Agency missions span all four
// quests (see AGENCY_MISSIONS), so that page always passes its own
// `quest` prop (from `def.quest`) rather than relying on this guess.
const questHubs = [
  { prefix: "/entrepreneur-quest", key: "entrepreneur" },
  { prefix: "/leadership-quest", key: "leadership" },
  { prefix: "/ai-quest", key: "ai" },
  { prefix: "/play", key: "money" },
] as const;

function questFromPath(rawPathname: string) {
  // `usePathname` from "next/navigation" (unlike the i18n-wrapped one)
  // returns the real browser path, locale segment included - strip it
  // before matching against the quest hub prefixes below.
  const pathname = rawPathname.replace(/^\/[a-z]{2}(?=\/|$)/, "");
  const match = questHubs.find(({ prefix }) => pathname === prefix || pathname.startsWith(prefix + "/"));
  return match?.key ?? null;
}

/**
 * The single cross-quest Help entry point: one floating trigger + one
 * panel, everywhere it's used, so a page never shows this *and* a
 * separate competing help/assistant control. Anything quest- or
 * lesson-specific (today, the AI lesson assistant's presets) renders
 * as `children` inside this same panel instead of its own button.
 */
type UniversalHelpProps = {
  /** Omit to resolve from the current locale context - only needed
   * where a caller already has it close at hand (e.g. LessonAssistant,
   * which needs it for its own presets regardless). */
  locale?: Locale;
  /** Overrides the quest auto-detected from the current URL - needed on
   * routes like /agency/[missionId] that serve more than one quest. */
  quest?: "money" | "entrepreneur" | "leadership" | "ai" | null;
  activityTitle?: string;
  children?: ReactNode;
};

// `useSearchParams()` below opts this component out of static rendering
// unless it's inside a Suspense boundary - without one, Next.js fails
// the build on any statically-generated page this renders on (layouts
// included, since a layout's own subtree is eligible for static
// generation same as a page). Wrapping here, once, means every caller
// gets this for free instead of needing to remember it themselves.
export function UniversalHelp(props: UniversalHelpProps) {
  return (
    <Suspense fallback={null}>
      <UniversalHelpContent {...props} />
    </Suspense>
  );
}

function UniversalHelpContent({ locale, quest, activityTitle, children }: UniversalHelpProps) {
  const t = useTranslations("universalHelp");
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const contextLocale = useLocale() as Locale;
  const uiLocale = REGIONAL_LOCALES[locale ?? contextLocale];

  const resolvedQuest = quest ?? questFromPath(pathname);
  const whereAmI = [resolvedQuest ? t(`quests.${resolvedQuest}`) : null, activityTitle].filter(Boolean).join(" · ");
  const currentUrl = searchParams.size > 0 ? `${pathname}?${searchParams.toString()}` : pathname;

  return (
    <div className="min-w-0" data-universal-help>
      <Button type="button" variant="secondary" size="large" className="w-full motion-reduce:transform-none"
        aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(!open)}>
        <span aria-hidden="true">🧭</span>{t("title")}
      </Button>
      <div id={panelId} hidden={!open}>
        {open && (
          <Card variant="activity" className="mt-2xs min-w-0 space-y-sm break-words">
            {whereAmI && (
              <div>
                <p className="text-sm font-medium text-ink">{t("whereAmI")}</p>
                <div className="mt-2xs flex flex-wrap items-center gap-xs">
                  <p className="text-base text-ink">{whereAmI}</p>
                  <ReadAloudButton text={whereAmI} uiLocale={uiLocale} />
                </div>
              </div>
            )}
            <Link href={`/quiet-corner?returnTo=${encodeURIComponent(currentUrl)}`}
              className="inline-flex min-h-touch-min-child items-center gap-2xs rounded-sm border border-teal px-sm text-base text-teal-text underline-offset-2 hover:underline">
              <span aria-hidden="true">🌊</span>{t("takeABreak")}
            </Link>
            {children}
          </Card>
        )}
      </div>
    </div>
  );
}
