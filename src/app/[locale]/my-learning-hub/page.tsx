"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { AdventureAvatar } from "@/components/AdventureAvatar";
import { ReadAloudButton } from "@/components/ui/ReadAloudButton";
import { useLocalProgress } from "@/lib/local-progress/use-local-progress";
import { useEntrepreneurQuest } from "@/lib/entrepreneur-quest/use-entrepreneur-quest";
import { useLeadershipQuest } from "@/lib/leadership-quest/use-leadership-quest";
import { getHubSummary, getPortfolioEvidence } from "@/lib/learning-hub/passport";
import { learningHubCopy } from "@/content/learning-hub-copy";
import { isSupportedLocale, type Locale } from "@/i18n/config";
import { formatCurrency } from "@/lib/currency/format";
import { WORLDS } from "@/content/worlds";
import { explorerBusinessResumeHref } from "@/lib/entrepreneur-quest/business-resume";
import { getActivityHref, getWorldCatalog } from "@/content/catalog";
import type { Quest } from "@/types/database.types";

const questIcon: Record<Quest, string> = { money: "🪙", entrepreneur: "🏪", leadership: "🤝", ai: "🤖" };
const questHref: Record<Quest, string> = { money: "/play", entrepreneur: "/entrepreneur-quest", leadership: "/leadership-quest", ai: "/ai-quest" };

