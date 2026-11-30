"use client";

import Image from "next/image";
import {useEffect, useRef, useState} from "react";
import {useTranslations} from "next-intl";
import {AdventureAvatar} from "@/components/AdventureAvatar";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import {learningAmount} from "@/lib/currency/learning-currency";
import {REGIONAL_LOCALES,type Locale} from "@/i18n/config";

type Step = "product" | "instrument" | "terminal" | "receipt";
type Instrument = "card" | "phone";

function Units({count}: {count:number}) {
  return <span aria-hidden="true" className="inline-flex gap-1">{Array.from({length:count},(_,i)=>
    <span key={i} className="h-3 w-3 rounded-sm border border-current bg-current"/>)}</span>;
}

function Crystals({count}: {count:number}) {
  return <span className="flex flex-wrap justify-center">{Array.from({length:count},(_,i)=>
    <Image key={i} alt="" src="/cinematic/rewards/crystal.webp" width={48} height={48} className="h-10 w-10 object-contain"/>)}</span>;
}

export function CrystalShop({locale,currency,onComplete}: {locale:Locale;currency:string;onComplete:()=>void}) {
  const t=useTranslations("crystalShop");
  const [balance,setBalance]=useState(4);
  const [step,setStep]=useState<Step>("product");
  const [method,setMethod]=useState<Instrument>("card");
  const [retry,setRetry]=useState(false);
  const heading=useRef<HTMLHeadingElement>(null);
  const initial=useRef(true);
  useEffect(()=>{
    if (!initial.current) heading.current?.focus({preventScroll:true});
    initial.current=false;
  },[step]);
  const price=balance===4 ? 2 : 1;
  const format=(value:number)=>learningAmount(value,locale,currency);
  const prompt=t(retry?"retry":step==="product" && balance===2?"budget":step);
  function pick(count:number) {
    if(count>balance) {setRetry(true);return;}
    setRetry(false);
    setStep("instrument");
  }
  function pay() {
    if(step!=="terminal") return;
    setBalance(balance-price);
    if(balance===4) setStep("product");
    else {setStep("receipt");onComplete();}
  }
  const button="min-h-16 rounded-2xl border-2 border-teal bg-white p-3 text-ink focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal";
  return <section data-crystal-shop={step} className="mx-auto max-w-md space-y-3 rounded-3xl border-2 border-teal bg-cream p-4 text-ink shadow-md">
    <header className="flex items-center justify-between gap-2"><h1 className="font-display text-xl">{t("title")}</h1><AdventureAvatar size={48}/></header>
    <div className="rounded-xl bg-slate-800 p-3 text-white" aria-live="polite">
      <div>{t("account")}</div><div className="flex items-center gap-3 text-2xl font-bold"><span data-bank>{format(balance)}</span><Units count={balance}/></div>
      {step==="terminal" && <div className="mt-1 flex flex-wrap items-center gap-2 border-t pt-1">− {format(price)} → {format(balance-price)} <Units count={balance-price}/></div>}
    </div>
    <h2 ref={heading} tabIndex={-1} className="text-lg font-bold">{prompt}</h2>
    <ReadAloudButton text={prompt} uiLocale={REGIONAL_LOCALES[locale]}/>
    {step==="product" && <div className="flex gap-2">{(balance===4?[2]:[3,1]).map(count=>
      <button type="button" key={count} className={button+" min-w-0 flex-1"} data-product={count} aria-label={t("item",{count,price:format(count)})} onClick={()=>pick(count)}>
        <Crystals count={count}/><strong>{format(count)}</strong><div><Units count={count}/></div>
      </button>)}</div>}
    {retry && <div role="status" className="flex items-center justify-center gap-2"><Units count={balance}/> &lt; <Units count={3}/></div>}
    {step==="instrument" && <div className="grid grid-cols-2 gap-2">{(["card","phone"] as const).map(id=>
      <button type="button" key={id} data-method={id} className={button} aria-label={t(id)} onClick={()=>{setMethod(id);setStep("terminal");}}>
        <Image src={`/images/money-quest/money/${id}.webp`} alt="" width={100} height={88} className="h-20 w-full object-contain"/>
      </button>)}</div>}
    {step==="terminal" && <button type="button" data-terminal className={button+" flex w-full items-center justify-around gap-2"} onClick={pay} aria-label={prompt}>
      <Image src={`/images/money-quest/money/${method}.webp`} alt="" width={80} height={80} className="h-16 w-20 object-contain"/>
      <span aria-hidden="true">→</span><span aria-hidden="true" className="grid gap-2 rounded-xl border-4 border-slate-700 bg-slate-800 p-2"><span className="rounded bg-emerald-100 px-1">))) {format(price)}</span>
      <span className="grid grid-cols-3 gap-1">{Array.from({length:9},(_,i)=><i key={i} className="h-2 rounded bg-white"/>)}</span></span>
    </button>}
    {step==="receipt" && <div className="flex items-center justify-center gap-2 rounded-xl bg-white p-3">✓ <Crystals count={3}/></div>}
  </section>;
}
