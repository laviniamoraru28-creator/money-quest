"use client";

import { demandDecisions, demandEvidenceLabels } from "@/content/entrepreneur-quest/demand-decisions";
import { explorerPitchChoices } from "@/content/entrepreneur-quest/explorer-pitch-copy";

import { useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter, Link } from "@/i18n/navigation";
import { useLocalProgress } from "@/lib/local-progress/use-local-progress";
import { useEntrepreneurQuest } from "@/lib/entrepreneur-quest/use-entrepreneur-quest";
import { formatCurrency, toMinorUnits } from "@/lib/currency/format";
import {
  EQ_STAGES,
  EQ_BADGE_IDS,
  EQ_PRODUCT_CATEGORY_IDS,
  EQ_PRODUCT_CATEGORY_ICONS,
  EQ_CUSTOMER_CATEGORY_IDS,
  EQ_MARKETING_APPROACH_IDS,
  EQ_LOGO_SHAPE_IDS,
  EQ_LOGO_COLOR_IDS,
  EQ_LOGO_SYMBOL_OPTIONS,
  EQ_MARKET_DETECTIVE_SCENARIO,
  EQ_DEMAND_LADDER,
  EQ_TEST_IDEA_TEST_FIRST_KEY,
} from "@/content/entrepreneur-quest/structures";
import { BuilderBusinessComic } from "@/components/entrepreneur-quest/BuilderBusinessComic";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { MissionMechanic } from "@/game-engine/mechanics/MissionMechanic";
import type { MissionRound } from "@/game-engine/types";
import { ReadAloudButton } from "@/components/ui/ReadAloudButton";
import { explorerSpeechLang } from "@/lib/explorer/speech-lang";
import { Coin } from "@/components/ui/Coin";
import type { BusinessLogo, BusinessProfile } from "@/lib/entrepreneur-quest/state";
import { EntrepreneurQuestLogo } from "@/components/entrepreneur-quest/EntrepreneurQuestLogo";
import { CategorySelect } from "@/components/entrepreneur-quest/CategorySelect";
import { BarRow } from "@/components/entrepreneur-quest/BarRow";
import { ExplorerBusinessReflection } from "@/components/explorer/ExplorerBusinessReflection";
import { localizeExplorerProductIdea, type ExplorerReflectionStage } from "@/content/explorer-business-reflection";
import type { Locale } from "@/i18n/config";

/** Which single free-text BusinessProfile field each "reflect-text"
 * stage collects — kept here (not in structures.ts) since it's a
 * detail of how THIS page renders a stage, not a locale-independent
 * fact about the stage itself. */
const REFLECT_FIELD_BY_STAGE: Record<string, keyof BusinessProfile> = {
  "find-a-problem": "problem",
  "create-an-idea": "ideaDescription",
  "name-your-business": "businessName",
};

/** Icon-per-id arrays for the three CategorySelect call sites below,
 * same order as each EQ_*_CATEGORY_IDS/EQ_MARKETING_APPROACH_IDS list
 * in structures.ts — purely a visual/audio alternative to the
 * existing translated text labels for Explorer (OWNER-LEARNING-RULES'
 * "no mandatory reading"), not a change to the category ids, their
 * meaning, or their translations. */
const EQ_CUSTOMER_CATEGORY_ICONS = ["🧒", "👨‍👩‍👧", "🧑", "🧑‍💼", "🏫", "🏠", "🐾", "⭐"];
const EQ_MARKETING_APPROACH_ICONS = ["🪧", "📱", "💬", "📢", "🏷️"];

/** Tailwind utility classes, not CSS custom properties — this app's
 * design-system colors (tailwind.config.ts) are only exposed as
 * Tailwind classes (e.g. `bg-teal/10`), and dynamic template-literal
 * class names like `bg-${colorKey}` aren't detected by Tailwind's
 * static analysis, so each option needs its own literal class here. */
const LOGO_COLOR_BG_CLASS: Record<string, string> = {
  teal: "bg-teal",
  coral: "bg-coral",
  gold: "bg-gold",
  "soft-blue": "bg-soft-blue",
};

/** Builds a full MissionRound from EQ's own leaner decision-event
 * content (situation + choices only). MissionMechanic never reads
 * prompt/hint/explanation, so empty strings here are never shown to
 * anyone — kept as real fields only because MissionRound's type
 * requires them. */
function toMissionRound(eventId: string, situation: string, choices: MissionRound["choices"]): MissionRound {
  return { id: eventId, mechanic: "mission", prompt: "", hint: "", explanation: "", situation, choices };
}

