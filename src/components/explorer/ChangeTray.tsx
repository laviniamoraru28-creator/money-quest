"use client";

import {useState} from "react";
import {useTranslations} from "next-intl";
import {LearningCash,teachingCash} from "./LearningCash";
import {useLocalProgress} from "@/lib/local-progress/use-local-progress";
import {useAccessibilityPrefs} from "@/lib/accessibility/use-accessibility-preferences";
import {REGIONAL_LOCALES,type Locale} from "@/i18n/config";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import {learningAmount} from "@/lib/currency/learning-currency";

export function ChangeTray({locale,onComplete}:{locale:Locale;onComplete:()=>void}) {
  const t=useTranslations("changeTray");
  const {state:{currencyCode}}=useLocalProgress();
  const {reducedMotion,focusMode}=useAccessibilityPrefs();
  const [round,setRound]=useState(0);
  const [coins,setCoins]=useState<number[]>([]);
  const [hint,setHint]=useState<"more"|"less"|null>(null);
  const paid=round===0?3:5, price=round===0?2:3;
  const unit=(teachingCash[currencyCode]??teachingCash.GBP!).coin;
  const amount=(count:number)=>learningAmount(count*unit,locale,currencyCode);
  function check(){
    if(coins.length!==paid-price){setHint(coins.length<paid-price?"more":"less");return;}
    if(round===1){onComplete();return;}
    setRound(1);setHint(null);setCoins([]);
  }
  return <section data-change-tray={round} className="space-y-3 rounded-3xl border-2 border-teal bg-cream p-4 text-ink">
    <h2 className="text-xl font-bold">{t("title")}</h2>
    <ReadAloudButton text={t(hint??"title")} uiLocale={REGIONAL_LOCALES[locale]}/>
    <div aria-live="polite" aria-atomic="true" className="grid grid-cols-2 gap-2">{(["paid","price"] as const).map((key)=>{
      const count=key==="paid"?paid:price;
      return <div key={key} className="rounded-xl bg-white p-2 text-center"><span>{key==="paid"?"✋":"🏷"} {t(key)}</span>
        <strong className="block">{amount(count)}</strong><span aria-hidden="true" className="inline-flex flex-wrap gap-1">
          {Array.from({length:count},(_,id)=><i key={id} className="h-4 w-4 rounded-full border border-amber-800 bg-amber-300"/>)}</span></div>;
    })}</div>
    <div aria-hidden="true" className="flex items-center justify-center gap-4"><span className={!reducedMotion&&!focusMode?"tray-demo":""}><LearningCash kind="coin" size={32}/></span> → ✋</div>
    <div className="flex flex-wrap justify-center gap-2">{Array.from({length:paid},(_,id)=>{
      const moved=coins.includes(id);
      return <button key={id} type="button" data-coin={id} aria-pressed={moved} aria-label={t(moved?"remove":"add",{amount:amount(1)})}
        className="min-h-14 min-w-14 rounded-xl border-2 border-teal bg-white p-1 aria-pressed:border-dashed"
        onClick={()=>{setHint(null);setCoins(moved?coins.filter(x=>x!==id):[...coins,id]);}}>
        {moved?"✓":<LearningCash kind="coin" size={44}/>}</button>;
    })}</div>
    <div aria-live="polite" className="flex min-h-16 flex-wrap items-center justify-center gap-2 rounded-xl border-2 border-dashed border-teal bg-white">✋ {coins.map(id=><LearningCash key={id} kind="coin" size={30}/>)} <strong>{amount(coins.length)}</strong></div>
    <div role="status">{hint && <><b aria-hidden="true">{hint==="more"?"+":"−"} 🪙</b> {t(hint)}</>}</div>
    <button type="button" data-submit-change onClick={check} aria-label={t("check")} className="min-h-12 w-full rounded-xl bg-teal text-white">✓</button>
    <style jsx>{`@keyframes slideCoin {from {transform:translateX(-12px)} to {transform:translateX(12px)}} @media(prefers-reduced-motion:no-preference){.tray-demo{animation:slideCoin 1s ease-in-out 2 alternate}}`}</style>
  </section>;
}
