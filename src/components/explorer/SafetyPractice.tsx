"use client";

import {useState} from "react";
import {useTranslations} from "next-intl";
import {REGIONAL_LOCALES,type Locale} from "@/i18n/config";
import {useTapOrDrag} from "@/lib/explorer/use-tap-or-drag";
import {useAccessibilityPrefs} from "@/lib/accessibility/use-accessibility-preferences";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import {ExplorerPicture} from "./ExplorerPicture";
import {moneyBasicsLessonCopy} from "@/content/explorer-money-basics-lesson";

type ObjectId="cash"|"card";
export function SafetyPractice({locale,onComplete}:{locale:Locale;onComplete:()=>void}){
  const t=useTranslations("safetyPractice"), cashNames=moneyBasicsLessonCopy[locale];
  const {focusMode,reducedMotion}=useAccessibilityPrefs();
  const [stored,setStored]=useState<ObjectId[]>([]);
  const [covered,setCovered]=useState(false);
  const [closed,setClosed]=useState(false);
  const [finished,setFinished]=useState(false);
  const [warning,setWarning]=useState(false);
  const {selected,setSelected,dragSource,dropTarget}=useTapOrDrag<ObjectId>();
  const stage=stored.length<2?"store":!covered?"cover":!closed?"close":!finished?"help":"done";
  function store(id:ObjectId|null){
    if((id!=="cash"&&id!=="card")||stored.includes(id))return;
    setStored([...stored,id]);setSelected(null);
  }
  const icon=(id:ObjectId)=>id==="cash"?"🪙":"💳";
  const control="min-h-16 min-w-16 rounded-2xl border-2 border-teal bg-white px-3 py-2 text-3xl";
  return <section data-safety={stage} className="space-y-3 rounded-3xl border-2 border-teal bg-cream p-4 text-center text-ink">
    <h2 className="text-lg font-bold">{t(stage)}</h2>
    <ReadAloudButton text={t(warning?"retry":stage)} uiLocale={REGIONAL_LOCALES[locale]}/>
    {stage==="store" && <>
      <div aria-hidden="true" className="text-3xl"><span className={!focusMode&&!reducedMotion?"demo":""}>🪙</span> → 🔒</div>
      <div className="flex justify-center gap-2">{(["cash","card"] as const).filter(id=>!stored.includes(id)).map(id=>
        <button type="button" key={id} data-safety-object={id} className={control+" aria-pressed:ring-4 aria-pressed:ring-teal"} aria-label={id==="cash"?cashNames.coin:cashNames.card}
          aria-pressed={selected===id} {...dragSource(id)} onClick={()=>setSelected(id)}><ExplorerPicture symbol={icon(id)}/></button>)}</div>
      <button type="button" data-safe className={control+" flex w-full items-center justify-center gap-2"} {...dropTarget(store)} onClick={()=>store(selected)} aria-label={t("store")}>
        🔒 {stored.map(id=><ExplorerPicture key={id} symbol={icon(id)} size={32}/>)}</button>
    </>}
    {stage==="cover" && <button type="button" data-cover aria-label={t("cover")} className={control+" w-full"} onClick={()=>setCovered(true)}>✋ → <span className="font-mono">1 2 3 4</span></button>}
    {stage==="close" && <div className="rounded-2xl border-4 border-slate-700 bg-white p-3">
      <div aria-hidden="true" className="mb-3 text-xl">✋ ••••</div>
      <div className="flex items-center justify-between rounded-xl bg-amber-100 p-2"><span aria-hidden="true" className="text-3xl">🎁 → 💳 ?</span>
        <button type="button" data-dismiss aria-label={t("close")} className={control} onClick={()=>{setWarning(false);setClosed(true);}}>×</button></div>
      <button type="button" data-offer aria-label={t("offer")} className={control+" mt-2"} onClick={()=>setWarning(true)}>🎁</button>
      <p role="status">{warning && t("retry")}</p>
    </div>}
    {stage==="help" && <button type="button" data-ask aria-label={t("help")} className={control+" w-full"} onClick={()=>{setFinished(true);onComplete();}}>📱 → 🧑</button>}
    {finished && <div role="status" className="text-4xl">🛡️ ✓</div>}
    <style jsx>{`@keyframes safe-store{from{transform:translateX(-10px)}to{transform:translateX(12px)}} @media(prefers-reduced-motion:no-preference){.demo{display:inline-block;animation:safe-store 1s ease-in-out 2 alternate}}`}</style>
  </section>;
}