export default function EntrepreneurQuestBuildPage() {
  const uiLocale = useLocale();
  const router = useRouter();
  const t = useTranslations();
  const { state: progressState, isLoaded: progressLoaded, awardBadge } = useLocalProgress();
  const { state, isLoaded, updateBusinessField, updateLogo, completeStage, recordDecision, completePitch } = useEntrepreneurQuest();
  const [missionStepIndex, setMissionStepIndex] = useState(0);
  const [marketingSubStep, setMarketingSubStep] = useState<"category" | "event">("category");

  if (!isLoaded || !progressLoaded) {
    return <div className="grid min-h-screen place-items-center bg-fog text-ink/70">{t("common.loading")}</div>;
  }

  // Resume at the first not-yet-completed stage, or the first stage if
  // starting fresh — a simple, linear progression matching the brief's
  // LEARN -> CREATE -> DECIDE flow rather than letting a child jump
  // around and lose the sense of building one thing step by step.
  const stage = EQ_STAGES.find(item => !state.completedStageIds.includes(item.id)
    || (item.id === "make-your-first-sale" && !state.latestSimulatorRun))
    ?? EQ_STAGES[EQ_STAGES.length - 1]!;
  const currentOrder = stage.order;

  function goToNextStage() {
    setMissionStepIndex(0);
    setMarketingSubStep("category");
    completeStage(stage!.id);
    if (stage!.id === "find-a-problem") awardBadge(EQ_BADGE_IDS.problemSolver);
    if (stage!.id === "create-an-idea") awardBadge(EQ_BADGE_IDS.ideaFinder);
    if (stage!.id === "calculate-your-profit") awardBadge(EQ_BADGE_IDS.moneyManager);
    if (stage!.id === "create-your-marketing") awardBadge(EQ_BADGE_IDS.marketingExplorer);
    if (currentOrder === EQ_STAGES.length) {
      router.push("/entrepreneur-quest/pitch");
    }
  }

  const reflectField = REFLECT_FIELD_BY_STAGE[stage.id];

  return (
    <div className="min-h-screen bg-fog px-sm py-lg">
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-[700px]">
        <div className="flex flex-wrap items-center gap-xs">
          <Link
            href="/entrepreneur-quest"
            className="inline-flex items-center justify-center gap-2xs rounded-sm border-[1.5px] border-teal bg-transparent px-sm py-2xs text-base font-medium text-teal-text transition-colors duration-quick hover:bg-teal/5"
          >
            <span aria-hidden="true">←</span> {t("entrepreneurQuest.backToHub")}
          </Link>
          <span className="ml-auto rounded-full bg-teal/10 px-sm py-3xs text-sm font-medium text-teal-text">
            {t("entrepreneurQuest.stageProgress", { current: currentOrder, total: EQ_STAGES.length })}
          </span>
        </div>

        <div className="mt-sm h-2 w-full">
          <ProgressBar percent={(currentOrder / EQ_STAGES.length) * 100} label={t("entrepreneurQuest.stageProgress", { current: currentOrder, total: EQ_STAGES.length })} />
        </div>

        <Card variant="activity" className="mt-sm">
          <StageOpening key={stage.id} stage={stage} builder={progressState.ageBand === "builder"}>
          <h1 className="font-display text-xl font-bold">{t(`entrepreneurQuest.stages.${stage.id}.title`)}</h1>
          {!(progressState.ageBand === "explorer" && (reflectField || stage.id === "create-your-logo" || stage.id === "choose-your-product")) && <p className="mt-2xs text-base text-ink/80">{t(`entrepreneurQuest.stages.${stage.id}.learnText`)}</p>}

          {reflectField && progressState.ageBand === "explorer" ? (
            <ExplorerBusinessReflection
              stageId={stage.id as ExplorerReflectionStage}
              locale={uiLocale as Locale}
              value={state.business[reflectField] as string}
              onChange={(value) => updateBusinessField(reflectField, value)}
              onContinue={goToNextStage}
            />
          ) : reflectField && (
            <ReflectTextStage
              stageId={stage.id}
              value={state.business[reflectField] as string}
              onChange={(value) => updateBusinessField(reflectField, value)}
              onContinue={goToNextStage}
              showSafetyHint={stage.id === "name-your-business"}
            />
          )}

          {stage.id === "research-demand" && (
            progressState.ageBand === "builder" || progressState.ageBand === "strategist" ? (
              <div>
                <DemandEvidence band={progressState.ageBand} locale={uiLocale as Locale} />
                <MissionStage
                  stageId={stage.id}
                  eventIds={["market-detective-reflection"]}
                  decision={(demandDecisions[uiLocale as Locale] ?? demandDecisions.en)[progressState.ageBand]}
                  stepIndex={0}
                  currencyCode={progressState.currencyCode}
                  uiLocale={uiLocale}
                  isExplorer={false}
                  onChoose={recordDecision}
                  onAdvanceStep={() => {}}
                  onFinishStage={goToNextStage}
                />
              </div>
            ) : (
              <MarketDetectiveStage
                stepIndex={missionStepIndex}
                currencyCode={progressState.currencyCode}
                uiLocale={uiLocale}
                isExplorer={progressState.ageBand === "explorer"}
                onChoose={(eventId, choiceKey) => recordDecision(eventId, choiceKey)}
                onFinishStage={goToNextStage}
              />
            )
          )}

          {stage.id === "test-the-idea" && stage.missionEventIds && (
            <MissionStage
              stageId={stage.id}
              eventIds={stage.missionEventIds}
              stepIndex={missionStepIndex}
              currencyCode={progressState.currencyCode}
              uiLocale={uiLocale}
              isExplorer={progressState.ageBand === "explorer"}
              onChoose={(eventId, choiceKey) => {
                recordDecision(eventId, choiceKey);
                if (eventId === "test-before-invest") {
                  updateBusinessField("testedIdeaFirst", choiceKey === EQ_TEST_IDEA_TEST_FIRST_KEY);
                }
              }}
              onAdvanceStep={() => setMissionStepIndex((i) => i + 1)}
              onFinishStage={goToNextStage}
            />
          )}

          {stage.id === "create-your-logo" && (
            <LogoStage
              logo={state.business.logo}
              slogan={state.business.slogan}
              onChangeLogo={updateLogo}
              onChangeSlogan={(value) => updateBusinessField("slogan", value)}
              onContinue={goToNextStage}
              isExplorer={progressState.ageBand === "explorer"}
            />
          )}

          {stage.id === "choose-your-product" && (
            <ProductStage
              isExplorer={progressState.ageBand === "explorer"}
              suggestedIdea={progressState.ageBand === "explorer" ? state.business.ideaDescription : ""}
              category={state.business.productCategory}
              description={state.business.productDescription}
              onChangeCategory={(value) => updateBusinessField("productCategory", value)}
              onChangeDescription={(value) => updateBusinessField("productDescription", value)}
              onContinue={goToNextStage}
            />
          )}

          {stage.id === "choose-your-customer" && (
            <CustomerStage
              isExplorer={progressState.ageBand === "explorer"}
              category={state.business.customerCategory}
              onChangeCategory={(value) => updateBusinessField("customerCategory", value)}
              onContinue={goToNextStage}
            />
          )}

          {stage.id === "understand-costs" && (
            progressState.ageBand === "explorer" ? (
              <CoinCountStage
                value={state.business.costPerUnitMinorUnits}
                currencyCode={progressState.currencyCode}
                uiLocale={uiLocale}
                isExplorer
                onChange={(minorUnits) => updateBusinessField("costPerUnitMinorUnits", minorUnits)}
                onContinue={goToNextStage}
                labelText={t("entrepreneurQuest.stages.understand-costs.fieldLabel")}
              />
            ) : (
              <NumericMoneyStage
                value={state.business.costPerUnitMinorUnits}
                currencyCode={progressState.currencyCode}
                uiLocale={uiLocale}
                onChange={(minorUnits) => updateBusinessField("costPerUnitMinorUnits", minorUnits)}
                onContinue={goToNextStage}
                labelText={t("entrepreneurQuest.stages.understand-costs.fieldLabel")}
              />
            )
          )}

          {stage.id === "set-your-price" && (
            progressState.ageBand === "explorer" ? (
              <CoinCountStage
                value={state.business.priceMinorUnits}
                comparisonCostMinorUnits={state.business.costPerUnitMinorUnits}
                currencyCode={progressState.currencyCode}
                uiLocale={uiLocale}
                isExplorer
                onChange={(minorUnits) => updateBusinessField("priceMinorUnits", minorUnits)}
                onContinue={goToNextStage}
                labelText={t("entrepreneurQuest.stages.set-your-price.fieldLabel")}
                helpText={t("entrepreneurQuest.stages.set-your-price.helpText")}
              />
            ) : (
              <NumericMoneyStage
                value={state.business.priceMinorUnits}
                currencyCode={progressState.currencyCode}
                uiLocale={uiLocale}
                onChange={(minorUnits) => updateBusinessField("priceMinorUnits", minorUnits)}
                onContinue={goToNextStage}
                labelText={t("entrepreneurQuest.stages.set-your-price.fieldLabel")}
                helpText={t("entrepreneurQuest.stages.set-your-price.helpText")}
              />
            )
          )}

          {stage.id === "create-your-marketing" && stage.missionEventIds && (
            marketingSubStep === "category" ? (
              <div className="mt-sm">
                <CategorySelect
                  ids={EQ_MARKETING_APPROACH_IDS}
                  selectedId={state.business.marketingApproach}
                  onSelect={(id) => updateBusinessField("marketingApproach", id)}
                  getLabel={(id) => t(`entrepreneurQuest.marketingApproaches.${id}`)}
                  icons={EQ_MARKETING_APPROACH_ICONS}
                  isExplorer={progressState.ageBand === "explorer"}
                  groupLabel={t("entrepreneurQuest.stages.create-your-marketing.title")}
                />
                <Button
                  variant="quest-primary"
                  className="mt-sm w-full"
                  disabled={!state.business.marketingApproach}
                  onClick={() => setMarketingSubStep("event")}
                >
                  {t("entrepreneurQuest.continueButton")}
                </Button>
              </div>
            ) : (
              <MissionStage
                stageId={stage.id}
                eventIds={stage.missionEventIds}
                stepIndex={missionStepIndex}
                currencyCode={progressState.currencyCode}
                uiLocale={uiLocale}
                isExplorer={progressState.ageBand === "explorer"}
                onChoose={(eventId, choiceKey) => recordDecision(eventId, choiceKey)}
                onAdvanceStep={() => setMissionStepIndex((i) => i + 1)}
                onFinishStage={goToNextStage}
              />
            )
          )}

          {stage.id === "make-your-first-sale" && (
            <div className="mt-sm">
              <Link href="/entrepreneur-quest/simulator"
                className="inline-flex min-h-touch-min w-full items-center justify-center rounded-lg bg-teal px-sm py-2xs text-base font-medium text-white shadow-resting hover:bg-teal/90 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-teal">
                {t("entrepreneurQuest.stages.make-your-first-sale.ctaButton")}
              </Link>
            </div>
          )}

          {stage.id === "calculate-your-profit" && (
            <ProfitReflectStage
              run={state.latestSimulatorRun}
              currencyCode={progressState.currencyCode}
              uiLocale={uiLocale}
              isExplorer={progressState.ageBand === "explorer"}
              onContinue={goToNextStage}
            />
          )}

          {stage.kind === "mission" && stage.missionEventIds && (
            <MissionStage
              stageId={stage.id}
              eventIds={stage.missionEventIds}
              stepIndex={missionStepIndex}
              currencyCode={progressState.currencyCode}
              uiLocale={uiLocale}
              isExplorer={progressState.ageBand === "explorer"}
              onChoose={(eventId, choiceKey) => recordDecision(eventId, choiceKey)}
              onAdvanceStep={() => setMissionStepIndex((i) => i + 1)}
              onFinishStage={goToNextStage}
            />
          )}

          {stage.id === "create-your-final-pitch" && (
            <PitchHandoffStage
              visual={progressState.ageBand === "explorer"}
              whyChooseUs={state.business.whyChooseUs}
              nextStep={state.business.nextStep}
              onChangeWhyChooseUs={(value) => updateBusinessField("whyChooseUs", value)}
              onChangeNextStep={(value) => updateBusinessField("nextStep", value)}
              onFinish={() => {
                completeStage(stage.id);
                completePitch();
                awardBadge(EQ_BADGE_IDS.youngFounder);
                router.push("/entrepreneur-quest/pitch");
              }}
            />
          )}
          </StageOpening>
        </Card>
      </main>
    </div>
  );
}

