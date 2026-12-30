import { BUSINESS_CATEGORIES, type BusinessCategoryId } from "./businesses";

export function explorerBusinessCategory(value: string | null): BusinessCategoryId | undefined {
  return BUSINESS_CATEGORIES.find(category => category.id === value)?.id;
}

export function explorerBusinessResumeHref(activityId: string): string | undefined {
  const prefix = "business:";
  if (!activityId.startsWith(prefix)) return undefined;
  const category = explorerBusinessCategory(activityId.slice(prefix.length));
  return category ? `/entrepreneur-quest/businesses?shop=${category}` : undefined;
}
