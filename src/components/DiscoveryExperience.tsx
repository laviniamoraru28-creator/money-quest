"use client";
import Image from "next/image";
import {REGIONAL_LOCALES} from "@/i18n/config";
import {discoveryCopy,discoveryText} from "@/content/discovery-copy";
import {readerCopy} from "@/content/reader-copy";
import {laboratoryCopy} from "@/content/laboratory-copy";
import {experienceCopy} from "@/content/experience-copy";
import {museumMedia} from "@/content/museum-media";
import {useEffect,useRef,useState} from "react";
import {Link} from "@/i18n/navigation";
import {GuidePanel} from "@/components/GuidePanel";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import {useReadAloud} from "@/lib/accessibility/use-read-aloud";
import type {DiscoveryPresentation} from "@/lib/i18n/discovery-presentation";
import {LibraryShelves} from "@/components/LibraryShelves";
import {ExplorerMuseumPayment} from "@/components/explorer/ExplorerMuseumPayment";
import {ExplorerMuseumBarter} from "@/components/explorer/ExplorerMuseumBarter";
import {ExplorerMuseumCoinStamp} from "@/components/explorer/ExplorerMuseumCoinStamp";
import {ExplorerMuseumShellMarket} from "@/components/explorer/ExplorerMuseumShellMarket";
import {ExplorerMuseumPaymentTimeline} from "@/components/explorer/ExplorerMuseumPaymentTimeline";
import {ExplorerMuseumPlayNote} from "@/components/explorer/ExplorerMuseumPlayNote";
import {ExplorerMuseumInvention} from "@/components/explorer/ExplorerMuseumInvention";
import {ExplorerMuseumOrderRepair} from "@/components/explorer/ExplorerMuseumOrderRepair";
const STORE="money-quest-discovery-v1";
export default function DiscoveryExperience({presentation}:{presentation:DiscoveryPresentation}){
  const {kind,locale,entries:items,item,note,shelves,ageAssessments}=presentation,slug=item?.slug;
  if(kind==="library"&&!slug&&!shelves)throw new Error("Library hub requires a complete shelf presentation");
  const copy=experienceCopy[locale],ui=discoveryCopy[locale],reader=readerCopy[locale],guide=laboratoryCopy[locale],speechLocale=REGIONAL_LOCALES[locale];
  const media=kind==="museum"&&slug?museumMedia[slug]:undefined;
  const [saved,setSaved]=useState<string[]>([]),[page,setPage]=useState(0),[answer,setAnswer]=useState<number|null>(null),[large,setLarge]=useState(false),[ready,setReady]=useState(false),[saveFailed,setSaveFailed]=useState(false),[level,setLevel]=useState(0);
  const isExplorerBarter = kind === "museum" && slug === "before-money" && level === 0;
  const isExplorerCoinStamp = kind === "museum" && slug === "first-coins" && level === 0;
  const isExplorerPayment = kind === "museum" && slug === "future-money" && level === 0;
  const isExplorerShellMarket = kind === "museum" && slug === "strange-money" && level === 0;
  const isExplorerPaymentTimeline = kind === "museum" && slug === "money-through-time" && level === 0;
  const isExplorerPlayNote = kind === "museum" && slug === "banknote-lab" && level === 0;
  const isExplorerGoldVault = kind === "museum" && slug === "gold-vault" && level === 0;
  const isExplorerTravel = kind === "museum" && slug === "around-the-world" && level === 0;
  const marketVariant = isExplorerTravel ? "travel" : isExplorerGoldVault ? "gold" : isExplorerShellMarket ? "shell" : null;
  const isExplorerInvention = kind === "museum" && slug === "business-invention" && level === 0;
  const isExplorerOrderRepair = kind === "museum" && slug === "museum-of-mistakes" && level === 0;
  const showsExplorerPractice = isExplorerPayment || isExplorerBarter || isExplorerCoinStamp || isExplorerPaymentTimeline || isExplorerPlayNote || marketVariant !== null || isExplorerInvention || isExplorerOrderRepair;
  const readingTitle=useRef<HTMLHeadingElement>(null);
  const {stop}=useReadAloud(speechLocale);
  useEffect(()=>{try{const value=JSON.parse(localStorage.getItem(STORE)||"[]");if(Array.isArray(value))setSaved(value.filter((s):s is string=>typeof s==="string"))}catch{setSaveFailed(true)}setReady(true)},[]);
  useEffect(()=>{setPage(0);setAnswer(null)},[slug]);
  const prefix="/"+kind;
  const roomIndex=items.findIndex(entry=>entry.slug===slug);
  const previousRoom=items[roomIndex-1];
  const nextRoom=items[roomIndex+1];
  const assessment=ageAssessments?.[level]??(item?{...item.quiz,explanation:note?.feedback??("explanation" in item?item.explanation:"")}:undefined);
  const complete=(s:string)=>saved.includes(kind+":"+s);
  const mark=()=>{if(!item)return;const value=Array.from(new Set([...saved,kind+":"+item.slug]));setSaved(value);try{localStorage.setItem(STORE,JSON.stringify(value))}catch{setSaveFailed(true)}};
  const reading=item&&"pages" in item?item.pages[page]:undefined;
  const text=reading?`${reading.title}. ${reading.text}`:item&&"story" in item?`${item.intro}. ${item.story}. ${item.explanation}. ${reader.tryLabel}: ${item.activity}. ${note?.challenges[level]??""}. ${assessment?.question??""}. ${assessment?.answers.join(". ")??""}`:"";
  const move=(next:number)=>{stop();setPage(next);setAnswer(null);readingTitle.current?.focus()};
  return <div className="min-h-screen bg-fog text-ink">  <main id="main-content" tabIndex={-1} className="mx-auto max-w-6xl px-5 py-8"><Link href={slug?prefix:"/"} className="inline-block min-h-11 py-2 font-semibold text-teal-text underline">← {slug?ui.allDiscoveries:copy.home}</Link>
  {!item?<><h1 className="mt-4 text-3xl">{kind==="museum"?ui.museumTitle:ui.libraryTitle}</h1><p className="mt-3 text-lg">{kind==="museum"?ui.museumIntro:ui.libraryIntro}</p><Image unoptimized data-learning-decoration src={`/images/money-quest/sections/${kind}.webp`} alt="" width={640} height={640} className="mt-5 max-h-80 w-full rounded-2xl bg-cream object-contain"/><GuidePanel uiLocale={speechLocale} labels={guide} message={kind==="museum"?ui.museumGuide:ui.libraryGuide}/>{kind==="library"&&<>{shelves&&<LibraryShelves presentation={shelves}/>}{items.length>0&&<><h2 id="short-reads" className="mt-10 scroll-mt-8 text-2xl">{ui.shortHeading}</h2><p className="mt-2">{ui.shortIntro}</p></>}</>}{items.length>0&&<p aria-live="polite" className="mt-3">{discoveryText(locale,"completed",{current:ready?items.filter(x=>complete(x.slug)).length:"…",total:items.length})}</p>}<div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.map((entry,i)=><Link key={entry.slug} href={prefix+"/"+entry.slug} className="rounded-2xl border border-ink/20 bg-white p-6 shadow-sm">{kind==="museum"&&museumMedia[entry.slug]&&<Image unoptimized src={museumMedia[entry.slug]!.thumb} alt="" width={400} height={267} className="mb-4 aspect-[3/2] w-full rounded-xl object-contain"/>}<p className="text-sm font-bold text-teal-text">{discoveryText(locale,kind==="museum"?"roomLabel":"bookLabel",{current:i+1})}</p><h2 className="mt-2 text-xl">{entry.title}</h2><p className="mt-2">{entry.summary}</p><p className="mt-3 font-semibold text-teal-text">{ready&&complete(entry.slug)?ui.completedAgain:ui.explore}</p></Link>)}</div></>:<>
  <p className="mt-5 text-sm font-bold text-teal-text">{discoveryText(locale,kind==="museum"?"roomPosition":"bookPosition",{current:items.findIndex(x=>x.slug===slug)+1,total:items.length})}</p><article className="mt-3 rounded-3xl border border-ink/10 bg-white p-5 shadow-sm md:p-10"><h1 className="text-3xl">{item.title}</h1>
  {media&&<figure className="mt-5"><Image unoptimized src={media.src} alt={media.alt[locale]} width={1200} height={800} className="aspect-[3/2] w-full rounded-2xl bg-cream object-contain"/></figure>}
  <GuidePanel compact uiLocale={speechLocale} labels={guide} message={kind==="museum"?ui.museumDetailGuide:ui.libraryDetailGuide}/>
  {!showsExplorerPractice&&<><div className="mt-5 flex flex-wrap items-center gap-3"><ReadAloudButton text={text} uiLocale={speechLocale}/><button type="button" aria-pressed={large} onClick={()=>setLarge(!large)} className="min-h-12 rounded-xl border border-ink/30 px-4 py-3">{large?reader.standard:reader.larger}</button></div>
  {"story" in item?<section className={`mt-6 max-w-3xl leading-relaxed ${large?"text-2xl":"text-lg"}`}><p className="font-semibold">{item.intro}</p><p className="mt-4">{item.story}</p><p className="mt-5 rounded-xl bg-fog p-4">{item.explanation}</p><h2 className="mt-6 text-xl">{reader.tryLabel}</h2><p className="mt-2">{item.activity} {ui.communication}</p></section>:<section className="mt-6 max-w-3xl"><p className="font-semibold text-teal-text" aria-live="polite">{discoveryText(locale,"pagePosition",{current:page+1,total:item.pages.length})}</p><h2 ref={readingTitle} tabIndex={-1} className="mt-3 text-2xl">{reading?.title}</h2><p className={`mt-4 leading-relaxed ${large?"text-2xl":"text-lg"}`}>{reading?.text}</p><nav aria-label={ui.bookPages} className="mt-6 flex flex-wrap gap-3"><button type="button" disabled={page===0} onClick={()=>move(page-1)} className="min-h-12 rounded-xl border border-ink/30 px-4 py-3 disabled:opacity-40">{ui.previous}</button><button type="button" disabled={page===item.pages.length-1} onClick={()=>move(page+1)} className="min-h-12 rounded-xl bg-teal px-4 py-3 font-semibold text-white disabled:opacity-40">{ui.next}</button></nav></section>}
  </>}
  {note&&<section className="mt-6 rounded-xl border border-teal/20 bg-fog p-4"><label htmlFor="discovery-level" className="font-bold">{ui.chooseChallenge}</label><select id="discovery-level" value={level} onChange={e=>{stop();setLevel(Number(e.target.value));setAnswer(null)}} className="ml-3 min-h-12 max-w-full rounded-lg border border-ink/30 bg-white p-2"><option value={0}>Explorer (6–8)</option><option value={1}>Builder (9–11)</option><option value={2}>Strategist (12–14)</option></select>{!showsExplorerPractice&&<><p className="mt-2 text-sm">{guide.levels}</p><p className="mt-3" aria-live="polite">{note.challenges[level]}</p></>}</section>}
  {isExplorerPayment&&<section className="mt-6" aria-label={ui.challenge}>
    <ExplorerMuseumPayment locale={locale} ready={ready} saved={complete(item.slug) && !saveFailed}
      saveLabel={complete(item.slug) ? saveFailed ? ui.completedAgain : ui.saved : ui.mark}
      saveError={saveFailed ? ui.saveFailed : ""} onSave={mark} />
  </section>}
  {isExplorerBarter&&<section className="mt-6" aria-label={ui.challenge}>
    <ExplorerMuseumBarter locale={locale} ready={ready} saved={complete(item.slug) && !saveFailed}
      saveLabel={complete(item.slug) ? saveFailed ? ui.completedAgain : ui.saved : ui.mark}
      saveError={saveFailed ? ui.saveFailed : ""} onSave={mark} />
  </section>}
  {isExplorerCoinStamp&&<section className="mt-6" aria-label={ui.challenge}>
    <ExplorerMuseumCoinStamp locale={locale} ready={ready} saved={complete(item.slug) && !saveFailed}
      saveLabel={complete(item.slug) ? saveFailed ? ui.completedAgain : ui.saved : ui.mark}
      saveError={saveFailed ? ui.saveFailed : ""} onSave={mark} />
  </section>}
  {marketVariant&&<section className="mt-6" aria-label={ui.challenge}>
    <ExplorerMuseumShellMarket key={slug} variant={marketVariant} locale={locale} ready={ready} saved={complete(item.slug) && !saveFailed}
      saveLabel={complete(item.slug) ? saveFailed ? ui.completedAgain : ui.saved : ui.mark}
      saveError={saveFailed ? ui.saveFailed : ""} onSave={mark} />
  </section>}
  {isExplorerPaymentTimeline&&<section className="mt-6" aria-label={ui.challenge}>
    <ExplorerMuseumPaymentTimeline locale={locale} ready={ready} saved={complete(item.slug) && !saveFailed}
      saveLabel={complete(item.slug) ? saveFailed ? ui.completedAgain : ui.saved : ui.mark}
      saveError={saveFailed ? ui.saveFailed : ""} onSave={mark} />
  </section>}
  {isExplorerPlayNote&&<section className="mt-6" aria-label={ui.challenge}>
    <ExplorerMuseumPlayNote locale={locale} ready={ready} saved={complete(item.slug) && !saveFailed}
      saveLabel={complete(item.slug) ? saveFailed ? ui.completedAgain : ui.saved : ui.mark}
      saveError={saveFailed ? ui.saveFailed : ""} onSave={mark} />
  </section>}
  {isExplorerInvention&&<section className="mt-6" aria-label={ui.challenge}>
    <ExplorerMuseumInvention locale={locale} ready={ready} saved={complete(item.slug) && !saveFailed}
      saveLabel={complete(item.slug) ? saveFailed ? ui.completedAgain : ui.saved : ui.mark}
      saveError={saveFailed ? ui.saveFailed : ""} onSave={mark} />
  </section>}
  {isExplorerOrderRepair&&<section className="mt-6" aria-label={ui.challenge}>
    <ExplorerMuseumOrderRepair locale={locale} ready={ready} saved={complete(item.slug) && !saveFailed}
      saveLabel={complete(item.slug) ? saveFailed ? ui.completedAgain : ui.saved : ui.mark}
      saveError={saveFailed ? ui.saveFailed : ""} onSave={mark} />
  </section>}
  {!showsExplorerPractice&&assessment&&(kind==="museum"||("pages" in item&&page===item.pages.length-1))&&<section className="mt-9 border-t pt-7" aria-label={ui.challenge}><h2 className="text-xl">{ui.challenge}</h2><fieldset className="mt-3"><legend className="text-lg">{assessment.question}</legend><div className="mt-4 grid gap-3">{assessment.answers.map((label,i)=><button key={label} type="button" aria-pressed={answer===i} onClick={()=>setAnswer(i)} className={`min-h-12 rounded-xl border-2 p-4 text-left ${answer===i?"border-teal bg-teal/10":"border-ink/20"}`}>{label}</button>)}</div></fieldset><p role="status" className="mt-4">{answer!==null?(answer===assessment.correct?`${reader.correct} ${assessment.explanation}`:ui.retry):""}</p>{answer===assessment.correct&&<button type="button" disabled={!ready} onClick={mark} className="mt-4 min-h-12 rounded-xl bg-teal px-5 py-3 font-semibold text-white">{complete(item.slug)?saveFailed?ui.completedAgain:ui.saved:ui.mark}</button>}<p role="status" className="mt-2 text-sm">{saveFailed?ui.saveFailed:""}</p></section>}
  {note?.sources&&<details className="mt-6 rounded-xl border border-ink/20 p-4"><summary className="min-h-11 cursor-pointer py-2 font-bold">{ui.sources}</summary><ul className="mt-3 space-y-2">{note.sources.map(source=><li key={source.url}><a className="inline-block min-h-11 py-2 text-teal-text underline" href={source.url} rel="noreferrer">{source.title}</a></li>)}</ul></details>}
  </article>{kind==="museum"&&<nav aria-label={ui.museum} className="mt-6 flex flex-wrap items-center justify-between gap-3">
    {previousRoom?<Link href={`${prefix}/${previousRoom.slug}`} className="min-h-12 rounded-xl border border-teal px-5 py-3 font-semibold text-teal-text">← {ui.previousRoom}</Link>:<span/>}
    <Link href="/museum" className="min-h-12 rounded-xl border border-teal px-5 py-3 font-semibold text-teal-text">{ui.backMuseum}</Link>
    {nextRoom?<Link href={`${prefix}/${nextRoom.slug}`} className="min-h-12 rounded-xl bg-teal px-5 py-3 font-semibold text-white">{ui.nextRoom} →</Link>:<span/>}
  </nav>}</>}
  </main></div>;
}
