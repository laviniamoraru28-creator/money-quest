"use client";
import {ActionIcon} from "@/components/ui/ActionIcon";
import Image from "next/image";
import {useEffect,useRef,useState} from "react";
import {laboratoryCopy,laboratoryPosition,laboratorySpeechLocales} from "@/content/laboratory-copy";
import type {LaboratoryPresentation} from "@/lib/i18n/laboratory-presentation";
import {labAgeVariants,labTaskAtLevel} from "@/content/lab-age-variants";
import {GuidePanel} from "@/components/GuidePanel";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import {useReadAloud} from "@/lib/accessibility/use-read-aloud";
import {ExplorerAttentionLab} from "@/components/explorer/ExplorerAttentionLab";
import {ExplorerPerceptionLab} from "@/components/explorer/ExplorerPerceptionLab";
import {ExplorerPerspectiveLab} from "@/components/explorer/ExplorerPerspectiveLab";
import {ExplorerDecisionLab} from "@/components/explorer/ExplorerDecisionLab";
import {ExplorerSequenceLab} from "@/components/explorer/ExplorerSequenceLab";
import {ExplorerFeelingsLab} from "@/components/explorer/ExplorerFeelingsLab";
import {ExplorerSupportLab} from "@/components/explorer/ExplorerSupportLab";
import {ExplorerBridgeLab} from "@/components/explorer/ExplorerBridgeLab";
import {ExplorerPlanLab} from "@/components/explorer/ExplorerPlanLab";
import {ExplorerDeskLab} from "@/components/explorer/ExplorerDeskLab";
import {ExplorerTurnsLab} from "@/components/explorer/ExplorerTurnsLab";
import {ExplorerConsentLab} from "@/components/explorer/ExplorerConsentLab";
import {ExplorerBudgetLab} from "@/components/explorer/ExplorerBudgetLab";
import {ExplorerChecklistLab} from "@/components/explorer/ExplorerChecklistLab";
import {ExplorerPrivacyLab} from "@/components/explorer/ExplorerPrivacyLab";
import {ExplorerRobotCheckLab} from "@/components/explorer/ExplorerRobotCheckLab";
import {ExplorerPosterLab} from "@/components/explorer/ExplorerPosterLab";
import {ExplorerBookmarkLab} from "@/components/explorer/ExplorerBookmarkLab";
import {ExplorerBoxLab} from "@/components/explorer/ExplorerBoxLab";
import {ExplorerEvidenceLab} from "@/components/explorer/ExplorerEvidenceLab";
import {ExplorerBreakLab} from "@/components/explorer/ExplorerBreakLab";
import {ExplorerMemoryLab} from "@/components/explorer/ExplorerMemoryLab";
import {ExplorerPictureChoice} from "@/components/explorer/ExplorerPictureChoice";
import {explorerLabCopy} from "@/content/explorer-lab-copy";
import {isSupportedLocale} from "@/i18n/config";
const levels=["Explorer","Builder","Strategist"];
const ageRanges=["6–8","9–11","12–14"];
const STORE="moneyquest_labs_v1";
export default function LearningLabExperience({lab,locale="en",variants=labAgeVariants}:LaboratoryPresentation) {
  const copy=laboratoryCopy[locale],speechLocale=laboratorySpeechLocales[locale];
  const [index,setIndex]=useState(0),[level,setLevel]=useState(0),[answer,setAnswer]=useState<number|null>(null),[done,setDone]=useState<string[]>([]),[storageReady,setStorageReady]=useState(false),[storageFailed,setStorageFailed]=useState(false);
  const heading=useRef<HTMLHeadingElement>(null);
  const {stop}=useReadAloud(speechLocale);
  useEffect(()=>{try {const value=JSON.parse(localStorage.getItem(STORE)||"[]");if(Array.isArray(value))setDone(value.filter((x):x is string=>typeof x==="string"))}catch{setStorageFailed(true)}setStorageReady(true)},[]);
  const item=labTaskAtLevel(lab.slug,lab.tasks[index]!,level,variants),key=`${lab.slug}:${item.id}:${level}`;
  const choose=(next:number)=>{stop();setIndex(next);setAnswer(null);heading.current?.focus()};
  const mark=()=>{const next=Array.from(new Set([...done,key]));setDone(next);try{localStorage.setItem(STORE,JSON.stringify(next))}catch{setStorageFailed(true)}};
  const activityLocale=isSupportedLocale(locale)?locale:"en";
  const elc=explorerLabCopy[activityLocale];
  const explorerBrain=level===0 && lab.slug==="brain-lab";
  const visualMemory=explorerBrain && item.id==="memory";
  const visualAttention=explorerBrain && item.id==="attention";
  const visualPerception=explorerBrain && item.id==="perception";
  const visualPerspective=explorerBrain && item.id==="thinking";
  const visualDecision=explorerBrain && item.id==="decisions";
  const visualSequence=explorerBrain && item.id==="learning";
  const visualFeelings=level===0 && lab.slug==="mind-lab" && item.id==="feelings";
  const visualSupport=level===0 && lab.slug==="mind-lab" && item.id==="self-awareness";
  const visualBridge=level===0 && lab.slug==="mind-lab" && item.id==="resilience";
  const visualPlan=level===0 && lab.slug==="mind-lab" && item.id==="adaptability";
  const visualDesk=level===0 && lab.slug==="mind-lab" && item.id==="problem-solving";
  const visualTurns=level===0 && lab.slug==="mind-lab" && item.id==="relationships";
  const visualConsent=level===0 && lab.slug==="mind-lab" && item.id==="boundaries";
  const visualBreak=level===0 && lab.slug==="mind-lab" && item.id==="calm-choice";
  const visualBudget=level===0 && lab.slug==="future-skills" && item.id==="autonomy";
  const visualChecklist=level===0 && lab.slug==="future-skills" && item.id==="practical-skills";
  const visualPrivacy=level===0 && lab.slug==="future-skills" && item.id==="digital-safety";
  const visualRobotCheck=level===0 && lab.slug==="future-skills" && item.id==="ai-literacy";
  const visualPoster=level===0 && lab.slug==="future-skills" && item.id==="leadership";
  const visualBookmark=level===0 && lab.slug==="future-skills" && item.id==="entrepreneurship";
  const visualBox=level===0 && lab.slug==="future-skills" && item.id==="creativity";
  const visualEvidence=level===0 && lab.slug==="future-skills" && item.id==="critical-thinking";
  const visualPractice=visualBudget || visualChecklist || visualPrivacy || visualRobotCheck || visualPoster || visualBookmark || visualBox || visualEvidence || visualMemory || visualAttention || visualPerception || visualPerspective || visualDecision || visualSequence || visualFeelings || visualSupport || visualBridge || visualPlan || visualDesk || visualTurns || visualConsent || visualBreak;
  return <div className="min-h-screen bg-fog">    <main id="main-content" tabIndex={-1} className="relative mx-auto max-w-6xl px-5 pb-12 [overflow-wrap:anywhere]"><h1 className="text-3xl">{lab.title}</h1><p className="mt-3 text-lg">{lab.description}</p>
    <Image unoptimized data-learning-decoration src={`/images/money-quest/sections/${lab.slug === "brain-lab" ? "brain-lab-v2" : lab.slug}.webp`} alt="" width={640} height={640} className="mt-5 max-h-80 w-full rounded-2xl bg-cream object-contain"/><GuidePanel message={copy.guide} uiLocale={speechLocale} labels={copy}/>
    <fieldset className="my-5"><legend className="font-bold">{copy.challenge}</legend><div className="mt-2 flex flex-wrap gap-3">{levels.map((name,i)=><button type="button" key={name} aria-pressed={level===i} onClick={()=>{stop();setLevel(i);setAnswer(null)}} className={`min-h-12 rounded-xl border-2 px-4 py-2 ${level===i?"border-teal bg-teal text-white":"border-ink/20 bg-white"}`}>{name}<span aria-hidden="true"> ({ageRanges[i]})</span></button>)}</div><p className="mt-2 text-sm">{copy.levels}</p></fieldset>
    <nav aria-label={copy.activities} className="my-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">{lab.tasks.map((task,i)=><button type="button" key={task.id} aria-current={i===index?"step":undefined} onClick={()=>choose(i)} className={`min-h-16 rounded-2xl border-2 px-4 py-3 text-left shadow-sm ${i===index?"border-teal bg-teal/10 font-bold":"border-ink/15 bg-white hover:border-teal/50"}`}>{i+1}. {task.title}</button>)}</nav>
    <article className="rounded-3xl border border-teal/20 bg-white p-5 shadow-resting sm:p-8">
    <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-teal/10 text-teal-text"><ActionIcon name={lab.slug==="brain-lab"?"brain":lab.slug==="mind-lab"?"mind":"idea"} size={34}/></div><p className="text-sm text-teal-text">{laboratoryPosition(locale,index+1,lab.tasks.length)}</p><h2 ref={heading} tabIndex={-1} className="mt-2 text-2xl">{item.title}</h2>{!visualPractice && <><p className="mt-3 rounded-xl bg-cream p-4 font-semibold">{item.idea}</p><ReadAloudButton text={level===0 ? `${item.idea}. ${copy.practical} ${item.tryIt[level]}` : `${item.idea}. ${item.situation}. ${item.choices.join('. ')}. ${copy.practical} ${item.tryIt[level]}`} uiLocale={speechLocale}/></>}
    {visualMemory ? (
      <ExplorerMemoryLab key={key} locale={activityLocale} speechLocale={speechLocale} onComplete={mark} retry={elc.tryAgain} success={elc.wellDone}/>
    ) : visualAttention ? (
      <ExplorerAttentionLab key={key} locale={activityLocale} speechLocale={speechLocale} onComplete={mark} retry={elc.tryAgain} success={elc.wellDone}/>
    ) : visualPerception ? (
      <ExplorerPerceptionLab key={key} locale={activityLocale} speechLocale={speechLocale} onComplete={mark} retry={elc.tryAgain} success={elc.wellDone}/>
    ) : visualPerspective ? (
      <ExplorerPerspectiveLab key={key} locale={activityLocale} speechLocale={speechLocale} onComplete={mark} success={elc.wellDone}/>
    ) : visualDecision ? (
      <ExplorerDecisionLab key={key} locale={activityLocale} speechLocale={speechLocale} onComplete={mark} retry={elc.tryAgain} success={elc.wellDone}/>
    ) : visualSequence ? (
      <ExplorerSequenceLab key={key} locale={activityLocale} speechLocale={speechLocale} onComplete={mark} retry={elc.tryAgain} success={elc.wellDone}/>
    ) : visualFeelings ? (
      <ExplorerFeelingsLab key={key} locale={activityLocale} speechLocale={speechLocale} onComplete={mark}/>
    ) : visualSupport ? (
      <ExplorerSupportLab key={key} locale={activityLocale} speechLocale={speechLocale} onComplete={mark}/>
    ) : visualBridge ? (
      <ExplorerBridgeLab key={key} locale={activityLocale} speechLocale={speechLocale} onComplete={mark}/>
    ) : visualPlan ? (
      <ExplorerPlanLab key={key} locale={activityLocale} speechLocale={speechLocale} onComplete={mark}/>
    ) : visualDesk ? (
      <ExplorerDeskLab key={key} locale={activityLocale} speechLocale={speechLocale} onComplete={mark}/>
    ) : visualTurns ? (
      <ExplorerTurnsLab key={key} locale={activityLocale} speechLocale={speechLocale} onComplete={mark}/>
    ) : visualConsent ? (
      <ExplorerConsentLab key={key} locale={activityLocale} speechLocale={speechLocale} onComplete={mark}/>
    ) : visualBreak ? (
      <ExplorerBreakLab key={key} locale={activityLocale} speechLocale={speechLocale} onComplete={mark}/>
    ) : visualBudget ? (
      <ExplorerBudgetLab key={key} locale={activityLocale} speechLocale={speechLocale} onComplete={mark}/>
    ) : visualChecklist ? (
      <ExplorerChecklistLab key={key} locale={activityLocale} speechLocale={speechLocale} onComplete={mark}/>
    ) : visualPrivacy ? (
      <ExplorerPrivacyLab key={key} locale={activityLocale} speechLocale={speechLocale} onComplete={mark}/>
    ) : visualRobotCheck ? (
      <ExplorerRobotCheckLab key={key} locale={activityLocale} speechLocale={speechLocale} onComplete={mark}/>
    ) : visualPoster ? (
      <ExplorerPosterLab key={key} locale={activityLocale} speechLocale={speechLocale} onComplete={mark}/>
    ) : visualBookmark ? (
      <ExplorerBookmarkLab key={key} locale={activityLocale} speechLocale={speechLocale} onComplete={mark}/>
    ) : visualBox ? (
      <ExplorerBoxLab key={key} locale={activityLocale} speechLocale={speechLocale} onComplete={mark}/>
    ) : visualEvidence ? (
      <ExplorerEvidenceLab key={key} locale={activityLocale} speechLocale={speechLocale} onComplete={mark} retry={elc.tryAgain}/>
    ) : level===0 ? (
      <ExplorerPictureChoice key={key}
        prompt={item.situation}
        options={item.choices.map((choice,i)=>({id:String(i),label:choice,symbol:"",explanation:""}))}
        correctId={String(item.correct)}
        successMessage={`${elc.wellDone} ${item.explanation}`}
        retryMessage={elc.tryAgain}
        nextLabel={elc.next}
        completeOnCorrect/>
    ) : (<>
      <fieldset className="mt-5"><legend className="text-lg font-bold">{item.situation}</legend><div className="mt-3 grid gap-3">{item.choices.map((choice,i)=><button type="button" key={choice} aria-pressed={answer===i} onClick={()=>setAnswer(i)} className={`min-h-12 rounded-xl border-2 p-4 text-left ${answer===i?"border-teal bg-teal/10":"border-ink/20"}`}>{choice}</button>)}</div></fieldset>
      {answer!==null&&<p role="status" className="mt-4 rounded-xl bg-fog p-4">{answer===item.correct?`${copy.correct} ${item.explanation}`:copy.retry}</p>}
    </>)}
    {visualPractice ? (
      <p role="status" className="mt-2 sr-only">{storageFailed?copy.storageFailed:done.includes(key)?copy.saved:""}</p>
    ) : <section className="mt-6 border-t pt-5"><h3 className="text-xl">{copy.tryHeading}</h3><p className="mt-2 text-lg">{item.tryIt[level]}</p><p className="mt-2 text-sm">{copy.communication}</p><button type="button" disabled={!storageReady} onClick={mark} className="mt-4 min-h-12 rounded-xl bg-teal px-5 py-3 font-bold text-white">{done.includes(key)?copy.practised:copy.mark}</button><p role="status" className="mt-2 text-sm">{storageFailed?copy.storageFailed:done.includes(key)?copy.saved:""}</p></section>}
    </article><nav aria-label={copy.steps} className="mt-5 flex flex-wrap gap-3"><button type="button" disabled={index===0} onClick={()=>choose(index-1)} className="min-h-12 rounded-xl border border-teal px-5 py-3 disabled:opacity-40">{copy.back}</button><button type="button" disabled={index===lab.tasks.length-1} onClick={()=>choose(index+1)} className="min-h-12 rounded-xl bg-teal px-5 py-3 text-white disabled:opacity-40">{copy.next}</button></nav>
    </main></div>;
}
