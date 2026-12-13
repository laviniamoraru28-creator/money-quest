import type {BusinessCategoryId} from "@/lib/entrepreneur-quest/businesses";

export type ExplorerBusinessScenario = {
  id: BusinessCategoryId;
  target: string;
  practiceOptions: readonly string[];
  practiceOrder: readonly string[];
  customer: string;
  openingHour: "morning" | "day" | "evening";
  materialCostMinorUnits: number;
  defaultPriceMinorUnits: 200 | 300 | 400;
};

/**
 * Five deliberately different, offline Explorer shop challenges.
 * The symbols are the child-facing instructions; localized text is
 * supplied only as an accessible label and optional narration.
 */
export const EXPLORER_BUSINESS_SCENARIOS: Readonly<Record<BusinessCategoryId, ExplorerBusinessScenario>> = {
  lemonade: {
    id:"lemonade",
    target:"🥤",
    practiceOptions:["💧","🧊","🍋"],
    practiceOrder:["🍋","💧","🧊"],
    customer:"🥵",
    openingHour:"day",
    materialCostMinorUnits:100,
    defaultPriceMinorUnits:200,
  },
  bakery: {
    id:"bakery",
    target:"🧁🍒",
    practiceOptions:["🍒","🧁","🧂"],
    practiceOrder:["🧁","🍒"],
    customer:"🎂",
    openingHour:"morning",
    materialCostMinorUnits:200,
    defaultPriceMinorUnits:400,
  },
  flowers: {
    id:"flowers",
    target:"💐",
    practiceOptions:["🌿","🌹","🌼"],
    practiceOrder:["🌹","🌼","🌿"],
    customer:"🎁",
    openingHour:"day",
    materialCostMinorUnits:200,
    defaultPriceMinorUnits:300,
  },
  bracelets: {
    id:"bracelets",
    target:"🔵🟡🔵",
    practiceOptions:["🟡","🟣","🔵"],
    practiceOrder:["🔵","🟡","🔵"],
    customer:"🤝",
    openingHour:"evening",
    materialCostMinorUnits:100,
    defaultPriceMinorUnits:300,
  },
  produce: {
    id:"produce",
    target:"🧺",
    practiceOptions:["🥀","🥕","🍎"],
    practiceOrder:["🍎","🥕"],
    customer:"👨‍👩‍👧",
    openingHour:"morning",
    materialCostMinorUnits:200,
    defaultPriceMinorUnits:300,
  },
};

export const OPENING_HOURS = [
  {id:"morning",icon:"🌅"},
  {id:"day",icon:"☀️"},
  {id:"evening",icon:"🌙"},
] as const;
