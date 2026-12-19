"use client";

import {SaveForLater} from "./SaveForLater";
import {SafetyPractice} from "./SafetyPractice";
import {TravelPurse} from "./TravelPurse";
import {PicnicBasket} from "./PicnicBasket";
import {ChangeTray} from "./ChangeTray";
import Image from "next/image";
import {ReadAloudButton} from "@/components/ui/ReadAloudButton";
import {useState} from "react";
import {useLocale} from "next-intl";
import {ExplorerPictureSort} from "@/components/explorer/ExplorerPictureSort";
import {ExplorerCoinCount} from "@/components/explorer/ExplorerCoinCount";
import {ExplorerSavingJar} from "@/components/explorer/ExplorerSavingJar";
import {ExplorerMiniShop} from "@/components/explorer/ExplorerMiniShop";
import {explorerOtherTopics, explorerScenario} from "@/content/explorer-other-lessons";
import {longtermLessonCopy} from "@/content/explorer-longterm-lesson";
import {givingLessonCopy} from "@/content/explorer-giving-lesson";
import {investingLessonCopy} from "@/content/explorer-investing-lesson";
import {moneyBasicsLessonCopy} from "@/content/explorer-money-basics-lesson";
import {needsWantsLessonCopy} from "@/content/explorer-needs-wants-lesson";
import {isSupportedLocale, type Locale} from "@/i18n/config";
import {explorerSpeechLang} from "@/lib/explorer/speech-lang";
import {useLocalProgress} from "@/lib/local-progress/use-local-progress";
import {LearningCash} from "./LearningCash";
import {learningAmount} from "@/lib/currency/learning-currency";

/** Topics with their own dedicated multi-activity flow below, instead of
 * the single generic two-option scenario question every other topic in
 * explorerOtherTopics still falls back to. */

type Copy = {intro:string;listen:string;next:string;success:string;retry:string;coin:string;add:string;remove:string;check:string;count:string;needs:string;food:string;toy:string;save:string;jar:string;spend:string;done:string};
const fields=(["intro","listen","next","success","retry","coin","add","remove","check","count","needs","food","toy","save","jar","spend","done"] as const);
const rows:Record<Locale,string>={
 en:"Let's learn with pictures!|Listen|Continue|Great job!|Try again|Coin|Add|Take away|Check|Put 3 coins in the piggy bank.|Which one do we need first?|Food|Toy|Let's save money.|Piggy bank|Spend now|You finished!",
 ro:"Învățăm cu imagini!|Ascultă|Continuă|Bravo!|Mai încearcă|Monedă|Adaugă|Scoate|Verifică|Pune 3 monede în pușculiță.|De ce avem nevoie mai întâi?|Mâncare|Jucărie|Hai să economisim.|Pușculiță|Cheltuim acum|Ai terminat!",
 es:"¡Aprendemos con imágenes!|Escuchar|Continuar|¡Muy bien!|Inténtalo otra vez|Moneda|Añadir|Quitar|Comprobar|Pon 3 monedas en la hucha.|¿Qué necesitamos primero?|Comida|Juguete|Vamos a ahorrar.|Hucha|Gastar ahora|¡Terminaste!",
 fr:"Apprenons avec des images !|Écouter|Continuer|Bravo !|Réessaie|Pièce|Ajouter|Enlever|Vérifier|Mets 3 pièces dans la tirelire.|De quoi avons-nous besoin d'abord ?|Nourriture|Jouet|Économisons.|Tirelire|Dépenser maintenant|Tu as terminé !",
 de:"Lernen wir mit Bildern!|Anhören|Weiter|Super gemacht!|Versuch es noch einmal|Münze|Hinzufügen|Wegnehmen|Prüfen|Lege 3 Münzen ins Sparschwein.|Was brauchen wir zuerst?|Essen|Spielzeug|Lass uns sparen.|Sparschwein|Jetzt ausgeben|Geschafft!",
 it:"Impariamo con le immagini!|Ascolta|Continua|Bravo!|Riprova|Moneta|Aggiungi|Togli|Controlla|Metti 3 monete nel salvadanaio.|Di cosa abbiamo bisogno prima?|Cibo|Giocattolo|Risparmiamo.|Salvadanaio|Spendere ora|Hai finito!",
 pt:"Vamos aprender com imagens!|Ouvir|Continuar|Muito bem!|Tenta novamente|Moeda|Adicionar|Retirar|Verificar|Põe 3 moedas no mealheiro.|De que precisamos primeiro?|Comida|Brinquedo|Vamos poupar.|Mealheiro|Gastar agora|Terminaste!",
 nl:"Leren met plaatjes!|Luisteren|Verder|Goed gedaan!|Probeer opnieuw|Munt|Toevoegen|Wegnemen|Controleren|Doe 3 munten in de spaarpot.|Wat hebben we eerst nodig?|Eten|Speelgoed|Laten we sparen.|Spaarpot|Nu uitgeven|Klaar!",
 pl:"Uczymy się z obrazkami!|Posłuchaj|Dalej|Brawo!|Spróbuj ponownie|Moneta|Dodaj|Zabierz|Sprawdź|Włóż 3 monety do skarbonki.|Czego potrzebujemy najpierw?|Jedzenie|Zabawka|Oszczędzajmy.|Skarbonka|Wydać teraz|Gotowe!"
};
const copy=Object.fromEntries(Object.entries(rows).map(([locale,row])=>{
 const values=row.split("|");if(values.length!==fields.length)throw new Error(`Explorer copy missing: ${locale}`);
 return [locale,Object.fromEntries(fields.map((field,index)=>[field,values[index]]))];
})) as Record<Locale,Copy>;

