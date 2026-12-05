"use client";
import {Link} from "@/i18n/navigation";
import {cinematicQuests} from "@/content/cinematic-quests";
import Image from "next/image";
import {useEffect, useRef, useState} from "react";
import {skipScene} from "@/content/cinematic-copy";
import {type Locale} from "@/i18n/config";
import {useLocale,useTranslations} from "next-intl";
import {WORLDS} from "@/content/worlds";
import {isCertificateEligible} from "@/lib/certificates/eligibility";
import {getWorldCatalog} from "@/content/catalog";
import type {AgeBand} from "@/types/database.types";
import {useAccessibilityPrefs} from "@/lib/accessibility/use-accessibility-preferences";
import {CinematicScene} from "../CinematicScene";
import {AdventureAvatar} from "../AdventureAvatar";

type Progress = {ageBand?: AgeBand | null; completedActivityIds?: string[]};
import {milestones, milestoneIndex, questBadges, type QuestKey} from "@/content/quest-milestones";
type CoinClaim = {amount:number; currency:string};
type Celebration = {title:string; quest?:QuestKey; sequence:number; coin?:CoinClaim};
const claimCoins: Record<Locale,string> = {
 en: "Claim your coins", ro: "Revendică monedele", es: "Reclama tus monedas",
 fr: "Récupère tes pièces", de: "Münzen einsammeln", it: "Ritira le monete",
 pt: "Recolhe as moedas", nl: "Verzamel je munten", pl: "Odbierz monety",
};

