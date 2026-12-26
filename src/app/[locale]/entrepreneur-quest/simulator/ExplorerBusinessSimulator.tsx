"use client";

import {useState} from "react";
import {useTranslations} from "next-intl";
import {Link} from "@/i18n/navigation";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import {explorerSpeechLang} from "@/lib/explorer/speech-lang";
import {formatCurrency} from "@/lib/currency/format";
import {EQ_STARTING_MONEY_MINOR_UNITS} from "@/content/entrepreneur-quest/structures";
import type {SimulatorInput, SimulatorRun} from "@/lib/entrepreneur-quest/state";

const TOKENS = 5;
const TOKEN_VALUE = EQ_STARTING_MONEY_MINOR_UNITS / TOKENS;
const CATEGORIES = [
  {id:"materials", label:"categoryMaterials", icon:"🧺"},
  {id:"advertising", label:"categoryAdvertising", icon:"🪧"},
] as const;

export function ExplorerBusinessSimulator({locale, currencyCode, run}: {
  locale: string;
  currencyCode: string;
  run: (input:SimulatorInput) => SimulatorRun;
}) {
  const t = useTranslations("entrepreneurQuest.simulator");
  const quest = useTranslations("entrepreneurQuest");
  const a11y = useTranslations("a11y");
  const [plan,setPlan] = useState({materials:0,advertising:0});
  const [result,setResult] = useState<SimulatorRun | null>(null);
  const reserve = TOKENS-plan.materials-plan.advertising;
  const money = (amount: number) => formatCurrency(amount,currencyCode,locale);

  function simulate() {
    setResult(run({
      materialsMinorUnits:plan.materials*TOKEN_VALUE,
      packagingMinorUnits:0,
      advertisingMinorUnits:plan.advertising*TOKEN_VALUE,
      savedAsideMinorUnits:reserve*TOKEN_VALUE,
    }));
  }

  return (
    <section data-explorer-simulator className="mt-sm grid gap-sm text-center" aria-label={t("title")}>
      <div className="flex justify-center">
        <ReadAloudButton text={`${t("categoryMaterials")}. ${t("categoryAdvertising")}. ${t("categorySavedAside")}.`} uiLocale={explorerSpeechLang()} />
      </div>
      <div role="status" data-sim-reserve={reserve} className="rounded-2xl bg-white p-xs text-xl font-bold">
        <span className="sr-only">{t("categorySavedAside")}: </span><span aria-hidden="true">👛 {"🪙".repeat(reserve)} </span>{money(reserve*TOKEN_VALUE)}
      </div>
      <div className="grid grid-cols-2 gap-xs">
        {CATEGORIES.map(({id,label,icon}) => (
          <div key={id} className="grid min-w-0 gap-2xs rounded-2xl bg-white p-xs">
            <div aria-hidden="true" className="text-3xl">{icon}</div>
            <div className="font-bold" data-sim-allocation={id}>
              <span className="sr-only">{t(label)}: </span>{money(plan[id]*TOKEN_VALUE)}
            </div>
            <div className="grid grid-cols-2 gap-2xs">
              <button type="button" data-sim-remove={id} disabled={plan[id] === 0} aria-label={a11y("decreaseCategory",{category:t(label)})}
                onClick={() => {setPlan(current => ({...current,[id]:Math.max(0,current[id]-1)}));setResult(null);}}
                className="min-h-14 rounded-xl border-2 border-teal bg-white text-2xl disabled:opacity-50">−</button>
              <button type="button" data-sim-add={id} disabled={reserve === 0} aria-label={a11y("increaseCategory",{category:t(label)})}
                onClick={() => {setPlan(current => current.materials+current.advertising >= TOKENS ? current : {...current,[id]:current[id]+1});setResult(null);}}
                className="min-h-14 rounded-xl border-2 border-teal bg-white text-2xl disabled:opacity-50">+</button>
            </div>
          </div>
        ))}
      </div>
      <button type="button" data-sim-run aria-label={t("seeResultButton")} onClick={simulate} disabled={plan.materials === 0 || result !== null}
        className="min-h-16 rounded-2xl border-2 border-teal bg-white text-3xl disabled:opacity-50"><span aria-hidden="true">🏪 →</span></button>
      {result && (
        <div data-sim-result role="status" className="grid grid-cols-2 gap-xs rounded-2xl bg-white p-xs text-xl font-bold">
          <span data-sim-made={result.unitsMade}><span aria-hidden="true">🧺 {result.unitsMade}</span><span className="sr-only">{t("unitsMadeLabel",{count:result.unitsMade})}</span></span>
          <span data-sim-sold={result.unitsSold}><span aria-hidden="true">🛍️ {result.unitsSold}</span><span className="sr-only">{t("unitsSoldLabel",{count:result.unitsSold})}</span></span>
          <span><span aria-hidden="true">🪙 </span><span className="sr-only">{t("profitLabel")}: </span>{money(result.profitMinorUnits)}</span>
          <span><span aria-hidden="true">👛 </span><span className="sr-only">{t("remainingLabel")}: </span>{money(result.remainingMoneyMinorUnits)}</span>
        </div>
      )}
      {result && <Link href="/entrepreneur-quest/build" aria-label={quest("continueButton")}
        className="grid min-h-16 place-items-center rounded-2xl border-2 border-teal bg-white text-3xl"><span aria-hidden="true">→</span></Link>}
    </section>
  );
}