function DemandEvidence({ band, locale }: { band: "builder" | "strategist"; locale: Locale }) {
  const [firstLabel, secondLabel] = (demandEvidenceLabels[locale] ?? demandEvidenceLabels.en)[band];
  return (
    <div data-demand-evidence={band} className="mt-sm grid gap-xs rounded-md border border-ink/15 p-sm">
      {band === "builder" ? (
        <ul className="grid gap-xs">
          {[{ label: firstLabel, count: 5 }, { label: secondLabel, count: 3 }].map(({ label, count }) => (
            <li key={label} className="flex flex-wrap items-center gap-xs">
              <span>{label}</span>
              <span aria-hidden="true" className="flex flex-wrap gap-1">
                {Array.from({ length: count }, (_, index) => (
                  <span key={index} className="h-3 w-3 rounded-full border border-teal-text bg-teal/30" />
                ))}
              </span>
              <span className="font-semibold">{count}</span>
            </li>
          ))}
        </ul>
      ) : (
        <>
          <BarRow label={firstLabel} value={9} maxValue={10} displayValue="9 / 10" />
          <BarRow label={secondLabel} value={12} maxValue={30} displayValue="12 / 30" />
        </>
      )}
    </div>
  );
}

/**
 * "Research Demand" (v2, brief section 4-5): the Market Detective's
 * ONE fixed fictional market, shown as plain data cards (never a
 * single "right answer" is implied — the reflection choice further
 * below is a genuine MissionMechanic with no correct pick), plus the
 * Idea -> Interest -> Demand -> Purchases -> Repeat ladder as plain
 * width-bars (BarRow — no chart library exists in this codebase).
 */
function MarketDetectiveStage({
  stepIndex,
  currencyCode,
  uiLocale,
  isExplorer,
  onChoose,
  onFinishStage,
}: {
  stepIndex: number;
  currencyCode: string;
  uiLocale: string;
  isExplorer: boolean;
  onChoose: (eventId: string, choiceKey: string) => void;
  onFinishStage: () => void;
}) {
  const t = useTranslations();
  const scenario = EQ_MARKET_DETECTIVE_SCENARIO;
  const cards: Array<{ icon: string; label: string; value: string }> = [
    { icon: "👥", label: t("entrepreneurQuest.marketDetective.interestedCustomersLabel"), value: String(scenario.interestedCustomers) },
    { icon: "🛍️", label: t("entrepreneurQuest.marketDetective.recentBuyersLabel"), value: String(scenario.recentBuyers) },
    { icon: "🏪", label: t("entrepreneurQuest.marketDetective.competitorCountLabel"), value: String(scenario.competitorCount) },
    { icon: "💰", label: t("entrepreneurQuest.marketDetective.competitorPriceLabel"), value: formatCurrency(scenario.competitorPriceMinorUnits, currencyCode, uiLocale) },
    { icon: "🧾", label: t("entrepreneurQuest.marketDetective.productionCostLabel"), value: formatCurrency(scenario.productionCostMinorUnits, currencyCode, uiLocale) },
    { icon: "📅", label: t("entrepreneurQuest.marketDetective.weekendDemandLabel"), value: t(`entrepreneurQuest.demandLevels.${scenario.weekendDemand}`) },
    { icon: "❄️", label: t("entrepreneurQuest.marketDetective.winterDemandLabel"), value: t(`entrepreneurQuest.demandLevels.${scenario.winterDemand}`) },
  ];
  const ladderSteps = EQ_DEMAND_LADDER.map((step) => ({
    key: step.key,
    label: t(`entrepreneurQuest.marketDetective.demandLadder.${step.key}`),
    value: step.value,
  }));
  return (
    <div className="mt-sm">
      <p className="font-medium">{t("entrepreneurQuest.marketDetective.scenarioTitle")}</p>
      {isExplorer && (
        <ReadAloudButton
          text={[
            t("entrepreneurQuest.marketDetective.scenarioTitle"),
            ...cards.map((card) => `${card.label}: ${card.value}`),
            t("entrepreneurQuest.marketDetective.demandLadderTitle"),
            ...ladderSteps.map((step) => `${step.label}: ${step.value}`),
          ].join(". ")}
          uiLocale={explorerSpeechLang()}
        />
      )}
      <div className="mt-2xs grid grid-cols-2 gap-2xs">
        {cards.map((card) => (
          <DataCard key={card.label} icon={isExplorer ? card.icon : undefined} label={card.label} value={card.value} />
        ))}
      </div>

      <p className="mt-md font-medium">{t("entrepreneurQuest.marketDetective.demandLadderTitle")}</p>
      <div className="mt-2xs">
        {ladderSteps.map((step) => (
          <BarRow
            key={step.key}
            label={step.label}
            value={step.value}
            maxValue={100}
            displayValue={String(step.value)}
          />
        ))}
      </div>

      <div className="mt-md">
        <MissionStage
          stageId="research-demand"
          eventIds={["market-detective-reflection"]}
          stepIndex={stepIndex}
          currencyCode={currencyCode}
          uiLocale={uiLocale}
          isExplorer={isExplorer}
          onChoose={onChoose}
          onAdvanceStep={() => {}}
          onFinishStage={onFinishStage}
        />
      </div>
    </div>
  );
}

