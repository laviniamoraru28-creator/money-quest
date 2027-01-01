"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import type { EQStageStructure } from "@/content/entrepreneur-quest/structures";
import { BuilderScenePair } from "@/components/lesson/BuilderScenePair";

// The first panel sets up the problem. The second previews the live task.
// Decision events always use the same situation as the actual activity.
const panels: Record<string, [string, string, string?]> = {
  "find-a-problem": ["📖", "🔎", "fieldLabel"],
  "create-an-idea": ["💭", "💡", "fieldLabel"],
  "research-demand": ["🐟", "📊"],
  "test-the-idea": ["🧪", "🪙"],
  "name-your-business": ["🏪", "🏷️", "fieldLabel"],
  "create-your-logo": ["🎨", "🔷", "shapeLabel"],
  "choose-your-product": ["🛠️", "📦", "categoryLabel"],
  "choose-your-customer": ["📦", "👥"],
  "understand-costs": ["🧵", "🪙", "fieldLabel"],
  "set-your-price": ["🏷️", "💰", "fieldLabel"],
  "create-your-marketing": ["📣", "💬"],
  "make-your-first-sale": ["🛍️", "🧾", "ctaButton"],
  "calculate-your-profit": ["🧾", "🧮", "resultHint"],
  "handle-competition": ["🏪", "🏷️"],
  "handle-a-customer-problem": ["💬", "📈"],
  "make-a-business-decision": ["⚖️", "📦"],
  "grow-your-business": ["🌱", "📉"],
  "create-your-final-pitch": ["🎤", "⭐", "whyChooseLabel"],
};

export function BuilderBusinessComic({stage, children}: {stage: EQStageStructure; children: ReactNode}) {
  const t = useTranslations();
  const title = t(`entrepreneurQuest.stages.${stage.id}.title`);
  const [opening, action, field] = panels[stage.id] ?? ["💭", "💡"];
  const introduction = t(`entrepreneurQuest.stages.${stage.id}.learnText`);
  const event = stage.missionEventIds?.[0];
  const cue = event ? t(`entrepreneurQuest.decisionEvents.${event}.situation`)
    : field ? t(`entrepreneurQuest.stages.${stage.id}.${field}`)
    : stage.id !== "choose-your-customer" ? title
    : ["kids", "families", "teens", "adults"].map(id => t(`entrepreneurQuest.customerCategories.${id}`)).join(" · ");
  return <BuilderScenePair quest="entrepreneur" stageId={stage.id} title={title}
    lines={[introduction, cue]} icons={[opening, action]}>{children}</BuilderScenePair>;
}