export default function MyLearningHubPage() {
  const rawLocale = useLocale();
  const locale: Locale = isSupportedLocale(rawLocale) ? rawLocale : "en";
  const copy = learningHubCopy[locale];
  const t = useTranslations();
  const progress = useLocalProgress();
  const entrepreneur = useEntrepreneurQuest();
  const leadership = useLeadershipQuest();

  if (!progress.isLoaded || !entrepreneur.isLoaded || !leadership.isLoaded) {
    return <div className="grid min-h-screen place-items-center bg-fog text-ink/70">{copy.loading}</div>;
  }

  const band = progress.state.ageBand;
  if (!band) {
    return (
      <main id="main-content" tabIndex={-1} className="grid min-h-screen place-items-center bg-fog px-sm text-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">{copy.title}</h1>
          <Link href="/play" className="mt-md inline-flex min-h-touch-min-child items-center rounded-xl bg-teal px-md py-sm font-semibold text-white">
            {copy.chooseLevel}
          </Link>
        </div>
      </main>
    );
  }

  const summary = getHubSummary(progress.state, entrepreneur.state, leadership.state);
  const portfolio = getPortfolioEvidence(progress.state, band);
  const demonstrated = portfolio.filter(item => item.level === "demonstrated").length;
  const catalog = WORLDS.flatMap(world => getWorldCatalog(world.id, band, t));
  const moneyResume = summary.resume?.quest === "money" ? catalog.find(item => item.id === summary.resume?.activityId) : undefined;
  const resumeHref = !summary.resume ? "/play"
    : summary.resume.quest === "money" && moneyResume ? getActivityHref(moneyResume.worldId, moneyResume)
    : summary.resume.quest === "entrepreneur" ? (band === "explorer" ? explorerBusinessResumeHref(summary.resume.activityId) : undefined) ?? "/entrepreneur-quest/build"
    : summary.resume.quest === "leadership" ? (summary.resume.activityId.startsWith("lab-") ? "/leadership-quest/lab" : `/leadership-quest/missions/${summary.resume.activityId}`)
    : summary.resume.quest === "ai" ? "/ai-quest"
    : "/play";

  return (
    <div className="min-h-screen bg-fog px-sm py-lg" data-learning-hub data-hub-band={band} data-hub-destinations="5">
      <main id="main-content" tabIndex={-1} className="mx-auto min-w-0 max-w-[960px] [overflow-wrap:anywhere]">
        <Link href="/play" className="inline-flex min-h-touch-min-child items-center gap-2xs rounded-xl border-2 border-teal px-sm py-2xs font-semibold text-teal-text">
          <span aria-hidden="true">🗺️</span>{copy.backToMap}
        </Link>

        <section className="mt-sm grid min-w-0 items-center gap-sm rounded-3xl bg-gradient-to-br from-[#14263e] to-[#284a67] p-md text-white shadow-floating sm:grid-cols-[180px_1fr]">
          <div className="overflow-hidden rounded-2xl bg-white/10" data-hub-avatar>
            <AdventureAvatar animated size={144} />
          </div>
          <div className="min-w-0">
            <p className="text-sm uppercase tracking-wide opacity-80">{band}</p>
            <h1 className="min-w-0 font-display text-3xl font-bold [overflow-wrap:anywhere]">{copy.title}</h1>
            <p className="mt-2xs min-w-0 max-w-xl [overflow-wrap:anywhere]">{copy.intro}</p>
            {band === "explorer" && <ReadAloudButton text={copy.intro} uiLocale={locale} />}
            <div className="mt-sm flex flex-wrap gap-2xs">
              <span className="rounded-full bg-white/15 px-sm py-2xs">⭐ {summary.level}</span>
              <span className="rounded-full bg-white/15 px-sm py-2xs" data-wallet-balance={progress.state.walletBalanceMinorUnits}>
                🪙 {formatCurrency(progress.state.walletBalanceMinorUnits, progress.state.currencyCode, locale)}
              </span>
            </div>
            <Link href={resumeHref} className="mt-sm inline-flex min-h-touch-min-child items-center rounded-xl bg-gold px-md py-sm font-bold text-[#14263e]">
              <span aria-hidden="true" className="mr-2xs">▶</span>{copy.continueLabel}
            </Link>
          </div>
        </section>

        <nav aria-label={copy.title} className="mt-md grid grid-cols-2 gap-sm sm:grid-cols-5">
          {[
            ["wallet","💰",copy.wallet],["passport","🧭",copy.passport],["achievements","🏆",copy.achievements],
            ["skills","🌱",copy.skills],["certificates","📜",copy.certificates],
          ].map(([id,icon,label]) => (
            <a key={id} href={`#${id}`} className="grid min-h-28 min-w-0 place-items-center rounded-2xl border-2 border-teal/30 bg-white p-sm text-center font-semibold shadow-resting focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-teal">
              <span aria-hidden="true" className="text-4xl">{icon}</span><span className="min-w-0 [overflow-wrap:anywhere]">{label}</span>
            </a>
          ))}
        </nav>

        <section id="wallet" className="mt-md rounded-2xl bg-white p-md shadow-resting">
          <h2 className="font-display text-xl font-bold">💰 {copy.wallet}</h2>
          <div className="mt-sm grid gap-sm sm:grid-cols-3">
            {[
              [copy.balance,progress.state.walletBalanceMinorUnits],
              [copy.earned,progress.state.walletEarnedTotalMinorUnits],
              [copy.spent,progress.state.walletSpentTotalMinorUnits],
            ].map(([label,value]) => (
              <div key={String(label)} className="rounded-xl bg-fog p-sm text-center">
                <p className="text-sm text-ink/70">{label}</p>
                <p className="mt-2xs font-display text-xl font-bold">{formatCurrency(Number(value),progress.state.currencyCode,locale)}</p>
              </div>
            ))}
          </div>
          <p className="mt-sm text-sm text-ink/70">{copy.localOnly}</p>
        </section>

        <section id="passport" className="mt-md rounded-2xl bg-white p-md shadow-resting">
          <h2 className="font-display text-xl font-bold">🧭 {copy.passport}</h2>
          <div className="mt-sm grid grid-cols-2 gap-sm sm:grid-cols-4">
            {summary.questStamps.map(stamp => (
              <Link key={stamp.quest} href={questHref[stamp.quest]} data-quest-stamp={stamp.quest} data-stamp-status={stamp.status}
                className="grid min-h-36 min-w-0 place-items-center rounded-2xl border-2 border-gold/60 bg-[#fff9e8] p-sm text-center focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-teal">
                <span aria-hidden="true" className="text-5xl">{questIcon[stamp.quest]}</span>
                <strong className="min-w-0 [overflow-wrap:anywhere]">{copy.quests[stamp.quest]}</strong>
                <span className="text-sm text-ink/70">{copy.status[stamp.status]}</span>
              </Link>
            ))}
          </div>
        </section>

        <div className="mt-md grid gap-md sm:grid-cols-2">
          <section id="achievements" className="rounded-2xl bg-white p-md shadow-resting">
            <h2 className="font-display text-xl font-bold">🏆 {copy.achievements}</h2>
            <p className="mt-sm text-4xl" aria-label={String(progress.state.earnedBadgeIds.length)}>🏅 {progress.state.earnedBadgeIds.length}</p>
          </section>
          <section id="skills" className="rounded-2xl bg-white p-md shadow-resting" data-portfolio-demonstrated={demonstrated}>
            <h2 className="font-display text-xl font-bold">🌱 {copy.skills}</h2>
            <p className="mt-sm"><strong>{demonstrated}</strong> {copy.demonstrated}</p>
            <p className="text-sm text-ink/70">{portfolio.length} {copy.evidence}</p>
          </section>
        </div>

        <section id="certificates" className="mt-md rounded-2xl bg-white p-md shadow-resting">
          <h2 className="font-display text-xl font-bold">📜 {copy.certificates}</h2>
          <Link href={`/academy-certificate?level=${band}`} className="mt-sm inline-flex min-h-touch-min-child items-center rounded-xl bg-teal px-md py-sm font-semibold text-white">
            {copy.viewCertificates}
          </Link>
        </section>
      </main>
    </div>
  );
}
