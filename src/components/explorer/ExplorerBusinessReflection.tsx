"use client";

import {useTranslations} from "next-intl";
import type {Locale} from "@/i18n/config";
import {explorerBusinessReflection,type ExplorerReflectionStage} from "@/content/explorer-business-reflection";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import {Button} from "@/components/ui/Button";

type Props={stageId:ExplorerReflectionStage;locale:Locale;value:string;onChange:(value:string)=>void;onContinue:()=>void};

export function ExplorerBusinessReflection({stageId,locale,value,onChange,onContinue}:Props){
 const t=useTranslations();
 const copy=explorerBusinessReflection[locale];
 const choices=copy.choices[stageId];
 return <div data-explorer-reflection={stageId} className="mt-sm space-y-4">
  <div className="flex items-center justify-between gap-3"><p className="text-xl font-bold">{copy.instruction}</p><ReadAloudButton uiLocale={locale} text={copy.instruction}/></div>
  <div className="grid gap-3 sm:grid-cols-3">{choices.map(choice=><button key={choice.label} type="button" data-visual-choice aria-pressed={value===choice.label} onClick={()=>onChange(choice.label)} className="flex min-h-36 min-w-0 flex-col items-center justify-center gap-3 rounded-3xl border-4 border-white bg-white p-4 text-center text-lg font-bold shadow-md transition-transform hover:-translate-y-1 focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal aria-pressed:border-teal aria-pressed:bg-teal/10 motion-reduce:transform-none"><span aria-hidden="true" className="text-6xl">{choice.icon}</span><span>{choice.label}</span></button>)}</div>
  <Button data-explorer-reflection-continue variant="quest-primary" className="w-full" disabled={!value} onClick={onContinue}>{t("entrepreneurQuest.saveAndContinueButton")}</Button>
 </div>;
}
