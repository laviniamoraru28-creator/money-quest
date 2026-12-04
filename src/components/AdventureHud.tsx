"use client";
import { useEffect, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useLocalProgress } from "@/lib/local-progress/use-local-progress";
import { CURRENCIES } from "@/data/currencies";
import { LEVEL_OPTIONS } from "@/content/level-options";
import { useEntrepreneurQuest } from "@/lib/entrepreneur-quest/use-entrepreneur-quest";
import { useLeadershipQuest } from "@/lib/leadership-quest/use-leadership-quest";
import { LQ_MISSIONS } from "@/content/leadership-quest/structures";
import { WORLDS } from "@/content/worlds";
import { getWorldCatalog, getActivityHref } from "@/content/catalog";
import { isCertificateEligible } from "@/lib/certificates/eligibility";
import { isEntrepreneurCurriculumComplete, isFourQuestCertificateReady, requiredAiLessons } from "@/lib/certificates/three-quest-eligibility";
import { RewardsPanel } from "./RewardsPanel";
import { type AgeBand } from "@/types/database.types";
import { cinematicCopy } from "@/content/cinematic-copy";
import { type Locale } from "@/i18n/config";
import { formatCurrency } from "@/lib/currency/format";
import { learningHubCopy } from "@/content/learning-hub-copy";