function DataCard({ icon, label, value }: { icon?: string; label: string; value: string }) {
  return (
    <div className="rounded-sm border border-ink/10 p-xs">
      {icon && <span aria-hidden="true" className="mb-2xs block text-2xl">{icon}</span>}
      <p className="text-xs text-ink/70">{label}</p>
      <p className="text-base font-medium text-ink">{value}</p>
    </div>
  );
}

function ReflectTextStage({
  stageId,
  value,
  onChange,
  onContinue,
  showSafetyHint,
}: {
  stageId: string;
  value: string;
  onChange: (value: string) => void;
  onContinue: () => void;
  showSafetyHint?: boolean;
}) {
  const t = useTranslations();
  const isBusinessName = stageId === "name-your-business";
  return (
    <div className="mt-sm">
      <label htmlFor={`eq-field-${stageId}`} className="text-sm font-medium">
        {t(`entrepreneurQuest.stages.${stageId}.fieldLabel`)}
      </label>
      {isBusinessName ? (
        <input
          id={`eq-field-${stageId}`}
          type="text"
          value={value}
          onChange={(e: { target: { value: string } }) => onChange(e.target.value)}
          placeholder={t(`entrepreneurQuest.stages.${stageId}.placeholder`)}
          maxLength={40}
          className="mt-2xs w-full rounded-sm border border-ink/20 px-xs py-2xs"
        />
      ) : (
        <textarea
          id={`eq-field-${stageId}`}
          value={value}
          onChange={(e: { target: { value: string } }) => onChange(e.target.value)}
          placeholder={t(`entrepreneurQuest.stages.${stageId}.placeholder`)}
          maxLength={200}
          rows={3}
          className="mt-2xs w-full rounded-sm border border-ink/20 px-xs py-2xs"
        />
      )}
      {showSafetyHint && <p className="mt-2xs text-xs text-ink/70">{t("entrepreneurQuest.safety.nameHint")}</p>}
      <Button variant="quest-primary" className="mt-sm w-full" disabled={!value.trim()} onClick={onContinue}>
        {t("entrepreneurQuest.saveAndContinueButton")}
      </Button>
    </div>
  );
}

const EXPLORER_LOGO_COLORS: Record<Locale, Record<(typeof EQ_LOGO_COLOR_IDS)[number], string>> = {
  en: { teal: "Teal", coral: "Coral", gold: "Gold", "soft-blue": "Light blue" },
  ro: { teal: "Turcoaz", coral: "Corai", gold: "Auriu", "soft-blue": "Albastru deschis" },
  es: { teal: "Turquesa", coral: "Coral", gold: "Dorado", "soft-blue": "Azul claro" },
  fr: { teal: "Turquoise", coral: "Corail", gold: "Doré", "soft-blue": "Bleu clair" },
  de: { teal: "Türkis", coral: "Koralle", gold: "Gold", "soft-blue": "Hellblau" },
  it: { teal: "Turchese", coral: "Corallo", gold: "Oro", "soft-blue": "Azzurro" },
  pt: { teal: "Turquesa", coral: "Coral", gold: "Dourado", "soft-blue": "Azul-claro" },
  nl: { teal: "Turkoois", coral: "Koraal", gold: "Goud", "soft-blue": "Lichtblauw" },
  pl: { teal: "Turkusowy", coral: "Koralowy", gold: "Złoty", "soft-blue": "Jasnoniebieski" },
};

