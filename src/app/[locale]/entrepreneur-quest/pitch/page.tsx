"use client";

import { explorerNextStepIcon } from "@/content/entrepreneur-quest/explorer-pitch-copy";
import { localizeExplorerProductIdea } from "@/content/explorer-business-reflection";
import type { Locale } from "@/i18n/config";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useLocalProgress } from "@/lib/local-progress/use-local-progress";
import { useEntrepreneurQuest } from "@/lib/entrepreneur-quest/use-entrepreneur-quest";
import { formatCurrency } from "@/lib/currency/format";
import { computeProfitMinorUnits } from "@/lib/entrepreneur-quest/state";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ReadAloudButton } from "@/components/ui/ReadAloudButton";
import { explorerSpeechLang } from "@/lib/explorer/speech-lang";
import { EQ_PRODUCT_CATEGORY_IDS, EQ_PRODUCT_CATEGORY_ICONS } from "@/content/entrepreneur-quest/structures";
import { EntrepreneurQuestLogo } from "@/components/entrepreneur-quest/EntrepreneurQuestLogo";

export default function EntrepreneurQuestPitchPage() {
  const uiLocale = useLocale();
  const t = useTranslations();
  const { state: progressState, isLoaded: progressLoaded } = useLocalProgress();
  const { state, isLoaded } = useEntrepreneurQuest();

  const [panel, setPanel] = useState<"product" | "money" | "next">("product");

  if (!isLoaded || !progressLoaded) {
    return <div className="grid min-h-screen place-items-center bg-fog text-ink/70">{t("common.loading")}</div>;
  }

  if (!state.pitchCompleted) {
    return (
      <div className="min-h-screen bg-fog px-sm py-lg">
        <main id="main-content" tabIndex={-1} className="mx-auto max-w-[700px] text-center">
          <h1 className="font-display text-xl font-bold">{t("entrepreneurQuest.pitch.notReadyTitle")}</h1>
          <p className="mt-2xs text-base text-ink/70">{t("entrepreneurQuest.pitch.notReadyHint")}</p>
          <Link href="/entrepreneur-quest/build" className="mt-sm inline-block">
            <Button variant="quest-primary">{t("entrepreneurQuest.pitch.goToBuildButton")}</Button>
          </Link>
        </main>
      </div>
    );
  }

  const { business, stats } = state;
  const currencyCode = progressState.currencyCode;
  const profitMinorUnits = computeProfitMinorUnits(stats);

  if (progressState.ageBand === "explorer") {
    const amount = (minor: number) => formatCurrency(minor, currencyCode, uiLocale);
    const catalogueIdea = localizeExplorerProductIdea(business.productDescription, uiLocale as Locale);
    const categoryIcon = EQ_PRODUCT_CATEGORY_ICONS[EQ_PRODUCT_CATEGORY_IDS.indexOf(business.productCategory)];
    const productIcon = catalogueIdea?.icon ?? categoryIcon ?? "📦";
    const nextIcon = explorerNextStepIcon(business.nextStep);
    const panels = {
      product: {icon: productIcon, label: t("entrepreneurQuest.pitch.myProductIsLabel"), body: catalogueIdea?.label ?? business.productDescription},
      money: {icon: "🪙", label: t("entrepreneurQuest.pitch.iWouldChargeLabel"), body: ""},
      next: {icon: nextIcon, label: t("entrepreneurQuest.pitch.nextStepLabel"), body: business.nextStep},
    };
    const selected = panels[panel];
    const unitDifference = business.priceMinorUnits - business.costPerUnitMinorUnits;
    const trend = (value: number) => value < 0 ? "↓" : value === 0 ? "=" : "↑";
    const amounts = [
      {id: "cost", icon: "👛 → 📦", label: t("entrepreneurQuest.pitch.itCostsMeLabel"), value: amount(business.costPerUnitMinorUnits)},
      {id: "price", icon: "🏷️ → 👛", label: t("entrepreneurQuest.pitch.iWouldChargeLabel"), value: amount(business.priceMinorUnits)},
      {id: "unit", icon: `📦 ${trend(unitDifference)}`, label: t("entrepreneurQuest.dashboard.profitPerSaleLabel"), value: amount(unitDifference)},
      {id: "profit", icon: `🧾 ${trend(profitMinorUnits)}`, label: t("entrepreneurQuest.dashboard.profitLabel"), value: amount(profitMinorUnits)},
    ];
    const productReason = panel === "product" && business.whyChooseUs
      ? [t("entrepreneurQuest.pitch.whyChooseLabel"), business.whyChooseUs].join(" ")
      : "";
    const speech = panel === "money" ? amounts.map(row => `${row.label} ${row.value}`).join(". ")
      : [selected.label, selected.body || t("entrepreneurQuest.pitch.notSetYet"), productReason].filter(Boolean).join(". ");

    return (
      <div className="min-h-screen bg-fog px-sm py-lg">
        <main id="main-content" tabIndex={-1} data-explorer-pitch className="mx-auto max-w-[700px]">
          <Link href="/entrepreneur-quest" aria-label={t("entrepreneurQuest.backToHub")}
            className="inline-grid min-h-12 min-w-12 place-items-center rounded-sm border-2 border-teal bg-white text-2xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal">
            <span aria-hidden="true">←</span>
          </Link>
          <h1 className="mt-sm font-display text-2xl font-bold">{t("entrepreneurQuest.pitch.title")}</h1>
          <Card variant="reward" className="mt-md text-center">
            <div className="flex justify-center"><EntrepreneurQuestLogo logo={business.logo} size={80} /></div>
            <h2 className="mt-2xs break-words font-display text-xl">{business.businessName || t("entrepreneurQuest.pitch.notSetYet")}</h2>
            <div className="mt-sm grid grid-cols-3 gap-2">
              {(["product", "money", "next"] as const).map(id => (
                <button key={id} type="button" data-pitch-panel={id} aria-pressed={panel === id} aria-label={panels[id].label}
                  className="min-h-14 min-w-0 rounded-lg border-2 border-teal/30 bg-cream text-2xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal aria-pressed:border-teal"
                  onClick={() => setPanel(id)}>
                  <span aria-hidden="true">{panels[id].icon}{panel === id ? " ✓" : ""}</span>
                </button>
              ))}
            </div>
            <div className="mt-sm rounded-xl border border-teal/30 bg-fog p-3" data-pitch-active={panel} role="region" aria-label={selected.label}>
              {panel === "money" ? (
                <dl className="grid gap-2">
                  {amounts.map(row => (
                    <div key={row.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2">
                      <dt><span aria-hidden="true" className="text-2xl" data-pitch-money-cue={row.id}>{row.icon}</span><span className="sr-only">{row.label}</span></dt>
                      <dd className="font-bold" data-pitch-amount={row.id}>{row.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <>
                  <span aria-hidden="true" className="block text-4xl" data-pitch-next-cue={panel === "next" ? "" : undefined}>{selected.icon}</span>
                  <p className="mt-2 break-words">{selected.body || t("entrepreneurQuest.pitch.notSetYet")}</p>
                  {productReason && <p className="mt-2 break-words"><span aria-hidden="true">💛 </span><span>{business.whyChooseUs}</span></p>}
                </>
              )}
              {panel !== "next" && business.nextStep && (
                <p className="mt-3 break-words">
                  <span aria-hidden="true" data-pitch-next-cue>{nextIcon} </span><span className="sr-only">{t("entrepreneurQuest.pitch.nextStepLabel")} </span><span>{business.nextStep}</span>
                </p>
              )}
              <div className="mt-2"><ReadAloudButton text={speech} uiLocale={explorerSpeechLang()} /></div>
            </div>
          </Card>
          <Link href="/entrepreneur-quest/build" aria-label={t("entrepreneurQuest.pitch.editBusinessButton")}
            className="mt-sm grid min-h-12 place-items-center rounded-lg border-2 border-teal bg-white text-2xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal">
            <span aria-hidden="true">✏️ →</span>
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-fog px-sm py-lg">
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-[700px]">
        <Link
          href="/entrepreneur-quest"
          className="inline-flex items-center justify-center gap-2xs rounded-sm border-[1.5px] border-teal bg-transparent px-sm py-2xs text-base font-medium text-teal-text transition-colors duration-quick hover:bg-teal/5"
        >
          <span aria-hidden="true">←</span> {t("entrepreneurQuest.backToHub")}
        </Link>

        <h1 className="mt-sm font-display text-2xl font-bold">{t("entrepreneurQuest.pitch.title")}</h1>

        <Card variant="reward" className="mt-md text-center">
          <div className="flex justify-center">
            <EntrepreneurQuestLogo logo={business.logo} size={80} />
          </div>
          <h2 className="mt-2xs font-display text-xl font-bold">{business.businessName || t("entrepreneurQuest.pitch.notSetYet")}</h2>
          {business.slogan && <p className="mt-3xs text-sm italic text-ink/70">&quot;{business.slogan}&quot;</p>}

          <dl className="mt-md grid gap-sm text-left">
            <PitchLine label={t("entrepreneurQuest.pitch.myBusinessIsLabel")} value={business.businessName} />
            <PitchLine label={t("entrepreneurQuest.pitch.itHelpsLabel")} value={business.problem} />
            <PitchLine
              label={t("entrepreneurQuest.pitch.myCustomersAreLabel")}
              value={business.customerCategory ? t(`entrepreneurQuest.customerCategories.${business.customerCategory}`) : ""}
            />
            <PitchLine label={t("entrepreneurQuest.pitch.myProductIsLabel")} value={business.productDescription} />
            <PitchLine
              label={t("entrepreneurQuest.pitch.itCostsMeLabel")}
              value={`${formatCurrency(business.costPerUnitMinorUnits, currencyCode, uiLocale)} ${t("entrepreneurQuest.pitch.perItemSuffix")}`}
            />
            <PitchLine
              label={t("entrepreneurQuest.pitch.iWouldChargeLabel")}
              value={`${formatCurrency(business.priceMinorUnits, currencyCode, uiLocale)} ${t("entrepreneurQuest.pitch.perItemSuffix")}`}
            />
            <PitchLine label={t("entrepreneurQuest.pitch.iCouldMakeLabel")} value={formatCurrency(profitMinorUnits, currencyCode, uiLocale)} />
            <PitchLine label={t("entrepreneurQuest.pitch.reputationLabel")} value={t("entrepreneurQuest.pitch.reputationValue", { stars: stats.reputationOutOf5.toFixed(1) })} />
            <PitchLine label={t("entrepreneurQuest.pitch.whyChooseLabel")} value={business.whyChooseUs} />
            <PitchLine label={t("entrepreneurQuest.pitch.nextStepLabel")} value={business.nextStep} />
          </dl>
        </Card>

        <Link href="/entrepreneur-quest/build" className="mt-sm block">
          <Button variant="secondary" className="w-full">
            {t("entrepreneurQuest.pitch.editBusinessButton")}
          </Button>
        </Link>
      </main>
    </div>
  );
}

function PitchLine({ label, value }: { label: string; value: string }) {
  const t = useTranslations();
  return (
    <div>
      <dt className="text-sm text-ink/70">{label}</dt>
      <dd className="mt-3xs text-base font-medium text-ink">{value || t("entrepreneurQuest.pitch.notSetYet")}</dd>
    </div>
  );
}
