"use client";

import {useState} from "react";
import {useTranslations} from "next-intl";
import {useTapOrDrag} from "@/lib/explorer/use-tap-or-drag";
import {useAccessibilityPrefs} from "@/lib/accessibility/use-accessibility-preferences";
import {REGIONAL_LOCALES,type Locale} from "@/i18n/config";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";

const stops=[
  {country:"GB",flag:"🇬🇧",code:"GBP",mark:"£",label:"pound"},
  {country:"RO",flag:"🇷🇴",code:"RON",mark:"lei",label:"leu"},
  {country:"FR",flag:"🇫🇷",code:"EUR",mark:"€"},
  {country:"US",flag:"🇺🇸",code:"USD",mark:"$"},
  {country:"CH",flag:"🇨🇭",code:"CHF",mark:"Fr."},
  {country:"JP",flag:"🇯🇵",code:"JPY",mark:"¥",label:"yen"},
] as const;
type Code=typeof stops[number]["code"];
export function TravelPurse({locale,onComplete}:{locale:Locale;onComplete:()=>void}){
  const t=useTranslations("travelPurse");
  const countries=new Intl.DisplayNames([locale],{type:"region"});
  const currencies=new Intl.DisplayNames([locale],{type:"currency"});
  const [index,setIndex]=useState(0);
  const [packed,setPacked]=useState(false);
  const [retry,setRetry]=useState(false);
  const {selected,setSelected,dragSource,dropTarget}=useTapOrDrag<Code>();
  const {reducedMotion,focusMode}=useAccessibilityPrefs();
  const stop=stops[index]!;
  const instruction=t(retry?"retry":"pack",{country:countries.of(stop.country)??stop.country,currency:currencies.of(stop.code)??stop.code});
  function place(code:Code|null){
    if(!code||packed)return;
    if(code!==stop.code){setRetry(true);return;}
    setPacked(true);setRetry(false);setSelected(null);
  }
  const [finished,setFinished]=useState(false);
  function travel(){
    if(!packed||finished)return;
    if(index===stops.length-1){setFinished(true);onComplete();return;}
    setIndex(index+1);setPacked(false);
  }
  return <section data-travel-purse={stop.code} className="space-y-3 rounded-3xl border-2 border-teal bg-cream p-4 text-center text-ink">
    <h2 className="text-xl font-bold">{stop.flag} {countries.of(stop.country)??stop.country}</h2>
    <ReadAloudButton text={instruction} uiLocale={REGIONAL_LOCALES[locale]}/>
    <div aria-hidden="true" className="flex items-center justify-center gap-3 text-3xl"><b className={!focusMode&&!reducedMotion?"travel-demo":""}>{stop.mark}</b> → 🧳 {stop.flag}</div>
    <div className="flex flex-wrap justify-center gap-2">{[stops[(index+2)%stops.length]!,stop,stops[(index+4)%stops.length]!].sort((a,b)=>a.code.localeCompare(b.code)).map(item=><button type="button" key={item.code} data-travel-cash={item.code} aria-label={(currencies.of(item.code)??item.code)+" "+item.code}
      aria-pressed={selected===item.code} disabled={packed} {...dragSource(item.code)} onClick={()=>{setSelected(item.code);setRetry(false);}}
      className="min-h-16 min-w-16 rounded-xl border-2 border-teal bg-white px-2 text-2xl font-bold aria-pressed:ring-4 aria-pressed:ring-teal">{item.mark}<small className="block text-xs">{item.code}</small></button>)}</div>
    <button data-travel-place type="button" {...dropTarget(place)} onClick={()=>place(selected)} aria-label={instruction} className="min-h-24 w-full rounded-2xl border-2 border-dashed border-teal bg-white text-3xl">🧳 {packed?stop.mark:"＋"}</button>
    <p role="status">{retry && <>{t("retry",{country:countries.of(stop.country)??stop.country,currency:currencies.of(stop.code)??stop.code})} ↻</>}</p>
    {packed && <button data-travel-go type="button" disabled={finished} onClick={travel} aria-label={t("go",{country:countries.of(stop.country)??stop.country})} className="min-h-14 w-full rounded-xl bg-teal text-2xl text-white">✈ {stop.flag} {finished?"✓":"→"}</button>}
    <style jsx>{`@keyframes travel-money {from{transform:translateX(-12px)}to{transform:translateX(12px)}} @media(prefers-reduced-motion:no-preference){.travel-demo{animation:travel-money 1s ease-in-out 2 alternate}}`}</style>
  </section>;
}