const paths = [
  "/play",
  "/entrepreneur-quest",
  "/leadership-quest",
  "/ai-quest",
];
const names = ["MQ", "EQ", "LQ", "AI"];
const mobileMapLabel: Record<Locale, string> = { en: "Map", ro: "Hartă", es: "Mapa", fr: "Carte", de: "Karte", it: "Mappa", pt: "Mapa", nl: "Kaart", pl: "Mapa" };
const ageRange: Record<AgeBand, string> = { explorer: "6–8", builder: "9–11", strategist: "12–14" };
export function AdventureHud() {
  const path = usePathname(),
    router = useRouter(),
    t = useTranslations(),
    locale = useLocale() as Locale;
  const { state, isLoaded, setAgeBand, setCurrencyCode } = useLocalProgress();
  const eq = useEntrepreneurQuest(),
    lq = useLeadershipQuest();
  const index = paths.findIndex(
    (href) => path === href || path.startsWith(href + "/"),
  );
  const navRef = useRef<HTMLElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const nav = navRef.current;
    const spacer = spacerRef.current;
    if (!nav || !spacer) return;
    const resize = () => { spacer.style.height = nav.offsetHeight + "px"; };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [index, isLoaded, state.ageBand]);
  if (index < 0 || !isLoaded || !state.ageBand) return null;
  const band = state.ageBand;
  const match = path.match(
    /^\/play\/world\/([^/]+)(?:\/(?:lesson|game)\/([^/]+))?$/,
  );
  let next = paths[index + 1] ?? "/play",
    back = paths[index - 1] ?? "/";
  if (index === 0) {
    const catalog = WORLDS.flatMap((w) => getWorldCatalog(w.id, band, t));
    const position = catalog.findIndex((item) => item.id === match?.[2]);
    const after =
      position >= 0
        ? catalog[position + 1]
        : catalog.find(
            (item) =>
              (!match || item.worldId === match[1]) &&
              !state.completedActivityIds.includes(item.id),
          );
    const before = catalog[position - 1];
    if (after) next = getActivityHref(after.worldId, after);
    back = before
      ? getActivityHref(before.worldId, before)
      : match
        ? "/play"
        : "/";
  } else {
    if (path !== paths[index]) back = paths[index]!;
    if (index === 1 && !isEntrepreneurCurriculumComplete(eq.state))
      next = path.startsWith("/entrepreneur-quest/build")
        ? "/entrepreneur-quest"
        : "/entrepreneur-quest/build";
    if (index === 2) {
      const mission = LQ_MISSIONS.find(
        (m) => !lq.state.completedMissionIds.includes(m.id),
      );
      if (mission)
        next = path.endsWith("/" + mission.id)
          ? "/leadership-quest"
          : "/leadership-quest/missions/" + mission.id;
    }
    if (index === 3) {
      const aiDone = requiredAiLessons(band).every(id => state.completedActivityIds.includes(id));
      next = isFourQuestCertificateReady(state.completedActivityIds, band, eq.state, lq.state)
        ? "/academy-certificate?level=" + band
        : aiDone ? paths.find((_, i) => [!isCertificateEligible(state.completedActivityIds, band), !isEntrepreneurCurriculumComplete(eq.state), !LQ_MISSIONS.every(mission => lq.state.completedMissionIds.includes(mission.id))][i]) ?? "/play" : "/ai-quest#ai-mission";
    }
  }
  const hubCopy = learningHubCopy[locale];
  const controlClass = "grid h-14 min-w-0 place-items-center rounded-lg border border-white/15 bg-[#243448] px-1 text-center text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-gold";
  return (
    <div ref={spacerRef} className="h-32 sm:h-16" data-hud-band={band}>
      <nav
        ref={navRef}
        data-adventure-hud
        aria-label={cinematicCopy[locale][2]}
        className="fixed inset-x-0 bottom-0 z-30 box-border w-screen max-w-[100vw] overflow-x-clip border-t border-[#d8bd88] bg-[#14263e]/95 px-1 pt-1 pb-[calc(env(safe-area-inset-bottom)+0.25rem)] text-white backdrop-blur"
      >
        <div className="mx-auto grid w-full max-w-full grid-cols-5 gap-1 sm:max-w-4xl sm:grid-cols-10">
          <Link data-hud-control aria-label={t("nav.home")} href="/" className={controlClass}>
            <span aria-hidden="true" className="text-lg leading-none">⌂</span>
            <span className="text-[10px] leading-none [overflow-wrap:anywhere]">{t("nav.home")}</span>
          </Link>
          <select
            data-hud-control
            aria-label={cinematicCopy[locale][2]}
            className="h-14 min-w-0 rounded-lg border border-white/15 bg-[#243448] px-1 text-center text-xs text-white"
            value={paths[index]}
            onChange={(e) => router.push(e.target.value)}
          >
            {paths.map((href, i) => <option key={href} value={href}>{names[i]}</option>)}
          </select>
          <select
            data-hud-control
            aria-label={t("play.chooseYourLevel")}
            value={band}
            className="h-14 min-w-0 rounded-lg border border-white/15 bg-[#243448] px-1 text-center text-[11px] text-white"
            onChange={(e) => {
              setAgeBand(e.target.value as AgeBand);
              if (path !== paths[index]) router.push(paths[index]!);
            }}
          >
            {LEVEL_OPTIONS.map((opt) => <option value={opt.ageBand} key={opt.ageBand}>{ageRange[opt.ageBand]}</option>)}
          </select>
          <Link data-hud-control href="/play" aria-label={t("play.yourWorldMap")} className={controlClass}>
            <span aria-hidden="true" className="text-lg leading-none">🗺️</span>
            <span className="text-[10px] leading-none [overflow-wrap:anywhere]">{mobileMapLabel[locale]}</span>
          </Link>
          <Link data-hud-control href="/my-learning-hub" aria-label={hubCopy.title} className={controlClass}>
            <span aria-hidden="true" className="text-lg leading-none">🧭</span>
            <span className="text-[10px] leading-none [overflow-wrap:anywhere]">{hubCopy.shortTitle}</span>
          </Link>
          <div
            data-hud-control
            data-hud-wallet={state.walletBalanceMinorUnits}
            role="status"
            aria-label={`${hubCopy.wallet}: ${formatCurrency(state.walletBalanceMinorUnits, state.currencyCode, locale)}`}
            className={controlClass}
          >
            <span aria-hidden="true" className="text-lg leading-none">🪙</span>
            <span className="max-w-full text-[10px] leading-none [overflow-wrap:anywhere]">{formatCurrency(state.walletBalanceMinorUnits, state.currencyCode, locale)}</span>
          </div>
          <RewardsPanel buttonClassName={controlClass + " w-full text-xl"} />
          <select
            data-hud-control
            id="currency-select"
            aria-label={t("play.currency")}
            className="h-14 min-w-0 rounded-lg border border-white/15 bg-[#243448] px-1 text-center text-[11px] text-white"
            value={state.currencyCode}
            onChange={(e) => setCurrencyCode(e.target.value)}
          >
            {CURRENCIES.map((currency) => <option value={currency.code} key={currency.code}>{currency.code}</option>)}
          </select>
          <Link data-hud-control aria-label={t("common.back")} className={controlClass} href={back}>
            <span aria-hidden="true" className="text-lg leading-none">←</span>
            <span className="text-[10px] leading-none [overflow-wrap:anywhere]">{t("common.back")}</span>
          </Link>
          <Link data-hud-control aria-label={t("play.nextActivity")} className={controlClass} href={next}>
            <span aria-hidden="true" className="text-lg leading-none">→</span>
            <span className="text-[10px] leading-none [overflow-wrap:anywhere]">{t("play.nextActivity")}</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
