"use client";

import {useTranslations} from "next-intl";
import {REGIONAL_LOCALES,type Locale} from "@/i18n/config";
import {explorerPitchReflection} from "@/content/explorer-pitch-reflection";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import {Button} from "@/components/ui/Button";

type Props={locale:Locale;whyChooseUs:string;nextStep:string;onChangeWhyChooseUs:(value:string)=>void;onChangeNextStep:(value:string)=>void;onFinish:()=>void};

/** Explorer-safe replacement for the final pitch stage's two mandatory
 * free-text fields - same no-typing, tap-a-picture pattern as
 * ExplorerBusinessReflection, just covering two fields in one stage
 * instead of one. Saved values are the chosen catalogue label, same
 * as every other Explorer reflection stage, so the pitch page's plain
 * text display needs no change. */
export function ExplorerPitchReflection({locale,whyChooseUs,nextStep,onChangeWhyChooseUs,onChangeNextStep,onFinish}:Props){
 const t=useTranslations();
 const copy=explorerPitchReflection[locale];
 // Only narrate catalogue labels. Saved text may come from an older free-text task.
 const selectedWhy=copy.whyChooseUs.find(choice=>choice.label===whyChooseUs);
 const selectedNext=copy.nextStep.find(choice=>choice.label===nextStep);
 const narration=[copy.whyChooseUsLabel,selectedWhy?selectedWhy.label:copy.instruction,...(selectedWhy?[]:copy.whyChooseUs.map(choice=>choice.label)),
  copy.nextStepLabel,selectedNext?selectedNext.label:copy.instruction,...(selectedNext?[]:copy.nextStep.map(choice=>choice.label))];
 return <div data-explorer-reflection="create-your-final-pitch" className="mt-sm space-y-6 [overflow-wrap:anywhere]">
  <div className="flex flex-wrap items-center justify-between gap-3">
   <p className="text-xl font-bold">{copy.whyChooseUsLabel}</p>
   <ReadAloudButton uiLocale={REGIONAL_LOCALES[locale]} text={narration.join(". ")}/>
  </div>
  <div data-explorer-pitch-group="why-choose-us" className="grid gap-3 sm:grid-cols-3">
   {copy.whyChooseUs.map(choice=><button key={choice.label} type="button" data-visual-choice aria-pressed={whyChooseUs===choice.label} onClick={()=>onChangeWhyChooseUs(choice.label)} className="flex min-h-36 min-w-0 flex-col items-center justify-center gap-3 rounded-3xl border-4 border-white bg-white p-4 text-center text-lg font-bold shadow-md focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal aria-pressed:border-teal aria-pressed:bg-teal/10"><span aria-hidden="true" className="text-[clamp(2rem,10vw,3.5rem)] leading-tight">{choice.icon}{whyChooseUs===choice.label?" ✓":""}</span><span>{choice.label}</span></button>)}
  </div>

  <p className="text-xl font-bold">{copy.nextStepLabel}</p>
  <div data-explorer-pitch-group="next-step" className="grid gap-3 sm:grid-cols-3">
   {copy.nextStep.map(choice=><button key={choice.label} type="button" data-visual-choice aria-pressed={nextStep===choice.label} onClick={()=>onChangeNextStep(choice.label)} className="flex min-h-36 min-w-0 flex-col items-center justify-center gap-3 rounded-3xl border-4 border-white bg-white p-4 text-center text-lg font-bold shadow-md focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal aria-pressed:border-teal aria-pressed:bg-teal/10"><span aria-hidden="true" className="text-[clamp(2rem,10vw,3.5rem)] leading-tight">{choice.icon}{nextStep===choice.label?" ✓":""}</span><span>{choice.label}</span></button>)}
  </div>

  <span className="sr-only" role="status">{selectedWhy?.label}{selectedNext?.label?` ${selectedNext.label}`:""}</span>
  <Button data-explorer-reflection-continue variant="quest-primary" className="w-full" disabled={!whyChooseUs||!nextStep} onClick={onFinish}>{t("entrepreneurQuest.stages.create-your-final-pitch.viewPitchButton")}</Button>
 </div>;
}
