"use client";

import {useState} from "react";
import {LearningCash,teachingCash} from "./LearningCash";
import {useLocalProgress} from "@/lib/local-progress/use-local-progress";
import {learningAmount} from "@/lib/currency/learning-currency";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import {savingExtraLessonCopy} from "@/content/explorer-saving-lesson-extra";
import {REGIONAL_LOCALES,type Locale} from "@/i18n/config";

export function SaveForLater({locale,onComplete}:{locale:Locale;onComplete:()=>void}) {
  const copy=savingExtraLessonCopy[locale];
  const {state:{currencyCode}}=useLocalProgress();
  const [saved,setSaved]=useState(0);
  const [spent,setSpent]=useState(0);
  const [selected,setSelected]=useState(false);
  const [finished,setFinished]=useState(false);
  const available=3-saved-spent;
  const unit=(teachingCash[currencyCode]??teachingCash.GBP!).coin;
  const value=(count:number)=>learningAmount(count*unit,locale,currencyCode);
  const button="min-h-16 min-w-16 rounded-xl border-2 border-teal bg-white p-3 text-2xl disabled:opacity-60";
  function place(bank:boolean) {
    if(!selected||available===0||finished)return;
    if(bank)setSaved(saved+1);else setSpent(spent+1);
    setSelected(false);
  }
  return <section data-saving-plan className="space-y-4 rounded-3xl border-2 border-teal bg-cream p-4 text-center">
    <h2 className="text-xl font-bold">🎯 🚲 {value(2)}</h2>
    <ReadAloudButton text={copy.saveChoice+". "+copy.bankChoice} uiLocale={REGIONAL_LOCALES[locale]}/>
    <div aria-hidden="true" className="flex items-center justify-center gap-2"><LearningCash kind="coin" size={32}/> → 🏦 → 🚲</div>
    <button type="button" data-saving-coin aria-pressed={selected} disabled={!available||finished} aria-label={copy.saveChoice}
      onClick={()=>setSelected(!selected)} className={button+" aria-pressed:ring-4 aria-pressed:ring-teal"}>
      <span className="flex flex-wrap justify-center gap-1">{Array.from({length:available},(_,i)=><LearningCash key={i} kind="coin" size={38}/>)}</span>{value(available)}
    </button>
    <div className="grid grid-cols-2 gap-2">
      <button type="button" data-saving-bank disabled={!selected||finished} aria-label={copy.bankChoice} onClick={()=>place(true)} className={button}>🏦 <strong className="block">{value(saved)}</strong></button>
      <button type="button" data-saving-spend disabled={!selected||finished} aria-label={copy.spendChoice} onClick={()=>place(false)} className={button}>🍬 <strong className="block">{value(1)}</strong></button>
    </div>
    <div role="status" className="min-h-12 text-xl">🏦 {value(saved)} / {value(2)} {spent>0 && <span aria-label={copy.spendChoice}> · {"🍬".repeat(spent)}</span>}</div>
    {saved>=2 && <button type="button" data-redeem disabled={finished} aria-label={copy.success} className={button} onClick={()=>{setSaved(saved-2);setFinished(true);onComplete();}}>🏦 → 🚲 ✓</button>}
    {finished && <span role="status">🚲 ✓</span>}
    {!finished && (spent>0||saved>0) && <button type="button" aria-label={copy.retry} className={button} onClick={()=>{setSaved(0);setSpent(0);setSelected(false);}}>↻</button>}
  </section>;
}