function LogoStage({
  logo,
  slogan,
  onChangeLogo,
  onChangeSlogan,
  onContinue,
  isExplorer,
}: {
  logo: BusinessLogo;
  slogan: string;
  onChangeLogo: <K extends keyof BusinessLogo>(field: K, value: BusinessLogo[K]) => void;
  onChangeSlogan: (value: string) => void;
  onContinue: () => void;
  isExplorer?: boolean;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const colorLabels = EXPLORER_LOGO_COLORS[locale as Locale] ?? EXPLORER_LOGO_COLORS.en;
  const [hasDesignedLogo, setHasDesignedLogo] = useState(false);
  function chooseLogo<K extends keyof BusinessLogo>(field: K, value: BusinessLogo[K]) {
    onChangeLogo(field, value);
    setHasDesignedLogo(true);
  }
  return (
    <div className="mt-sm" data-explorer-logo={isExplorer ? "" : undefined}>
      {isExplorer && <div className="mb-sm flex justify-center">
        <ReadAloudButton text={t("entrepreneurQuest.stages.create-your-logo.learnText")} uiLocale={explorerSpeechLang()} />
      </div>}
      <div className="flex justify-center" data-logo-preview={isExplorer ? logo.shape : undefined}>
        <EntrepreneurQuestLogo logo={logo} size={96} />
      </div>

      <p className="mt-sm text-sm font-medium">
        {isExplorer && <span aria-hidden="true" className="text-2xl">🔷</span>}
        <span className={isExplorer ? "sr-only" : undefined}>{t("entrepreneurQuest.stages.create-your-logo.shapeLabel")}</span>
      </p>
      <div className="mt-2xs flex flex-wrap gap-2xs">
        {EQ_LOGO_SHAPE_IDS.map((shape) => (
          <button
            key={shape}
            type="button"
            onClick={() => chooseLogo("shape", shape)}
            aria-pressed={logo.shape === shape}
            data-logo-shape={isExplorer ? shape : undefined}
            aria-label={t(`entrepreneurQuest.logoShapes.${shape}`)}
            className={["min-h-touch-min-child rounded-sm border-2 px-sm py-2xs text-sm font-medium", logo.shape === shape ? "border-teal bg-teal/5 text-teal-text" : "border-ink/15 text-ink/80"].join(" ")}
          >
            {isExplorer ? (
              <span aria-hidden="true" className="flex min-w-9 items-center justify-center gap-1">
                <EntrepreneurQuestLogo logo={{ shape, colorKey: "teal", symbol: "" }} size={36} />
                {logo.shape === shape && <span>✓</span>}
              </span>
            ) : t(`entrepreneurQuest.logoShapes.${shape}`)}
          </button>
        ))}
      </div>

      <p className="mt-sm text-sm font-medium">
        {isExplorer && <span aria-hidden="true" className="text-2xl">🎨</span>}
        <span className={isExplorer ? "sr-only" : undefined}>{t("entrepreneurQuest.stages.create-your-logo.colorLabel")}</span>
      </p>
      <div className="mt-2xs flex flex-wrap gap-2xs">
        {EQ_LOGO_COLOR_IDS.map((colorKey) => (
          <button
            key={colorKey}
            type="button"
            onClick={() => chooseLogo("colorKey", colorKey)}
            aria-pressed={logo.colorKey === colorKey}
            data-logo-color={isExplorer ? colorKey : undefined}
              aria-label={isExplorer ? colorLabels[colorKey] : colorKey}
            className={[
              "h-touch-min-child w-touch-min-child rounded-full border-2",
              LOGO_COLOR_BG_CLASS[colorKey] ?? "bg-teal",
              logo.colorKey === colorKey ? "border-ink" : "border-ink/15",
            ].join(" ")}
          >
            {isExplorer && logo.colorKey === colorKey && <span aria-hidden="true" className="rounded-full bg-white px-1 text-ink">✓</span>}
          </button>
        ))}
      </div>

      <p className="mt-sm text-sm font-medium">
        {isExplorer && <span aria-hidden="true" className="text-2xl">⭐</span>}
        <span className={isExplorer ? "sr-only" : undefined}>{t("entrepreneurQuest.stages.create-your-logo.symbolLabel")}</span>
      </p>
      <div className="mt-2xs flex flex-wrap gap-2xs">
        {EQ_LOGO_SYMBOL_OPTIONS.map((symbol) => (
          <button
            key={symbol}
            type="button"
            onClick={() => chooseLogo("symbol", symbol)}
            data-logo-symbol={isExplorer ? symbol : undefined}
            aria-pressed={logo.symbol === symbol}
            className={["grid h-touch-min-child w-touch-min-child place-items-center rounded-sm border-2 text-2xl", logo.symbol === symbol ? "border-teal bg-teal/5" : "border-ink/15"].join(" ")}
          >
            {symbol}{isExplorer && logo.symbol === symbol && <span aria-hidden="true">✓</span>}
          </button>
        ))}
      </div>

      {/* The slogan was always optional (Continue only needs
       * hasDesignedLogo below) but previously showed a free-text
       * input to every band regardless - a non-reading Explorer
       * gains nothing from a typing field they don't need, so it's
       * skipped entirely for Explorer rather than merely optional,
       * matching how EXP-09 removed prose rather than just hiding
       * its requirement. onChangeSlogan is simply never called for
       * Explorer; slogan stays whatever default state already set. */}
      {!isExplorer && <>
        <label htmlFor="eq-slogan" className="mt-sm block text-sm font-medium">
          {t("entrepreneurQuest.stages.create-your-logo.sloganLabel")}
        </label>
        <input
          id="eq-slogan"
          type="text"
          value={slogan}
          onChange={(e: { target: { value: string } }) => onChangeSlogan(e.target.value)}
          placeholder={t("entrepreneurQuest.stages.create-your-logo.sloganPlaceholder")}
          maxLength={60}
          className="mt-2xs w-full rounded-sm border border-ink/20 px-xs py-2xs"
        />
      </>}

      <Button variant="quest-primary" className="mt-sm w-full" disabled={!hasDesignedLogo} onClick={onContinue}>
        {isExplorer && <span aria-hidden="true">✓ → </span>}
        <span className={isExplorer ? "sr-only" : undefined}>{t("entrepreneurQuest.saveAndContinueButton")}</span>
      </Button>
    </div>
  );
}

function ProductStage({
  suggestedIdea,
  category,
  description,
  onChangeCategory,
  onChangeDescription,
  onContinue,
  isExplorer,
}: {
  suggestedIdea: string;
  category: string;
  description: string;
  onChangeCategory: (value: string) => void;
  onChangeDescription: (value: string) => void;
  onContinue: () => void;
  isExplorer?: boolean;
}) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const categoryLabel = category ? t(`entrepreneurQuest.productCategories.${category}`) : "";
  if (isExplorer) {
    const explorerIdea = suggestedIdea.trim() || categoryLabel;
    const catalogueIdea = localizeExplorerProductIdea(explorerIdea, locale);
    const ideaLabel = catalogueIdea?.label ?? explorerIdea;
    const categoryPicture = EQ_PRODUCT_CATEGORY_ICONS[EQ_PRODUCT_CATEGORY_IDS.indexOf(category)];
    const confirmed = Boolean(category && explorerIdea && description === explorerIdea);
    return (
      <div className="mt-sm" data-explorer-product>
        <CategorySelect
          ids={EQ_PRODUCT_CATEGORY_IDS}
          selectedId={category}
          onSelect={(id) => {
            if (id === category) return;
            onChangeDescription("");
            onChangeCategory(id);
          }}
          getLabel={(id) => t(`entrepreneurQuest.productCategories.${id}`)}
          icons={EQ_PRODUCT_CATEGORY_ICONS}
          isExplorer
          groupLabel={t("entrepreneurQuest.stages.choose-your-product.categoryLabel")}
        />
        {category && (
          <div className="mt-sm flex flex-wrap items-center justify-center gap-xs">
            <button type="button" data-explorer-product-confirm
              style={{ minHeight: 128 }}
              className="min-w-0 rounded-3xl border-4 border-teal/30 bg-white p-sm text-center shadow-resting focus-visible:outline focus-visible:outline-4 focus-visible:outline-gold aria-pressed:border-teal aria-pressed:bg-teal/5"
              aria-label={ideaLabel}
              aria-pressed={confirmed}
              onClick={() => onChangeDescription(explorerIdea)}>
              <span aria-hidden="true" className="block text-5xl" data-product-picture>{catalogueIdea?.icon ?? categoryPicture ?? "📦"}</span>
              <span aria-hidden="true" className="mt-2xs block break-words text-sm font-medium text-ink/80">{ideaLabel}</span>
              {confirmed && <span aria-hidden="true" className="block text-2xl">✓</span>}
            </button>
            <ReadAloudButton text={ideaLabel} uiLocale={explorerSpeechLang()} />
          </div>
        )}
        <Button variant="quest-primary" data-explorer-product-save className="mt-sm w-full" disabled={!confirmed} onClick={onContinue}>
          <span aria-hidden="true">✓ → </span>
          <span className="sr-only">{t("entrepreneurQuest.saveAndContinueButton")}</span>
        </Button>
      </div>
    );
  }
  return (
    <div className="mt-sm">
      <p className="text-sm font-medium">{t("entrepreneurQuest.stages.choose-your-product.categoryLabel")}</p>
      <CategorySelect
        ids={EQ_PRODUCT_CATEGORY_IDS}
        selectedId={category}
        onSelect={onChangeCategory}
        getLabel={(id) => t(`entrepreneurQuest.productCategories.${id}`)}
      />

      <label htmlFor="eq-product-description" className="mt-sm block text-sm font-medium">
        {t("entrepreneurQuest.stages.choose-your-product.descriptionLabel")}
      </label>
      {suggestedIdea.trim() && (
        <div className="my-xs flex flex-wrap items-center gap-xs">
          <button type="button" className="min-h-12 rounded-sm border px-sm"
            aria-pressed={description === suggestedIdea}
            onClick={() => onChangeDescription(suggestedIdea)}>
            <span aria-hidden="true">💡 </span>{suggestedIdea}
          </button>
          <ReadAloudButton text={suggestedIdea} uiLocale={explorerSpeechLang()} />
        </div>
      )}
      <textarea
        id="eq-product-description"
        value={description}
        onChange={(e: { target: { value: string } }) => onChangeDescription(e.target.value)}
        placeholder={t("entrepreneurQuest.stages.choose-your-product.descriptionPlaceholder")}
        maxLength={200}
        rows={2}
        className="mt-2xs w-full rounded-sm border border-ink/20 px-xs py-2xs"
      />

      <Button variant="quest-primary" className="mt-sm w-full" disabled={!category || !description.trim()} onClick={onContinue}>
        {t("entrepreneurQuest.saveAndContinueButton")}
      </Button>
    </div>
  );
}

