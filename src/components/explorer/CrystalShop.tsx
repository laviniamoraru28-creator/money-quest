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
    <span key={i} className="relative h-14 w-9 overflow-hidden">
      <Image alt="" src="/cinematic/rewards/crystal.webp" width={80} height={80}
        className="absolute left-1/2 top-1/2 h-[4.5rem] w-[4.5rem] max-w-none -translate-x-1/2 -translate-y-1/2"/>
    </span>)}</span>;
}

function PaymentTool({method}: {method:Instrument}) {
  // Mask the reader already present in the original photograph. Only the
  // child's selected payment instrument travels to the terminal on screen.
  const card=method==="card";
  const outline=card
    ? "polygon(3% 35%, 49% 20%, 51% 21%, 61% 50%, 60% 52%, 17% 71%, 14% 70%)"
    : "polygon(9% 16%, 11% 12%, 18% 10%, 40% 13%, 44% 16%, 46% 81%, 43% 85%, 14% 87%, 9% 84%)";
  return <span aria-hidden="true" className="relative mx-auto block h-20 w-20 overflow-hidden">
    <Image src={`/images/money-quest/money/${method}.webp`} alt="" width={144} height={144}
      className="absolute max-w-none" style={{width:card?132:100,height:card?132:100,left:card?-3:12,top:card?-21:-9,clipPath:outline}}/>
  </span>;
}

export function CrystalShop({locale,currency,onComplete}: {locale:Locale;currency:string;onComplete:()=>void}) {
  const t=useTranslations("crystalShop");
  const common=useTranslations("common");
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
  const paymentSummary = step === "terminal"
    ? [t(method), t("item",{count:price,price:format(price)}),
       t("account")+" "+format(balance)+" − "+format(price)+" = "+format(balance-price), prompt].join(". ")
    : prompt;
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
  return <section data-crystal-shop={step} data-money-representations="digital" className="mx-auto max-w-md space-y-3 rounded-3xl border-2 border-teal bg-cream p-4 text-ink shadow-md">
    <header className="flex items-center justify-between gap-2"><h1 className="font-display text-xl">{t("title")}</h1><AdventureAvatar size={48}/></header>
    <div className="rounded-xl bg-slate-800 p-3 text-white" aria-live="polite">
      <div>{t("account")}</div><div className="flex items-center gap-3 text-2xl font-bold"><span data-bank>{format(balance)}</span><Units count={balance}/></div>
      {step==="terminal" && <div className="mt-1 flex flex-wrap items-center gap-2 border-t pt-1">− {format(price)} → {format(balance-price)} <Units count={balance-price}/></div>}
    </div>
    <h2 ref={heading} tabIndex={-1} className="text-lg font-bold">{prompt}</h2>
    <ReadAloudButton text={paymentSummary} uiLocale={REGIONAL_LOCALES[locale]}/>
    {step==="product" && <div className="flex gap-2">{(balance===4?[2]:[3,1]).map(count=>
      <button type="button" key={count} className={button+" min-w-0 flex-1"} data-product={count} aria-label={t("item",{count,price:format(count)})} onClick={()=>pick(count)}>
        <Crystals count={count}/><strong>{format(count)}</strong><div><Units count={count}/></div>
      </button>)}</div>}
    <span role="status" className="sr-only">{retry ? t("retry")+" "+t("account")+": "+format(balance)+". "+t("item",{count:3,price:format(3)}) : ""}</span>
    {retry && <div aria-hidden="true" className="flex items-center justify-center gap-2"><Units count={balance}/> &lt; <Units count={3}/></div>}
    {step==="instrument" && <div className="grid grid-cols-2 gap-2">{(["card","phone"] as const).map(id=>
      <button type="button" key={id} data-method={id} className={button} aria-label={t(id)} onClick={()=>{setMethod(id);setStep("terminal");}}>
        <PaymentTool method={id}/>
      </button>)}</div>}
    {step==="terminal" && <button type="button" data-terminal className={button+" flex w-full flex-wrap items-center justify-around gap-2"} onClick={pay} aria-label={paymentSummary}>
      <PaymentTool method={method}/>
      <span aria-hidden="true">→</span><span aria-hidden="true" className="grid gap-2 rounded-xl border-4 border-slate-700 bg-slate-800 p-2"><span className="rounded bg-emerald-100 px-1">))) {format(price)}</span>
      <span className="grid grid-cols-3 gap-1">{Array.from({length:9},(_,i)=><i key={i} className="h-2 rounded bg-white"/>)}</span></span>
    </button>}
    {step==="terminal" && <button type="button" data-change-method className={button+" flex w-full items-center justify-center gap-2"}
      aria-label={common("back") + " · " + t("instrument")} onClick={()=>setStep("instrument")}>
      <span aria-hidden="true" className="text-2xl">↶ 💳 📱</span>
    </button>}
    {step==="receipt" && <div className="flex items-center justify-center gap-2 rounded-xl bg-white p-3">✓ <Crystals count={3}/></div>}
  </section>;
}