export function WorldCompletionCelebration() {
 const t = useTranslations(),locale=useLocale() as Locale;
 const {reducedMotion} = useAccessibilityPrefs();
 const [celebration, setCelebration] = useState<Celebration | null>(null);
 const dialog=useRef<HTMLDialogElement>(null);
 const previous = useRef<Progress | null>(null);
 const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
 const sequence = useRef(0);
 const pendingCoin = useRef<{claim:CoinClaim;receivedAt:number} | null>(null);
 useEffect(() => {
  try {
   const stored = window.localStorage.getItem("moneyquest_local_progress_v1");
   previous.current = stored ? JSON.parse(stored) as Progress : {completedActivityIds: []};
  } catch {previous.current = {completedActivityIds: []};}
  const show=(title:string,quest?:QuestKey)=>{
   const recent = pendingCoin.current && Date.now() - pendingCoin.current.receivedAt < 2500
    ? pendingCoin.current.claim : undefined;
   setCelebration({title,quest,sequence:++sequence.current,coin:quest ? recent : undefined});
   if(timer.current)clearTimeout(timer.current);
   if (!quest) timer.current=setTimeout(()=>setCelebration(null),6500);
  };
  const onCoin=(event:Event)=>{
   const detail=(event as CustomEvent<{amount?:number;currency?:string}>).detail;
   if(!detail||!Number.isSafeInteger(detail.amount)||(detail.amount??0)<=0||typeof detail.currency!=="string"||!/^[A-Z]{3}$/.test(detail.currency))return;
   const claim={amount:detail.amount as number,currency:detail.currency};
   pendingCoin.current={claim,receivedAt:Date.now()};
   setCelebration(current=>current?.quest?{...current,coin:claim}:current);
  };
  const onQuest=(event:Event)=>{
   const key=(event as CustomEvent<string>).detail;
   if(key==="entrepreneur"||key==="leadership")show(t(`${key}Quest.hubTitle`),key);
  };
  const onProgress = (event: Event) => {
   const next = (event as CustomEvent<Progress>).detail;
   const before = previous.current;
   previous.current = next;
   if (!before || !next?.ageBand || !Array.isArray(next.completedActivityIds) ||
       !Array.isArray(before.completedActivityIds) || before.ageBand !== next.ageBand) return;
   const oldIds = new Set(before.completedActivityIds);
   const newIds = new Set(next.completedActivityIds);
   if (newIds.size <= oldIds.size) return;
   if(newIds.has(`ai-quest-${next.ageBand}`)&&!oldIds.has(`ai-quest-${next.ageBand}`)){show("AI Quest","ai");return;}
   if(isCertificateEligible(next.completedActivityIds,next.ageBand)&&!isCertificateEligible(before.completedActivityIds,next.ageBand)){show("Money Quest","money");return;}
   for (const world of WORLDS) {
    const catalog = getWorldCatalog(world.id, next.ageBand, t);
    if (!catalog.length) continue;
    if (catalog.every(entry => newIds.has(entry.id)) && !catalog.every(entry => oldIds.has(entry.id))) {
     show(t(`levels.${world.id}`));
     break;
    }
   }
  };
  window.addEventListener("moneyquest-progress", onProgress);
  window.addEventListener("moneyquest-quest-complete",onQuest);
  window.addEventListener("moneyquest-coin-award",onCoin);
  return () => {window.removeEventListener("moneyquest-coin-award",onCoin);window.removeEventListener("moneyquest-quest-complete",onQuest);window.removeEventListener("moneyquest-progress", onProgress);if (timer.current) clearTimeout(timer.current);};
 }, [t]);
 useEffect(()=>{
  const element=dialog.current;
  if(!element||!celebration)return;
  element.showModal();
  return ()=>element.close();
 },[celebration]);
 if (!celebration) return <div data-world-celebration-listener className="hidden"/>;
 const nextQuest = celebration.quest && celebration.quest !== "ai"
   ? cinematicQuests[cinematicQuests.findIndex(quest => quest.key === celebration.quest) + 1]
   : undefined;
 return <dialog ref={dialog} onCancel={()=>setCelebration(null)} aria-labelledby="mq-world-celebration-heading" className={celebration.quest ? "fixed inset-0 m-0 h-[100dvh] max-h-none w-screen max-w-none overflow-auto bg-[#14263e] p-4 text-center open:grid open:place-items-center" : "m-auto max-w-[94vw] rounded-3xl bg-transparent p-0 backdrop:bg-ink/80"}>
  <div key={celebration.sequence} data-reduced-motion={reducedMotion ? "true" : "false"}
   className="relative w-full max-w-lg rounded-3xl border-4 border-gold bg-cream p-8 text-center shadow-floating">
   {celebration.quest && <Image unoptimized alt="" width={48} height={48} className="mx-auto" src="/cinematic/rewards/crystal.webp"/>}
   <AdventureAvatar animated={!reducedMotion}/>
   <div className="relative isolate mx-auto mb-3 grid h-20 w-20 place-items-center overflow-hidden rounded-full border-2 border-gold bg-ink"><CinematicScene controls={false} className="absolute inset-0 h-full w-full object-cover mix-blend-screen" src={celebration.quest?"/cinematic/rewards/golden-particles.mp4":"/cinematic/rewards/star-animation.mp4"} poster={celebration.quest?"/cinematic/rewards/golden-particles.webp":"/cinematic/rewards/star-animation.webp"}/><Image unoptimized alt="" width={56} height={56} className="relative object-contain" src={celebration.quest?`/cinematic/rewards/badge-${questBadges[celebration.quest]}.webp`:"/cinematic/rewards/star.webp"}/></div>
   <h2 id="mq-world-celebration-heading" className="text-2xl font-bold">{celebration.title}</h2>
   <p className="mt-3 text-lg">{celebration.quest ? milestones[locale][milestoneIndex[celebration.quest]] : t("play.worldSequenceComplete")}</p>
   {nextQuest && <Link href={nextQuest.href} onClick={() => setCelebration(null)} className="mx-auto mt-6 flex min-h-12 w-fit items-center rounded-xl bg-teal px-6 font-bold text-white">{milestones[locale][0]} · {nextQuest.title} →</Link>}
   {celebration.coin && <button type="button" autoFocus data-claim-coins onClick={() => {const claim=celebration.coin;if(timer.current)clearTimeout(timer.current);setCelebration(null);setTimeout(()=>window.dispatchEvent(new CustomEvent("moneyquest-coin-award",{detail:{...claim,replay:true}})),0);}}
    className="mt-6 min-h-12 rounded-xl bg-gold px-8 py-3 font-bold text-ink focus-visible:outline focus-visible:outline-4 focus-visible:outline-white">{claimCoins[locale]}</button>}
   <button type="button" autoFocus={!celebration.coin} onClick={() => {if (timer.current) clearTimeout(timer.current);setCelebration(null);}}
    className="mt-6 min-h-12 rounded-xl bg-teal px-8 py-3 font-bold text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-gold">
    {skipScene[locale]}
   </button>
  </div>
 </dialog>;
}