const moneyRepresentations: Partial<Record<string, "cash" | "digital" | "cash digital">> = {
 money_basics: "cash digital",
 saving: "cash",
 currencies: "cash",
 scams: "cash digital",
 long_term_thinking: "digital",
 giving: "cash",
 junior_isa: "digital",
};

export function ExplorerInteractiveLesson({topicId,onComplete}:{
 topicId:string;onComplete:()=>void;
}) {
 const {state:{currencyCode}}=useLocalProgress();
 const requested=useLocale();
 const locale=isSupportedLocale(requested)?requested:"en";
 const t=copy[locale];
 const [stage,setStage]=useState(0);
 const [recipient,setRecipient]=useState<"shelter"|"foodbank">("shelter");
 const [finished,setFinished]=useState(false);
 const [mismatch,setMismatch]=useState(false);
 const [discovered,setDiscovered]=useState<string[]>([]);
 const complete=()=>{
   if(finished)return;
   setFinished(true);
   onComplete();
 };
 const juniorGuide = topicId === "junior_isa" ? explorerScenario(locale,"junior_isa") : null;
 if(!(["money_basics","needs_wants","saving",...explorerOtherTopics] as string[]).includes(topicId))return null;
 return <section data-explorer-interactive-lesson data-money-representations={moneyRepresentations[topicId]} className="flex flex-col gap-5">
   {topicId!=="money_basics" && topicId!=="saving" && topicId!=="needs_wants" && topicId!=="currencies" && topicId!=="scams" && <h2 className="text-[1.375rem] font-bold leading-snug sm:text-lg">{t.intro}</h2>}
   {topicId==="money_basics" && (() => {
     const m = moneyBasicsLessonCopy[locale];
     const items = [
       {id:"coin", image:"coins", label:m.coin, desc:m.coinDesc},
       {id:"banknote", image:"banknote", label:m.banknote, desc:m.banknoteDesc},
       {id:"card", image:"card", label:m.card, desc:m.cardDesc},
     ] as const;
     const target=items[[1,0,2][discovered.length]??0]!;
     const picture=(id:string)=>id==="card"?<Image src="/images/money-quest/money/card.webp" alt="" width={70} height={70}/>:<LearningCash kind={id==="coin"?"coin":"note"}/>;
     if(stage===0) return <section data-explorer-discover className="rounded-3xl bg-cream p-4 text-center">
       <ReadAloudButton text={target.label+". "+target.desc} uiLocale={explorerSpeechLang()}/>
       <div className="mx-auto my-4 flex min-h-24 w-36 items-center justify-center rounded-xl border-2 border-dashed border-teal bg-white" role="img" aria-label={target.label}>{picture(target.id)}</div>
       <div className="flex flex-wrap justify-center gap-2">{items.map(item=><button type="button" key={item.id} data-match={item.id} aria-label={item.label}
         className={"min-h-20 min-w-20 rounded-xl border-2 border-teal bg-white p-2" + (mismatch && item.id===target.id ? " outline outline-4 outline-offset-2 outline-teal" : "")}
         onClick={()=>{if(item.id!==target.id){setMismatch(true);return;}setMismatch(false);setDiscovered([...discovered,item.id]);if(discovered.length===2)setStage(1);}}>
         {picture(item.id)}</button>)}</div><p role="status">{mismatch && <><span aria-hidden="true" className="inline-flex items-center gap-2">↻ {picture(target.id)}</span><span className="sr-only">{m.retry} {target.label}</span></>}</p>
     </section>;
     if (stage === 1) return <ExplorerCoinCount key="stage-1" target={3} prompt={t.count} coinLabel={t.coin} addLabel={t.add} removeLabel={t.remove}
       checkLabel={t.check} nextLabel={t.next} successMessage={t.success} retryMessage={t.retry}
       onComplete={()=>setStage(2)}/>;
     if (stage === 2) return <ExplorerMiniShop key="stage-2" locale={locale} onComplete={()=>setStage(3)}/>;
     if(stage===3) return <ChangeTray locale={locale} onComplete={()=>setStage(4)}/>;
     return <section data-link-debit className="rounded-3xl bg-cream p-4 text-center">
       <ReadAloudButton text={m.cardDesc} uiLocale={explorerSpeechLang()}/>
       <div aria-hidden="true" className="mx-auto w-fit text-3xl">{picture("card")}↓</div>
       <div className="flex justify-center gap-2"><button type="button" aria-label={m.coin} className="min-h-20 min-w-20 rounded-xl border-2 bg-white" onClick={()=>setMismatch(true)}>{picture("coin")}</button>
       <button type="button" data-link-account aria-label={m.bankAccount} className="min-h-20 min-w-20 rounded-xl border-2 bg-white px-3 text-2xl" onClick={()=>{setMismatch(false);complete();}}>🏦 {learningAmount(finished?2:3,locale,currencyCode)}</button></div>
       <p role="status">{finished?"✓":mismatch?"↻":""}<span className="sr-only">{finished?m.success:mismatch?m.retry:""}</span></p>
     </section>;
   })()}
   {topicId==="needs_wants" && (() => {
     const c = needsWantsLessonCopy[locale];
     if (stage === 0) return <ExplorerPictureSort
       key="stage-0" prompt={c.sortPrompt}
       items={[
         {id:"food", symbol:"🍎", label:c.food, destinationId:"need"},
         {id:"water", symbol:"💧", label:c.water, destinationId:"need"},
         {id:"car", symbol:"🚗", label:c.toyCar, destinationId:"want"},
         {id:"candy", symbol:"🍬", label:c.candy, destinationId:"want"},
       ]}
       destinations={[
         {id:"need", symbol:"✅", label:c.needLabel},
         {id:"want", symbol:"⭐", label:c.wantLabel},
       ]}
       nextLabel={t.next} tryAgainMessage={c.retry} successMessage={c.success}
       onComplete={()=>setStage(1)}/>;
     return <PicnicBasket locale={locale} onComplete={complete}/>;
   })()}
   {topicId==="saving" && (() => {
     if(stage===0) return <ExplorerSavingJar key="jar" nextLabel={t.next} onComplete={()=>setStage(1)}/>;
     return <SaveForLater locale={locale} onComplete={complete}/>;
   })()}
   {topicId==="currencies" && <TravelPurse locale={locale} onComplete={complete}/>}
   {topicId==="scams" && <SafetyPractice locale={locale} onComplete={complete}/>}
   {topicId==="long_term_thinking" && (() => {
     const c = longtermLessonCopy[locale];
     const weeks = [c.week1, c.week2, c.week3, c.week4];
     return <section data-weekly-saving className="space-y-4 rounded-3xl border-2 border-teal bg-cream p-4 text-center">
       <ReadAloudButton text={stage < 4 ? weeks[stage] + ". " + c.planSave : c.planReach} uiLocale={explorerSpeechLang()}/>
       <div aria-hidden="true" className="text-3xl">📅 → 📱 → 🏦 → 🚲</div>
       <div role="status" className="text-2xl">{weeks[Math.min(stage,3)]} · 🏦 {stage}/4</div>
       <div aria-hidden="true" className="text-3xl">{"▰".repeat(stage)}{"◯".repeat(4-stage)}</div>
       {stage < 4 ? <button type="button" data-week-deposit data-digital-deposit aria-label={c.planSave}
         className="min-h-20 rounded-xl border-2 border-teal bg-white px-5 text-3xl"
         onClick={()=>setStage(stage+1)}>📱 → 🏦</button> :
         <button type="button" data-week-goal disabled={finished} aria-label={c.planReach}
           className="min-h-20 rounded-xl border-2 border-teal bg-white px-5 text-3xl"
           onClick={complete}>{finished ? "🚲 ✓" : "🏦 → 🚲"}</button>}
     </section>;
   })()}
   {topicId==="giving" && (() => {
     const c = givingLessonCopy[locale];
     if (stage === 0) return <ExplorerPictureSort
       key="stage-0" prompt={c.prompt1} interchangeableItems
       items={[
         {id:"c1", symbol:"🪙", label:c.coinLabel, destinationId:"give"},
         {id:"c2", symbol:"🪙", label:c.coinLabel, destinationId:"keep"},
         {id:"c3", symbol:"🪙", label:c.coinLabel, destinationId:"keep"},
         {id:"c4", symbol:"🪙", label:c.coinLabel, destinationId:"keep"},
         {id:"c5", symbol:"🪙", label:c.coinLabel, destinationId:"keep"},
       ]}
       destinations={[
         {id:"give", symbol:"❤️", label:c.giveBox},
         {id:"keep", symbol:"👛", label:c.keepBox},
       ]}
       nextLabel={t.next} tryAgainMessage={c.retry} successMessage={c.remainderMessage}
       onComplete={()=>setStage(1)}/>;
     const causes = [
       {id:"shelter", label:c.cause1, symbol:"🐾"},
       {id:"foodbank", label:c.cause2, symbol:"🥫"},
     ] as const;
     if (stage === 1) return <section className="space-y-4 rounded-3xl bg-cream p-4">
       <ReadAloudButton text={c.prompt2} uiLocale={explorerSpeechLang()}/>
       <div aria-hidden="true" className="text-center text-4xl">🪙 → ❤️</div>
       <div className="grid grid-cols-2 gap-4">
         {causes.map(cause=><button type="button" key={cause.id} aria-label={cause.label}
           onClick={()=>{setRecipient(cause.id);setStage(2);}}
           className="min-h-24 rounded-2xl border-2 border-teal bg-white text-5xl">
           {cause.symbol}
         </button>)}
       </div>
     </section>;
     const cause = causes.find(option=>option.id===recipient)!;
     return <section data-gift-recipient={recipient} className="space-y-4 rounded-3xl border-2 border-teal bg-cream p-4 text-center">
       <ReadAloudButton text={finished ? c.success : c.sendChoice} uiLocale={explorerSpeechLang()}/>
       <div role="status" aria-atomic="true" className="flex items-center justify-evenly rounded-2xl bg-white p-4 text-4xl">
         <span aria-hidden="true">👛 {finished ? "✓" : "🪙"}</span>
         <span aria-hidden="true">→</span>
         <span aria-hidden="true">{cause.symbol} {finished && "🪙"}</span>
         <span className="sr-only">{cause.label}. {finished ? c.success : c.sendChoice}</span>
       </div>
       <button type="button" disabled={finished} aria-label={c.sendChoice} onClick={complete}
         className="min-h-14 min-w-24 rounded-2xl bg-teal text-3xl text-white">
         {finished ? "✓" : "🪙 →"}
       </button>
     </section>;
   })()}
   {topicId==="investing_basics" && (() => {
     const c = investingLessonCopy[locale];
     const amount = stage === 0 ? 3 : stage === 1 ? 4 : 2;
     return <section data-investment-practice className="space-y-4 rounded-3xl border-2 border-teal bg-cream p-4 text-center">
       <ReadAloudButton text={stage === 0 ? c.investingChoice : c.upOrDown} uiLocale={explorerSpeechLang()}/>
       <div className="rounded-xl bg-white p-3 text-2xl" aria-label={c.savingChoice}>🫙 · 🪙🪙🪙</div>
       <div role="status" className="rounded-xl bg-white p-3 text-2xl">
         <span className="sr-only">{c.investingChoice}</span>
         <span aria-hidden="true">{["🌰","🌱","🌿"][stage]} · </span>
         <span data-practice-value={amount}>{stage === 1 ? "↑ " : stage === 2 ? "↓ " : ""}<span className="sr-only">{amount}</span><span aria-hidden="true">{"🪙".repeat(amount)}</span></span>
       </div>
       <button type="button" data-investment-next disabled={finished} aria-label={c.next}
         className="min-h-20 min-w-24 rounded-xl border-2 border-teal bg-white text-3xl"
         onClick={()=>{if(stage < 2)setStage(stage+1);else complete();}}>
         {stage < 2 ? "📅 →" : "✓"}
       </button>
     </section>;
   })()}
   {juniorGuide && <section data-guided-saving className="space-y-4 rounded-3xl border-2 border-teal bg-cream p-4 text-center">
     <ReadAloudButton text={stage===0 ? juniorGuide.prompt : juniorGuide.correct} uiLocale={explorerSpeechLang()}/>
     <div aria-hidden="true" className="text-3xl">🧒 → 🧑‍🤝‍🧑 → 🏦</div>
     {stage===0 ? <button type="button" data-invite-adult aria-label={juniorGuide.correct}
       className="min-h-20 min-w-24 rounded-xl border-2 border-teal bg-white text-3xl" onClick={()=>setStage(1)}>🧑‍🤝‍🧑 ＋</button> :
       <div className="space-y-3"><div role="status">{juniorGuide.correct} ✓</div>
         <button type="button" data-family-deposit disabled={finished} aria-label={longtermLessonCopy[locale].planSave}
           className="min-h-20 min-w-24 rounded-xl border-2 border-teal bg-white text-3xl"
           onClick={complete}>{finished ? "🏦 🪙 ✓" : "🪙 → 🏦"}</button>
       </div>}
   </section>}
   {finished&&<p role="status" className="rounded-xl bg-teal/10 p-4 text-xl font-bold">{t.done}</p>}
 </section>;
}
