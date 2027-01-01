"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { AdventureAvatar } from "@/components/AdventureAvatar";
import { ReadAloudButton } from "@/components/ui/ReadAloudButton";
import { resumeCopy } from "@/content/resume-copy";
import { WORLDS } from "@/content/worlds";
import { explorerBusinessResumeHref } from "@/lib/entrepreneur-quest/business-resume";
import { getActivityHref, getWorldCatalog } from "@/content/catalog";
import { isSupportedLocale, type Locale } from "@/i18n/config";
import { useAccessibilityPrefs } from "@/lib/accessibility/use-accessibility-preferences";
import { useLocalProgress } from "@/lib/local-progress/use-local-progress";

const RETURN_ROUTES = ["/", "/my-learning-hub"];

export function WelcomeBackPrompt() {
  const rawLocale = useLocale();
  const locale: Locale = isSupportedLocale(rawLocale) ? rawLocale : "en";
  const copy = resumeCopy[locale];
  const t = useTranslations();
  const path = usePathname();
  const progress = useLocalProgress();
  const { reducedMotion } = useAccessibilityPrefs();
  const checkedInitialState = useRef(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!progress.isLoaded || checkedInitialState.current) return;
    checkedInitialState.current = true;
    const last = progress.lastActivity;
    const band = progress.state.ageBand;
    const onReturnRoute = RETURN_ROUTES.some(route => route === "/" ? path === "/" : path === route || path.startsWith(route + "/"));
    if (!last || !band || !onReturnRoute) return;
    const sessionKey = `moneyquest_resume_prompt_v1:${band}`;
    try {
      if (window.sessionStorage.getItem(sessionKey)) return;
      window.sessionStorage.setItem(sessionKey, last.timestamp);
    } catch {
      // The prompt remains optional and usable when session storage is blocked.
    }
    setOpen(true);
  }, [path, progress.isLoaded, progress.lastActivity, progress.state.ageBand]);

  if (!open || !progress.lastActivity || !progress.state.ageBand) {
    return <div data-resume-prompt-listener className="hidden" />;
  }

  const last = progress.lastActivity;
  const band = progress.state.ageBand;
  const catalog = WORLDS.flatMap(world => getWorldCatalog(world.id, band, t));
  const moneyActivity = last.quest === "money" ? catalog.find(item => item.id === last.activityId) : undefined;
  const href = last.quest === "money" && moneyActivity ? getActivityHref(moneyActivity.worldId, moneyActivity)
    : last.quest === "entrepreneur" ? (band === "explorer" ? explorerBusinessResumeHref(last.activityId) : undefined) ?? "/entrepreneur-quest/build"
    : last.quest === "leadership" ? (last.activityId.startsWith("lab-") ? "/leadership-quest/lab" : `/leadership-quest/missions/${last.activityId}`)
    : last.quest === "ai" ? "/ai-quest"
    : "/play";
  const close = () => setOpen(false);

  return (
    <aside
      role="dialog"
      aria-modal="false"
      data-resume-prompt
      data-resume-band={band}
      aria-labelledby="resume-prompt-heading"
      className="mx-auto my-md w-[min(calc(100vw-1.5rem),28rem)] rounded-3xl border-4 border-gold bg-cream p-md text-center text-ink shadow-floating"
    >
      <AdventureAvatar animated={!reducedMotion} size={112} />
      <h2 id="resume-prompt-heading" className="mt-sm font-display text-2xl font-bold">{copy.title}</h2>
      <p className="mt-2xs text-lg">{copy.question}</p>
      {band === "explorer" && <ReadAloudButton text={`${copy.title}. ${copy.question}`} uiLocale={locale} />}
      <div className="mt-md grid gap-sm sm:grid-cols-2">
        <Link
          href={href}
          data-resume-target={href}
          onClick={close}
          className="inline-flex min-h-14 items-center justify-center rounded-xl bg-gold px-md py-sm text-lg font-bold text-[#14263e] focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal"
        >
          <span aria-hidden="true" className="mr-2xs">▶</span>{copy.continueLabel}
        </Link>
        <button
          type="button"
          onClick={close}
          className="min-h-14 rounded-xl border-2 border-teal px-md py-sm text-lg font-bold text-teal-text focus-visible:outline focus-visible:outline-4 focus-visible:outline-gold"
        >
          {copy.dismissLabel}
        </button>
      </div>
    </aside>
  );
}
