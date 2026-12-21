"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { ReadAloudButton } from "@/components/ui/ReadAloudButton";
import { explorerBusinessPath } from "@/content/explorer-business-path";
import type { Locale } from "@/i18n/config";
import { useExplorerBusinesses } from "@/lib/entrepreneur-quest/use-explorer-businesses";
import type { BusinessCategoryId } from "@/lib/entrepreneur-quest/businesses";

export function ExplorerBusinessPath({ locale }: { locale: Locale }) {
  const copy = explorerBusinessPath[locale];
  const { state, isLoaded, createBusiness } = useExplorerBusinesses();
  const [selectedId, setSelectedId] = useState<BusinessCategoryId | null>(null);

  if (!isLoaded) return null;

  const createdCount = copy.shops.filter((shop) => state.businesses[shop.id]).length;
  const selected = copy.shops.find((shop) => shop.id === selectedId) ?? null;

  function chooseShop(shopId: BusinessCategoryId, name: string) {
    if (!state.businesses[shopId]) createBusiness(shopId, name);
    setSelectedId(shopId);
  }

  return (
    <Card
      variant="activity"
      className="mt-md overflow-hidden"
      data-explorer-business-path
      data-created-count={createdCount}
    >
      <div className="flex flex-wrap items-center justify-between gap-xs">
        <p className="font-display text-lg font-bold text-teal-text">{copy.instruction}</p>
        <ReadAloudButton text={`${copy.instruction}. ${copy.shops.map((shop) => shop.name).join(", ")}.`} uiLocale={locale} />
      </div>

      <div className="mt-sm grid grid-cols-2 gap-xs sm:grid-cols-5" role="group" aria-label={copy.instruction}>
        {copy.shops.map((shop) => {
          const exists = Boolean(state.businesses[shop.id]);
          const isSelected = selectedId === shop.id;
          return (
            <button
              key={shop.id}
              type="button"
              data-explorer-business-card={shop.id}
              data-created={exists ? "true" : "false"}
              aria-pressed={isSelected}
              aria-label={`${shop.name}${exists ? `, ${copy.ready}` : ""}`}
              onClick={() => chooseShop(shop.id, shop.name)}
              className={[
                "relative flex min-h-[112px] min-w-0 flex-col items-center justify-center gap-2xs rounded-xl border-2 px-2xs py-xs text-center focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-teal",
                "motion-safe:transition motion-safe:duration-quick",
                isSelected ? "border-teal bg-teal/10 shadow-floating" : exists ? "border-success/50 bg-success/10" : "border-ink/10 bg-white hover:border-teal/50",
              ].join(" ")}
            >
              {exists && <span aria-hidden="true" className="absolute right-2 top-1 text-success-text">✓</span>}
              <span aria-hidden="true" className="text-4xl leading-none">{shop.icon}</span>
              <span className="w-full break-words text-sm font-semibold leading-tight text-ink">{shop.name}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-sm flex items-center justify-center gap-2xs" aria-hidden="true">
        {copy.shops.map((shop) => <span key={shop.id} className={`h-3 w-3 rounded-full ${state.businesses[shop.id] ? "bg-success" : "bg-ink/15"}`} />)}
      </div>

      {selected && (
        <div
          className="mt-sm flex min-h-[96px] items-center justify-center gap-md rounded-xl border border-teal/20 bg-white p-sm"
          data-explorer-business-preview={selected.id}
          aria-label={selected.name}
        >
          <span aria-hidden="true" className="text-5xl">{selected.icon}</span>
          <span aria-hidden="true" className="text-3xl">{selected.productIcons[0]}</span>
          <span aria-hidden="true" className="text-3xl">{selected.productIcons[1]}</span>
        </div>
      )}
    </Card>
  );
}
