"use client";

import {useState} from "react";
import {useTranslations} from "next-intl";
import {needsWantsLessonCopy} from "@/content/explorer-needs-wants-lesson";
import {REGIONAL_LOCALES,type Locale} from "@/i18n/config";
import {learningAmount} from "@/lib/currency/learning-currency";
import {useLocalProgress} from "@/lib/local-progress/use-local-progress";
import {useAccessibilityPrefs} from "@/lib/accessibility/use-accessibility-preferences";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import {ExplorerPicture} from "./ExplorerPicture";

const foods=[
  {id:"food",icon:"🍎",price:2},{id:"water",icon:"💧",price:1},
  {id:"toyCar",icon:"🚗",price:4},{id:"candy",icon:"🍬",price:1},
] as const;
type Item=typeof foods[number];

export function PicnicBasket({locale,onComplete}:{locale:Locale;onComplete:()=>void}) {
  const t=useTranslations("picnic");
  const names=needsWantsLessonCopy[locale];
  const {state:{currencyCode}}=useLocalProgress();
  const {focusMode,reducedMotion}=useAccessibilityPrefs();
  const [packed,setPacked]=useState<Item["id"][]>([]);
  const [hint,setHint]=useState<"budget"|"essentials"|null>(null);
  const [finished,setFinished]=useState(false);
  const total=foods.reduce((sum,item)=>sum+(packed.includes(item.id)?item.price:0),0);
  const remaining=4-total;
  const money=(value:number)=>learningAmount(value,locale,currencyCode);
  function move(item:Item) {
    if(finished)return;
    setHint(null);
    if(packed.includes(item.id)){setPacked(packed.filter(id=>id!==item.id));return;}
    if(item.price>remaining){setHint("budget");return;}
    setPacked([...packed,item.id]);
  }
  function leave() {
    if(finished)return;
    if(!packed.includes("food")||!packed.includes("water")){setHint("essentials");return;}
    setHint(null);setFinished(true);onComplete();
  }
  return <section data-picnic className="space-y-3 rounded-3xl border-2 border-teal bg-cream p-4 text-center text-ink">
    <h2 className="text-xl font-bold">{t("title")}</h2>
    <ReadAloudButton text={t(hint??"instruction")} uiLocale={REGIONAL_LOCALES[locale]}/>
    <div aria-hidden="true" className="flex items-center justify-center gap-3 text-3xl">
      <span className={!focusMode&&!reducedMotion?"picnic-demo":""}>🍎 💧</span> → 🧺
    </div>
    <div aria-live="polite" className="rounded-xl bg-slate-800 p-2 font-bold text-white">{t("left")} · {money(remaining)}</div>
    <div className="grid grid-cols-2 gap-2">{foods.map(item=><button type="button" key={item.id} data-pack={item.id}
      aria-label={names[item.id]+" · "+money(item.price)} aria-pressed={packed.includes(item.id)} disabled={finished}
      className="flex min-h-20 flex-col items-center justify-center rounded-xl border-2 border-teal bg-white p-2 aria-pressed:bg-teal/10" onClick={()=>move(item)}>
      <ExplorerPicture symbol={item.icon} size={40}/><span>{money(item.price)} {packed.includes(item.id)?"✓":""}</span>
    </button>)}</div>
    <div aria-label={t("title")} className="flex min-h-16 flex-wrap items-center justify-center gap-2 rounded-xl border-2 border-dashed border-teal bg-white">
      <span aria-hidden="true">🧺</span>{foods.filter(item=>packed.includes(item.id)).map(item=><ExplorerPicture key={item.id} symbol={item.icon} size={32}/>)}
    </div>
    <p role="status">{hint && t(hint)} {hint==="essentials" && <span aria-hidden="true">{packed.includes("food")?"":"🍎"} {packed.includes("water")?"":"💧"}</span>}</p>
    <button type="button" data-picnic-go disabled={finished} aria-label={t("go")} onClick={leave} className="min-h-12 w-full rounded-xl bg-teal text-2xl text-white">🧺 → ☀</button>
    <style jsx>{`@keyframes packItem {from{transform:translateX(-10px)} to{transform:translateX(12px)}} @media(prefers-reduced-motion:no-preference){.picnic-demo{animation:packItem 1s ease-in-out 2 alternate}}`}</style>
  </section>;
}
