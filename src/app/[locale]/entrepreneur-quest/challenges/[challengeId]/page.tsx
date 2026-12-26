"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useLocalProgress } from "@/lib/local-progress/use-local-progress";
import { useEntrepreneurQuest } from "@/lib/entrepreneur-quest/use-entrepreneur-quest";
import { formatCurrency } from "@/lib/currency/format";
import { EQ_CHALLENGE_IDS } from "@/content/entrepreneur-quest/structures";
import { CHALLENGE_AMOUNT_MINOR_UNITS } from "../../challenge-amounts";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { MissionMechanic } from "@/game-engine/mechanics/MissionMechanic";
import type { MissionRound } from "@/game-engine/types";
import { ExplorerBudgetChallenge } from "./ExplorerBudgetChallenge";
import { ExplorerPricingChallenge } from "./ExplorerPricingChallenge";
import { ExplorerCustomerChallenge } from "./ExplorerCustomerChallenge";
import { ExplorerMarketingChallenge } from "./ExplorerMarketingChallenge";
import { ExplorerReviewChallenge } from "./ExplorerReviewChallenge";

export default function EntrepreneurQuestChallengePage() {
  const params = useParams<{ challengeId: string }>();
  const uiLocale = useLocale();
  const t = useTranslations();
  const { state: progressState, isLoaded: progressLoaded } = useLocalProgress();
  const { state, isLoaded, completeChallenge } = useEntrepreneurQuest();
  const [chosenKey, setChosenKey] = useState<string | null>(null);

  const challengeId = params.challengeId;
  const isValidChallenge = EQ_CHALLENGE_IDS.includes(challengeId);

  if (!isLoaded || !progressLoaded) {
    return <div className="grid min-h-screen place-items-center bg-fog text-ink/70">{t("common.loading")}</div>;
  }

  if (!isValidChallenge) {
    return (
      <main id="main-content" tabIndex={-1} className="grid min-h-screen place-items-center bg-fog px-sm text-center">
        <div>
          <p className="text-base text-ink/70">{t("errors.genericTryAgain")}</p>
          <Link href="/entrepreneur-quest/challenges" className="mt-sm inline-block text-teal-text hover:underline">
            {t("entrepreneurQuest.challengesLink")}
          </Link>
        </div>
      </main>
    );
  }

  const amountMinorUnits = CHALLENGE_AMOUNT_MINOR_UNITS[challengeId];
  const amount = amountMinorUnits !== undefined ? formatCurrency(amountMinorUnits, progressState.currencyCode, uiLocale) : "";
  const title = t(`entrepreneurQuest.challenges.${challengeId}.title`, { amount });
  const situation = t(`entrepreneurQuest.challenges.${challengeId}.situation`, { amount });
  const choices = t.raw(`entrepreneurQuest.challenges.${challengeId}.choices`) as MissionRound["choices"];
  const round: MissionRound = { id: challengeId, mechanic: "mission", prompt: "", hint: "", explanation: "", situation, choices };
  const isDone = state.completedChallengeIds.includes(challengeId);
  const isExplorerBudget = progressState.ageBand === "explorer" && challengeId === "five-pound-challenge";
  const isExplorerPricing = progressState.ageBand === "explorer" && challengeId === "pricing-challenge";
  const isExplorerCustomer = progressState.ageBand === "explorer" && challengeId === "customer-challenge";
  const isExplorerMarketing = progressState.ageBand === "explorer" && challengeId === "marketing-challenge";
  const isExplorerReview = progressState.ageBand === "explorer" && challengeId === "bad-review-challenge";

  return (
    <div className="min-h-screen bg-fog px-sm py-lg">
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-[700px]">
        <Link
          href="/entrepreneur-quest/challenges"
          className="inline-flex items-center justify-center gap-2xs rounded-sm border-[1.5px] border-teal bg-transparent px-sm py-2xs text-base font-medium text-teal-text transition-colors duration-quick hover:bg-teal/5"
        >
          <span aria-hidden="true">←</span> {t("entrepreneurQuest.challengesLink")}
        </Link>

        <Card variant="activity" className="mt-sm">
          <h1 className="font-display text-xl font-bold">{title}</h1>
          {isExplorerBudget ? <ExplorerBudgetChallenge locale={uiLocale} onComplete={() => completeChallenge(challengeId)} /> :
           isExplorerPricing ? <ExplorerPricingChallenge locale={uiLocale} onComplete={() => completeChallenge(challengeId)} /> :
           isExplorerCustomer ? <ExplorerCustomerChallenge locale={uiLocale} onComplete={() => completeChallenge(challengeId)} /> :
           isExplorerMarketing ? <ExplorerMarketingChallenge locale={uiLocale} onComplete={() => completeChallenge(challengeId)} /> :
           isExplorerReview ? <ExplorerReviewChallenge locale={uiLocale} onComplete={() => completeChallenge(challengeId)} /> : <div className="mt-sm">
            <MissionMechanic
              round={round}
              currencyCode={progressState.currencyCode}
              uiLocale={uiLocale}
              usesCurrency={false}
              isExplorer={progressState.ageBand === "explorer"}
              onAnswer={(_isCorrect, choiceKey) => setChosenKey(choiceKey ?? "")}
              isResolved={false}
            />
          </div>}

          {chosenKey !== null && !isDone && (
            <Button variant="quest-primary" className="mt-sm w-full" onClick={() => completeChallenge(challengeId)}>
              {t("entrepreneurQuest.saveAndContinueButton")}
            </Button>
          )}
          {isDone && (
            <p className="mt-sm text-sm font-medium text-success-text">✓ {t("entrepreneurQuest.challengeCompletedBadge")}</p>
          )}
        </Card>
      </main>
    </div>
  );
}