function CustomerStage({
  category,
  onChangeCategory,
  onContinue,
  isExplorer,
}: {
  category: string;
  onChangeCategory: (value: string) => void;
  onContinue: () => void;
  isExplorer?: boolean;
}) {
  const t = useTranslations();
  return (
    <div className="mt-sm">
      <CategorySelect
        ids={EQ_CUSTOMER_CATEGORY_IDS}
        selectedId={category}
        onSelect={onChangeCategory}
        getLabel={(id) => t(`entrepreneurQuest.customerCategories.${id}`)}
        icons={EQ_CUSTOMER_CATEGORY_ICONS}
        isExplorer={isExplorer}
        groupLabel={t("entrepreneurQuest.stages.choose-your-customer.title")}
      />
      <Button variant="quest-primary" className="mt-sm w-full" disabled={!category} onClick={onContinue}>
        {t("entrepreneurQuest.saveAndContinueButton")}
      </Button>
    </div>
  );
}

function NumericMoneyStage({
  value,
  currencyCode,
  uiLocale,
  onChange,
  onContinue,
  labelText,
  helpText,
}: {
  value: number;
  currencyCode: string;
  uiLocale: string;
  onChange: (minorUnits: number) => void;
  onContinue: () => void;
  labelText: string;
  helpText?: string;
}) {
  const t = useTranslations();
  const [text, setText] = useState(String(value / 100));

  return (
    <div className="mt-sm">
      <label htmlFor="eq-numeric-field" className="text-sm font-medium">
        {labelText}
      </label>
      {helpText && <p className="mt-3xs text-xs text-ink/70">{helpText}</p>}
      <input
        id="eq-numeric-field"
        type="number"
        min="0.01"
        step="0.01"
        value={text}
        onChange={(e: { target: { value: string } }) => setText(e.target.value)}
        className="mt-2xs w-full rounded-sm border border-ink/20 px-xs py-2xs"
      />
      <Button
        variant="quest-primary"
        className="mt-sm w-full"
        disabled={Number.isNaN(Number(text)) || Number(text) <= 0}
        onClick={() => {
          onChange(toMinorUnits(Number(text), currencyCode));
          onContinue();
        }}
      >
        {t("entrepreneurQuest.saveAndContinueButton")}
      </Button>
      <p className="mt-2xs text-xs text-ink/70">{formatCurrency(toMinorUnits(Number(text) || 0, currencyCode), currencyCode, uiLocale)}</p>
    </div>
  );
}

/** Explorer/Builder replacement for NumericMoneyStage's typed
 * `<input type="number">` — a 6-8-year-old who cannot yet read
 * independently cannot type a decimal amount and read back a currency
 * symbol. Tap-only, counts whole "coins" (one coin = 1 major currency
 * unit, via toMinorUnits(1, currencyCode) so this works correctly for
 * zero-decimal currencies like JPY too), shows the running count as
 * actual Coin icons (never color-only) alongside the formatted amount.
 * Capped at 50 coins, matching EQ_STARTING_MONEY_MINOR_UNITS's own
 * "50" major-unit scale (toMinorUnits(50, currencyCode) / coinStep) -
 * a child's starter business was never going to cost or price more
 * than their own starting budget in this simulation. */
function CoinCountStage({
  value,
  currencyCode,
  uiLocale,
  isExplorer,
  onChange,
  onContinue,
  labelText,
  helpText,
  comparisonCostMinorUnits,
}: {
  value: number;
  currencyCode: string;
  uiLocale: string;
  isExplorer: boolean;
  onChange: (minorUnits: number) => void;
  onContinue: () => void;
  labelText: string;
  helpText?: string;
  comparisonCostMinorUnits?: number;
}) {
  const t = useTranslations();
  const coinStep = toMinorUnits(1, currencyCode) || 1;
  const maxCoins = 50;
  const [coins, setCoins] = useState(() => Math.min(maxCoins, Math.max(1, Math.round(value / coinStep))));
  const amountMinorUnits = coins * coinStep;
  const maxDisplayedCoins = 20;
  const difference = comparisonCostMinorUnits === undefined ? null : amountMinorUnits - comparisonCostMinorUnits;
  const costLabel = t("entrepreneurQuest.dashboard.costLabel");
  const differenceLabel = t("entrepreneurQuest.dashboard.profitPerSaleLabel");
  const comparisonCue = difference === null ? null : difference < 0 ? "↓" : difference === 0 ? "=" : "↑";

  function adjust(delta: number) {
    setCoins((prev) => Math.max(1, Math.min(maxCoins, prev + delta)));
  }

  const buttonClass = isExplorer
    ? "grid h-touch-min w-touch-min shrink-0 place-items-center rounded-full border-2 border-ink/20 text-2xl font-bold disabled:opacity-30"
    : "grid h-touch-min w-touch-min shrink-0 place-items-center rounded-full border-2 border-ink/20 text-xl font-bold disabled:opacity-30";

  return (
    <div className="mt-sm" data-explorer-price={difference !== null ? "" : undefined}>
      <label id="eq-coin-count-label" className={isExplorer ? "text-lg font-bold" : "text-sm font-medium"}>
        {labelText}
      </label>
      <ReadAloudButton text={labelText} uiLocale={explorerSpeechLang()} />
      {helpText && <p className={isExplorer ? "mt-3xs text-base text-ink/70" : "mt-3xs text-xs text-ink/70"}>{helpText}</p>}

      <div className="mt-sm grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2">
        <button
          type="button"
          data-price-adjust={difference !== null ? "down" : undefined}
          aria-label={t("a11y.decreaseCategory", { category: labelText })}
          disabled={coins <= 1}
          onClick={() => adjust(-1)}
          className={buttonClass}
        >
          −
        </button>

        <div aria-labelledby="eq-coin-count-label" aria-live="polite" className="min-w-0 break-words text-center">
          <div className="flex flex-wrap items-center justify-center gap-3xs" aria-hidden="true">
            {Array.from({ length: Math.min(coins, maxDisplayedCoins) }).map((_, i) => (
              <Coin key={i} size="sm" />
            ))}
            {coins > maxDisplayedCoins && <span className="text-lg font-bold">+{coins - maxDisplayedCoins}</span>}
          </div>
          <p className={isExplorer ? "mt-2xs text-xl font-bold text-teal-text" : "mt-2xs text-lg font-bold text-teal-text"}>
            {formatCurrency(amountMinorUnits, currencyCode, uiLocale)}
          </p>
        </div>

        <button
          type="button"
          data-price-adjust={difference !== null ? "up" : undefined}
          aria-label={t("a11y.increaseCategory", { category: labelText })}
          disabled={coins >= maxCoins}
          onClick={() => adjust(1)}
          className={buttonClass}
        >
          +
        </button>
      </div>

      {difference !== null && comparisonCostMinorUnits !== undefined && (
        <div className="mt-sm rounded-lg border border-teal/30 bg-fog p-3" data-price-comparison>
          <dl className="grid grid-cols-2 gap-2 text-center">
            <div className="min-w-0">
              <dt><span aria-hidden="true" className="text-2xl">📦</span><span className="sr-only">{costLabel}</span></dt>
              <dd className="break-words font-bold">{formatCurrency(comparisonCostMinorUnits, currencyCode, uiLocale)}</dd>
            </div>
            <div className="min-w-0">
              <dt><span aria-hidden="true" className="text-2xl">👛</span><span className="sr-only">{differenceLabel}</span></dt>
              <dd aria-live="polite" data-price-margin={difference} className="break-words font-bold">
                <span aria-hidden="true">{comparisonCue} </span>{formatCurrency(difference, currencyCode, uiLocale)}
              </dd>
            </div>
          </dl>
          <div className="mt-2 flex justify-center">
            <ReadAloudButton text={`${costLabel} ${formatCurrency(comparisonCostMinorUnits, currencyCode, uiLocale)}. ${differenceLabel} ${formatCurrency(difference, currencyCode, uiLocale)}`} uiLocale={explorerSpeechLang()} />
          </div>
        </div>
      )}

      <Button
        variant="quest-primary"
        className="mt-md w-full"
        onClick={() => {
          onChange(amountMinorUnits);
          onContinue();
        }}
      >
        {t("entrepreneurQuest.saveAndContinueButton")}
      </Button>
    </div>
  );
}

