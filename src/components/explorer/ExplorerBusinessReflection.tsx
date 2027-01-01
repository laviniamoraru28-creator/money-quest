"use client";

import {useTranslations} from "next-intl";
import {REGIONAL_LOCALES,type Locale} from "@/i18n/config";
import {explorerBusinessReflection,localizeExplorerReflectionChoice,type ExplorerReflectionStage} from "@/content/explorer-business-reflection";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import {Button} from "@/components/ui/Button";

type Props={stageId:ExplorerReflectionStage;locale:Locale;value:string;onChange:(value:string)=>void;onContinue:()=>void};

export function ExplorerBusinessReflection({stageId,locale,value,onChange,onContinue}:Props){
 const t=useTranslations();
 const copy=explorerBusinessReflection[locale];
 const choices=copy.choices[stageId];
 // Only narrate catalogue labels. Saved text may come from an older free-text task.
 const selected=localizeExplorerReflectionChoice(value,locale,stageId);
 const prompt=t(`entrepreneurQuest.stages.${stageId}.fieldLabel`);
 const narration=selected?[prompt,selected.label,t("entrepreneurQuest.saveAndContinueButton")]:
  [prompt,copy.instruction,...choices.map(choice=>choice.label)];
 return <div data-explorer-reflection={stageId} className="mt-sm space-y-4 [overflow-wrap:anywhere]">
  <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-xl font-bold">{copy.instruction}</p><ReadAloudButton uiLocale={REGIONAL_LOCALES[locale]} text={narration.join(". ")}/></div>
  <div className="grid gap-3 sm:grid-cols-3">{choices.map(choice=><button key={choice.label} type="button" data-visual-choice aria-pressed={selected===choice} onClick={()=>onChange(choice.label)} className="flex min-h-36 min-w-0 flex-col items-center justify-center gap-3 rounded-3xl border-4 border-white bg-white p-4 text-center text-lg font-bold shadow-md focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal aria-pressed:border-teal aria-pressed:bg-teal/10"><span aria-hidden="true" className="text-[clamp(2rem,10vw,3.5rem)] leading-tight">{choice.icon}{selected===choice?" ✓":""}</span><span>{choice.label}</span></button>)}</div>
  <span className="sr-only" role="status">{selected?.label}</span>
  <Button data-explorer-reflection-continue variant="quest-primary" className="w-full" disabled={!value} onClick={onContinue}>{t("entrepreneurQuest.saveAndContinueButton")}</Button>
 </div>;
}
