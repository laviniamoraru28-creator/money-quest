"use client";

import {useMemo,useState} from "react";
import {useTranslations} from "next-intl";
import {REGIONAL_LOCALES,type Locale} from "@/i18n/config";
import lessons from "@/content/ai-quest/lessons.json";
import {explorerAiCopy} from "@/content/explorer-ai-copy";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import {Button} from "@/components/ui/Button";

type Props={locale:Locale;step:number;onComplete:()=>void};
type Destination="share"|"private";

const choiceClass="flex min-h-32 min-w-0 flex-col items-center justify-center gap-3 rounded-3xl border-4 border-white bg-white p-3 text-center text-lg font-bold shadow-md focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal disabled:opacity-45";

export function ExplorerAiQuest({locale,step,onComplete}:Props){
 const t=useTranslations();
 const c=lessons[locale];
 const x=explorerAiCopy[locale];
 const [resolved,setResolved]=useState(false);
 const [status,setStatus]=useState("");
 const [tapped,setTapped]=useState<number[]>([]);
 const [selectedItem,setSelectedItem]=useState<0|1|null>(null);
 const [sorted,setSorted]=useState<number[]>([]);
 const items=useMemo(()=>[
  {icon:"📦",label:t("entrepreneurQuest.aiLab.privacy.quizOptions.product-name"),destination:"share" as Destination},
  {icon:"🏠",label:t("entrepreneurQuest.aiLab.privacy.quizOptions.real-address"),destination:"private" as Destination},
 ],[t]);
 const success=()=>{setResolved(true);setStatus(x.correct);};
 const choose=(correct:boolean)=>{if(correct)success();else setStatus(t("common.tryAgain"));};
 const tapObject=(index:number,total:number)=>{
  if(tapped.includes(index))return;
  const next=[...tapped,index];setTapped(next);setStatus(`${next.length} / ${total}`);
  if(step===2&&next.length===total)success();
 };
 const place=(destination:Destination)=>{
  if(selectedItem===null)return;
  if(items[selectedItem]!.destination!==destination){setStatus(x.retry);return;}
  const next=[...sorted,selectedItem];setSorted(next);setSelectedItem(null);
  if(next.length===items.length)success();else setStatus("✓");
 };
 const instruction=x.actions[step]!;
 const hint=[c.definition,c.posterTask,c.countHint,c.compare,c.privacy][step];
 const choices=[
  [c.suggestIdeas,c.decideForAll],
  [c.clearPrompt,c.vaguePrompt],
  [x.tapAll],
  [c.aiEstimate+": 3",tapped.length===4?"3, 4":x.tapAll],
  selectedItem===null?items.filter((_,i)=>!sorted.includes(i)).map(item=>item.label):[items[selectedItem]!.label,x.share,x.keepPrivate]
 ][step]!;
 const feedback=status==="✓"?x.correct:status;
 const narration=[instruction,feedback,...(resolved?[]:choices),hint].filter(Boolean).join(". ");
 const pictureButton=(icon:string,label:string,onClick:()=>void,pressed=false,disabled=false)=><button type="button" aria-pressed={pressed} disabled={disabled||resolved} onClick={onClick} className={`${choiceClass} ${pressed?"border-teal bg-teal/10":""}`}><span aria-hidden="true" className="text-[clamp(2rem,10vw,3.5rem)] leading-tight">{icon}</span><span>{label}</span></button>;
 return <section data-explorer-ai-stage={step+1} className="space-y-5 [overflow-wrap:anywhere] rounded-3xl border border-teal/30 bg-cream/50 p-4 sm:p-7">
  <p className="font-bold text-teal-text">{step+1} / 5</p>
  <h2 id="ai-mission" tabIndex={-1} className="font-display text-2xl font-bold">{c.titles[step]}</h2>
  <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-xl font-bold">{instruction}</p><ReadAloudButton uiLocale={REGIONAL_LOCALES[locale]} text={narration}/></div>
  {step===0&&<div className="grid grid-cols-2 gap-3">
   {pictureButton("🤖💡",c.suggestIdeas,()=>choose(true))}
   {pictureButton("🤖👑",c.decideForAll,()=>choose(false))}
  </div>}
  {step===1&&<div className="grid grid-cols-2 gap-3">
   {pictureButton("🎨💧💧",c.clearPrompt,()=>choose(true))}
   {pictureButton("❔",c.vaguePrompt,()=>choose(false))}
  </div>}
  {step===2&&<><p className="text-center font-semibold">{x.tapAll}</p><div className="grid grid-cols-3 gap-3">{[0,1,2].map(i=>pictureButton("🪙",`${x.tapAll} ${i+1}`,()=>tapObject(i,3),tapped.includes(i),tapped.includes(i)))}</div></>}
  {step===3&&<><div className="rounded-2xl bg-white p-4 text-center text-lg font-bold" aria-label={`${c.aiEstimate}: 3`}><span aria-hidden="true" className="text-[2rem]">🤖 3</span></div><p className="text-center font-semibold">{x.tapAll}</p><div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{[0,1,2,3].map(i=>pictureButton("🍎",`${x.tapAll} ${i+1}`,()=>tapObject(i,4),tapped.includes(i),tapped.includes(i)))}</div>{tapped.length===4&&<div className="grid grid-cols-2 gap-3">{pictureButton("3️⃣","3",()=>choose(false))}{pictureButton("4️⃣","4",()=>choose(true))}</div>}</>}
  {step===4&&<><div className="grid grid-cols-2 gap-3">{items.map((item,i)=>pictureButton(item.icon,item.label,()=>{setSelectedItem(i as 0|1);setStatus("");},selectedItem===i,sorted.includes(i)))}</div><div className="grid grid-cols-2 gap-3"><button type="button" disabled={selectedItem===null||resolved} onClick={()=>place("share")} className={choiceClass}><span aria-hidden="true" className="text-[2rem]">💬</span>{x.share}</button><button type="button" disabled={selectedItem===null||resolved} onClick={()=>place("private")} className={choiceClass}><span aria-hidden="true" className="text-[2rem]">🔒</span>{x.keepPrivate}</button></div></>}
  <p role="status" aria-live="polite" className="min-h-12 text-lg font-bold">{status && <span aria-hidden="true">{resolved?"✓ ":status===x.retry||status===t("common.tryAgain")?"↻ ":""}</span>}{status}</p>
  {resolved&&<Button onClick={onComplete}>{t("entrepreneurQuest.continueButton")}</Button>}
 </section>;
}