function ProfitReflectStage({
  run,
  currencyCode,
  uiLocale,
  isExplorer,
  onContinue,
}: {
  run: { salesMinorUnits: number; costsMinorUnits: number; profitMinorUnits: number } | null;
  currencyCode: string;
  uiLocale: string;
  isExplorer: boolean;
  onContinue: () => void;
}) {
  const t = useTranslations();
  return (
    <div className="mt-sm">
      {!isExplorer && <p className="rounded-sm bg-fog p-sm text-sm text-ink/80">
        {t("entrepreneurQuest.simulator.formulaReminder")}
      </p>}
      {run === null ? (
        <p className={isExplorer ? "mt-sm text-lg font-bold text-ink/70" : "mt-sm text-base text-ink/70"}>
          {t("entrepreneurQuest.stages.calculate-your-profit.noRunYetHint")}
        </p>
      ) : isExplorer ? (
        <CoinPileComparison revenueMinorUnits={run.salesMinorUnits} costsMinorUnits={run.costsMinorUnits} currencyCode={currencyCode} uiLocale={uiLocale} />
      ) : (
        <>
          <p className="mt-sm text-sm text-ink/70">{t("entrepreneurQuest.stages.calculate-your-profit.resultHint")}</p>
          <p className="mt-2xs font-display text-2xl font-bold text-teal-text">{formatCurrency(run.profitMinorUnits, currencyCode, uiLocale)}</p>
        </>
      )}
      <Button variant="quest-primary" className="mt-sm w-full" onClick={onContinue}>
        {t("entrepreneurQuest.saveAndContinueButton")}
      </Button>
    </div>
  );
}

const profitMatchCopy: Record<Locale, readonly [string, string]> = {
  en: ["Match sales coins to the cost", "Show both piles again"],
  ro: ["Acoperă costul cu monedele din vânzări", "Arată din nou ambele grămezi"],
  es: ["Cubre el coste con las monedas de las ventas", "Vuelve a mostrar los dos montones"],
  fr: ["Couvre le coût avec les pièces des ventes", "Remontre les deux tas"],
  de: ["Decke die Kosten mit den Münzen aus den Verkäufen", "Zeig die beiden Stapel wieder"],
  it: ["Copri il costo con le monete delle vendite", "Mostra di nuovo i due mucchietti"],
  pt: ["Cobre o custo com as moedas das vendas", "Volta a mostrar os dois montes"],
  nl: ["Betaal de kosten met de munten uit de verkoop", "Toon beide stapels opnieuw"],
  pl: ["Pokryj koszty monetami ze sprzedaży", "Pokaż ponownie oba stosy"],
};

function CoinPileComparison({
  revenueMinorUnits,
  costsMinorUnits,
  currencyCode,
  uiLocale,
}: {
  revenueMinorUnits: number;
  costsMinorUnits: number;
  currencyCode: string;
  uiLocale: string;
}) {
  const t = useTranslations();
  const [matched, setMatched] = useState(false);
  const coinStep = toMinorUnits(1, currencyCode) || 1;
  const amount = (minor: number) => formatCurrency(minor, currencyCode, uiLocale);
  const profit = revenueMinorUnits - costsMinorUnits;
  const covered = Math.min(revenueMinorUnits, costsMinorUnits);
  const remaining = Math.abs(profit);
  const fullyCovered = costsMinorUnits > 0 && profit >= 0;
  const cue = profit < 0 ? "↓" : profit === 0 ? "=" : "↑";
  const [match, showAgain] = profitMatchCopy[uiLocale as Locale] ?? profitMatchCopy.en;
  const moneyIn = t("entrepreneurQuest.stages.calculate-your-profit.moneyInLabel");
  const moneyOut = t("entrepreneurQuest.stages.calculate-your-profit.moneyOutLabel");
  const left = t("entrepreneurQuest.stages.calculate-your-profit.leftOverLabel");
  const speech = matched ? `${left} ${amount(profit)}. ${showAgain}` : `${moneyIn} ${amount(revenueMinorUnits)}. ${moneyOut} ${amount(costsMinorUnits)}. ${match}`;

  function coins(minor: number, missing = false) {
    const whole = Math.floor(minor / coinStep);
    const fraction = minor % coinStep;
    return (
      <div className="mt-2xs flex flex-wrap items-center gap-3xs" aria-hidden="true" data-profit-coins={whole} data-profit-slots={missing ? "missing" : "filled"}>
        {Array.from({length:Math.min(whole, 20)}).map((_, index) => missing
          ? <span key={index} className="grid h-6 w-6 place-items-center rounded-full border-2 border-dashed border-ink text-sm">?</span>
          : <Coin key={index} size="sm" />)}
        {whole > 20 && <span className="font-bold">+{whole - 20}</span>}
        {fraction > 0 && <span data-profit-fraction={fraction} className={missing ? "rounded-full border-2 border-dashed border-ink px-2" : "rounded-full border border-ink/20 bg-white px-2"}>{amount(fraction)}</span>}
      </div>
    );
  }

  return (
    <div className="mt-sm grid gap-sm sm:grid-cols-2" data-explorer-profit>
      {!matched && <>
      <div className="min-w-0 rounded-md border border-teal/30 bg-teal/5 p-sm">
        <p className="text-base font-bold text-ink"><span aria-hidden="true">🏷️ → 👛 </span><span>{moneyIn}</span></p>
        {coins(revenueMinorUnits)}
        <p className="mt-2xs break-words text-lg font-bold text-teal-text">{amount(revenueMinorUnits)}</p>
      </div>
      <div className="min-w-0 rounded-md border border-coral/30 bg-coral/5 p-sm">
        <p className="text-base font-bold text-ink"><span aria-hidden="true">👛 → 📦 </span><span>{moneyOut}</span></p>
        {coins(costsMinorUnits)}
        <p className="mt-2xs break-words text-lg font-bold text-ink">{amount(costsMinorUnits)}</p>
      </div>
      </>}
      <div className="flex flex-wrap items-center justify-center gap-2 sm:col-span-2">
        <button type="button" aria-label={matched ? showAgain : match} aria-expanded={matched} data-profit-match
          className="min-h-14 rounded-xl border-2 border-teal bg-cream px-4 text-2xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal"
          onClick={() => setMatched(value => !value)}>
          <span aria-hidden="true">{matched ? "↻" : "🪙 → 📦"}</span>
        </button>
        <ReadAloudButton text={speech} uiLocale={explorerSpeechLang()} />
      </div>
      {matched && (
        <div className="grid min-w-0 gap-2 rounded-lg border border-teal/30 bg-white p-3 sm:col-span-2" data-profit-result>
          <div className="min-w-0 break-words" data-profit-covered={covered}>
            <span aria-hidden="true">🪙 → 📦 </span>
            {fullyCovered && <span aria-hidden="true" data-profit-paid>✓ </span>}
            {amount(covered)} / {amount(costsMinorUnits)}
            {coins(covered)}
          </div>
          <div className="min-w-0 border-t border-ink/20 pt-2" data-profit-remainder={profit}>
            <span aria-hidden="true" className="text-2xl">{cue} {profit < 0 ? "📦" : "👛"}</span>
            {coins(remaining, profit < 0)}
            <p className="mt-2xs break-words text-xl font-bold text-teal-text">{left} {amount(profit)}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function MissionStage({
  stageId,
  eventIds,
  decision,
  stepIndex,
  currencyCode,
  uiLocale,
  isExplorer,
  onChoose,
  onAdvanceStep,
  onFinishStage,
}: {
  stageId: string;
  eventIds: string[];
  decision?: Pick<MissionRound, "situation" | "choices">;
  stepIndex: number;
  currencyCode: string;
  uiLocale: string;
  isExplorer: boolean;
  onChoose: (eventId: string, choiceKey: string) => void;
  onAdvanceStep: () => void;
  onFinishStage: () => void;
}) {
  const t = useTranslations();
  const eventId = eventIds[stepIndex];
  const [chosenKey, setChosenKey] = useState<string | null>(null);

  if (!eventId) return null;

  const situation = decision?.situation ?? t(`entrepreneurQuest.decisionEvents.${eventId}.situation`);
  const choices = decision?.choices ?? t.raw(`entrepreneurQuest.decisionEvents.${eventId}.choices`) as MissionRound["choices"];
  const round = toMissionRound(eventId, situation, choices);
  const isLastEvent = stepIndex === eventIds.length - 1;

  return (
    <div className="mt-sm" key={eventId}>
      <ReadAloudButton text={situation} uiLocale={explorerSpeechLang()} />
      <MissionMechanic
        round={round}
        currencyCode={currencyCode}
        uiLocale={uiLocale}
        usesCurrency={false}
        isExplorer={isExplorer}
        onAnswer={(_isCorrect, choiceKey) => {
          setChosenKey(choiceKey ?? "");
          onChoose(eventId, choiceKey ?? "");
        }}
        isResolved={false}
      />
      {chosenKey !== null && (
        <Button
          variant="quest-primary"
          className="mt-sm w-full"
          onClick={() => {
            setChosenKey(null);
            if (isLastEvent) {
              onFinishStage();
            } else {
              onAdvanceStep();
            }
          }}
        >
          {isLastEvent ? t("entrepreneurQuest.saveAndContinueButton") : t("entrepreneurQuest.continueButton")}
        </Button>
      )}
    </div>
  );
}

function PitchHandoffStage({
  visual,
  whyChooseUs,
  nextStep,
  onChangeWhyChooseUs,
  onChangeNextStep,
  onFinish,
}: {
  visual: boolean;
  whyChooseUs: string;
  nextStep: string;
  onChangeWhyChooseUs: (value: string) => void;
  onChangeNextStep: (value: string) => void;
  onFinish: () => void;
}) {
  const t = useTranslations();
  const locale = useLocale();
  if (visual) {
    const labels = explorerPitchChoices[locale] ?? explorerPitchChoices.en;
    const groups = [
      {prompt: "whyChooseLabel", labels: labels.slice(0, 2), icons: ["⚖️", "🧵"], value: whyChooseUs, choose: onChangeWhyChooseUs},
      {prompt: "nextStepLabel", labels: labels.slice(2), icons: ["💬", "🎨"], value: nextStep, choose: onChangeNextStep},
    ];
    return (
      <div className="grid gap-sm">
        {groups.map(group => {
          const prompt = t(`entrepreneurQuest.stages.create-your-final-pitch.${group.prompt}`);
          return <fieldset key={group.prompt}>
            <legend>{prompt}</legend>
            <ReadAloudButton text={[prompt, ...group.labels].join(". ")} uiLocale={explorerSpeechLang()} />
            <div className="flex flex-wrap gap-xs">
              {group.labels.map((label, index) => <button type="button" key={label}
                className="min-h-12 rounded-sm border p-xs aria-pressed:border-current aria-pressed:font-bold"
                aria-pressed={group.value === label} onClick={() => group.choose(label)}>
                <span aria-hidden="true">{group.icons[index]} {group.value === label ? "✓" : ""}</span> {label}
              </button>)}
            </div>
          </fieldset>;
        })}
        <Button variant="quest-primary" disabled={!whyChooseUs.trim() || !nextStep.trim()} onClick={onFinish}>
          {t("entrepreneurQuest.stages.create-your-final-pitch.viewPitchButton")}
        </Button>
      </div>
    );
  }
  return (
    <div className="mt-sm">
      <label htmlFor="eq-why-choose" className="text-sm font-medium">
        {t("entrepreneurQuest.stages.create-your-final-pitch.whyChooseLabel")}
      </label>
      <textarea
        id="eq-why-choose"
        value={whyChooseUs}
        onChange={(e: { target: { value: string } }) => onChangeWhyChooseUs(e.target.value)}
        placeholder={t("entrepreneurQuest.stages.create-your-final-pitch.whyChoosePlaceholder")}
        maxLength={200}
        rows={2}
        className="mt-2xs w-full rounded-sm border border-ink/20 px-xs py-2xs"
      />
      <label htmlFor="eq-next-step" className="mt-sm block text-sm font-medium">
        {t("entrepreneurQuest.stages.create-your-final-pitch.nextStepLabel")}
      </label>
      <textarea
        id="eq-next-step"
        value={nextStep}
        onChange={(e: { target: { value: string } }) => onChangeNextStep(e.target.value)}
        placeholder={t("entrepreneurQuest.stages.create-your-final-pitch.nextStepPlaceholder")}
        maxLength={200}
        rows={2}
        className="mt-2xs w-full rounded-sm border border-ink/20 px-xs py-2xs"
      />
      <Button variant="quest-primary" className="mt-sm w-full" disabled={!whyChooseUs.trim() || !nextStep.trim()} onClick={onFinish}>
        {t("entrepreneurQuest.stages.create-your-final-pitch.viewPitchButton")}
      </Button>
    </div>
  );
}

function StageOpening({stage, builder, children}: {
  stage: typeof EQ_STAGES[number];
  builder: boolean;
  children: ReactNode;
}) {
  if (!builder) return <>{children}</>;
  return <BuilderBusinessComic stage={stage}>{children}</BuilderBusinessComic>;
}
