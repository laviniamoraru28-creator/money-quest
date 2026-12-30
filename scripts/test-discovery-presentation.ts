import assert from "node:assert/strict";
import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {NextIntlClientProvider} from "next-intl";
import {readFileSync} from "node:fs";
import DiscoveryExperience from "../src/components/DiscoveryExperience";
import {discoveryCopy,discoveryText} from "../src/content/discovery-copy";
import {publicShortReads} from "../src/content/library-publication";
import {museumRooms,libraryBooks} from "../src/content/discovery";
import {discoveryNotes} from "../src/content/discovery-notes";
import {museumMedia} from "../src/content/museum-media";
import {laboratoryCopy} from "../src/content/laboratory-copy";
import {readerCopy} from "../src/content/reader-copy";
import {draftDiscoveryPresentation,publicDiscoveryPresentation,type DiscoveryPresentation} from "../src/lib/i18n/discovery-presentation";
import {sourceFingerprint} from "../src/lib/i18n/content-translations";
import {LOCALES,ACTIVE_LOCALES,REGIONAL_LOCALES,type Locale} from "../src/i18n/config";
import manifest from "../src/content/translations/discovery-interface.sources.json";

(globalThis as typeof globalThis & {React:typeof React}).React=React;
assert.equal(manifest.sourceHash,sourceFingerprint(discoveryCopy.en));
assert.deepEqual(manifest.locales,LOCALES);
assert.equal(Object.keys(discoveryCopy.en).length,manifest.stringsPerLocale);
assert.equal(manifest.translatedStrings,manifest.stringsPerLocale*8);
for(const locale of LOCALES){
 assert.deepEqual(Object.keys(discoveryCopy[locale]).sort(),Object.keys(discoveryCopy.en).sort());
 for(const [key,value] of Object.entries(discoveryCopy[locale])){
  assert(value.trim().length>0);assert.equal(value,value.normalize("NFC"));assert(!/[\uFFFD<>|]/u.test(value));
  const source=discoveryCopy.en[key as keyof typeof discoveryCopy.en];
  assert.deepEqual(value.match(/\{\w+\}/g)||[],source.match(/\{\w+\}/g)||[],`${locale}/${key}: placeholder parity`);
  if(locale!=="en"&&!(key==="museum"&&["de","nl"].includes(locale)))assert.notEqual(value,source,`${locale}/${key}: translated UI`);
 }
 assert.equal(REGIONAL_LOCALES[locale].split("-")[0],locale);
 assert(!discoveryText(locale,"completed",{current:"…",total:10}).includes("{"));
 assert(!discoveryText(locale,"roomPosition",{current:2,total:10}).includes("{"));
}
assert.equal(discoveryText("ro","pagePosition",{current:2,total:3}),"Pagina 2 din 3");
assert.throws(()=>discoveryText("en","pagePosition",{current:1}),/Missing library placeholder/);
const escape=(value:string)=>value.replaceAll("&","&amp;").replaceAll("'","&#x27;").replaceAll('"',"&quot;").replaceAll("<","&lt;").replaceAll(">","&gt;");
let renders=0;
function render(presentation:DiscoveryPresentation){
 const locale=presentation.locale,messages=JSON.parse(readFileSync(`messages/${locale}.json`,"utf8"));
 const result=renderToStaticMarkup(React.createElement(NextIntlClientProvider,{locale,messages,timeZone:"Europe/London",children:React.createElement(DiscoveryExperience,{presentation})}));
 renders++;return result;
}
function assertCards(presentation:DiscoveryPresentation,slugs:string[]){
 assert.deepEqual(presentation.entries.map(entry=>entry.slug),slugs);
 for(const entry of presentation.entries)assert.deepEqual(Object.keys(entry).sort(),["slug","summary","title"],"Do not serialize every detail story/quiz to the client");
}
for(const locale of LOCALES){
 for(const kind of ["museum","library"] as const){
  const publicHub=publicDiscoveryPresentation(kind,locale);assert.equal(publicHub.locale,locale);
  for(const source of kind==="museum"?museumRooms:publicShortReads){
   const publicDetail=publicDiscoveryPresentation(kind,locale,source.slug);assert.equal(publicDetail.locale,locale);assert.equal(publicDetail.item?.slug,source.slug);assert.equal(publicDetail.item?.title,draftDiscoveryPresentation(kind,locale,source.slug).item?.title);
  }
 }
 const hub=draftDiscoveryPresentation("museum",locale),hubHtml=render(hub),ui=discoveryCopy[locale];
 assertCards(hub,museumRooms.map(room=>room.slug));assert.equal(hub.item,undefined);assert.equal(hub.note,undefined);assert.equal(hub.shelves,undefined);
 for(const text of [ui.museumTitle,ui.museumIntro,ui.museumGuide,laboratoryCopy[locale].hideGuide])assert(hubHtml.includes(escape(text)),`${locale}: museum hub ${text}`);
 for(const entry of hub.entries){assert(hubHtml.includes(escape(entry.title)));assert(hubHtml.includes(escape(entry.summary)));}
 for(const kind of ["museum","library"] as const){
  const sources=kind==="museum"?museumRooms:libraryBooks;
  for(const source of sources){
   const view=draftDiscoveryPresentation(kind,locale,source.slug),item=view.item!,note=view.note!,html=render(view);
   assertCards(view,sources.map(source=>source.slug));assert.equal(item.slug,source.slug);assert.equal(item.icon,source.icon);assert.equal(view.shelves,undefined);
   assert.equal(item.quiz.correct,source.quiz.correct);assert.equal(item.quiz.answers.length,3);assert.equal(new Set(item.quiz.answers).size,3);
   assert.deepEqual(note.sources,discoveryNotes[source.slug]!.sources,"Keep canonical bibliography and URLs");
   assert.equal(note.challenges.length,3);assert.equal(new Set(note.challenges).size,3);
   const explorerPayment = kind === "museum" && source.slug === "future-money";
   const explorerBarter = kind === "museum" && source.slug === "before-money";
   const explorerCoinStamp = kind === "museum" && source.slug === "first-coins";
   const explorerShellMarket = kind === "museum" && source.slug === "strange-money";
   const explorerPaymentTimeline = kind === "museum" && source.slug === "money-through-time";
   const explorerPlayNote = kind === "museum" && source.slug === "banknote-lab";
   const explorerGoldVault = kind === "museum" && source.slug === "gold-vault";
   const explorerTravel = kind === "museum" && source.slug === "around-the-world";
   const explorerInvention = kind === "museum" && source.slug === "business-invention";
   const expectedLabels = [item.title, ui.allDiscoveries, ui.chooseChallenge, laboratoryCopy[locale].hideGuide];
   if (!explorerPayment && !explorerBarter && !explorerCoinStamp && !explorerShellMarket && !explorerPaymentTimeline && !explorerPlayNote && !explorerGoldVault && !explorerTravel && !explorerInvention) expectedLabels.push(note.challenges[0]!, readerCopy[locale].larger);
   for (const text of expectedLabels) assert(html.includes(escape(text)), `${locale}/${source.slug}: ${text}`);
   assert(html.includes(`aria-label="${escape(ui.bookPages)}"`) || html.includes(`aria-label="${escape(ui.challenge)}"`), "Keep labelled activity controls after global navigation replaces duplicate links");
   for(const label of ["Explorer (6–8)","Builder (9–11)","Strategist (12–14)"])assert(html.includes(`>${label}</option>`));
   for(const citation of note.sources??[]){assert(html.includes(escape(citation.title)));assert(html.includes(escape(citation.url)));}
   if("story" in item){
    if (explorerPayment || explorerBarter || explorerCoinStamp || explorerShellMarket || explorerPaymentTimeline || explorerPlayNote || explorerGoldVault || explorerTravel || explorerInvention) {
     const controls = explorerPayment
      ? ["data-explorer-museum-payment", "data-museum-pay"]
      : explorerBarter
       ? ['data-explorer-museum-barter="offer"', "data-barter-carrot", "data-barter-apple"]
       : explorerCoinStamp
        ? ['data-explorer-museum-coin-stamp="0"', 'data-coin-action="stamp"']
        : explorerShellMarket
         ? ['data-explorer-museum-shell-market="offer"', 'data-shell-market-offer="stone"', 'data-shell-market-offer="shell"']
         : explorerPaymentTimeline
          ? ['data-explorer-museum-payment-timeline="0"', 'data-timeline-pay="cash"']
          : explorerPlayNote
           ? ['data-explorer-museum-play-note="look"', 'data-play-note-match="moon"', 'data-play-note-match="star"']
           : explorerGoldVault
            ? ['data-market-variant="gold"', 'data-shell-market-offer="medal"', 'data-shell-market-offer="coin"']
            : explorerTravel
             ? ['data-market-variant="travel"', 'data-shell-market-offer="mountain"', 'data-shell-market-offer="anchor"']
             : ['data-explorer-museum-invention="ready"', 'data-invention-try="bag"', 'data-invention-try="basket"'];
     for (const control of controls) assert(html.includes(control), `${locale}/${source.slug}: ${control}`);
     assert(!html.includes("<fieldset"));
     assert(!html.includes(escape(item.quiz.question)));
     assert(!html.includes(escape(note.challenges[0]!)));
     if (explorerCoinStamp) assert(!html.includes("data-coin-save"), "Stamp and pay before saving");
     if (explorerShellMarket || explorerGoldVault || explorerTravel) assert(!html.includes("data-shell-market-save"), "Purchase must happen before saving");
     if (explorerPaymentTimeline) assert(!html.includes("data-timeline-save"), "Both purchases must happen before saving");
     if (explorerPlayNote) assert(!html.includes("data-play-note-save"), "Finish the play-note practice before saving");
     if (explorerInvention) assert(!html.includes("data-invention-save"), "Solve the carrying problem before saving");
     if (explorerBarter) assert(!html.includes("data-barter-save"), "Trade must happen before saving");
    } else {
     for (const text of [item.intro,item.story,item.explanation,item.activity,item.quiz.question,ui.communication]) assert(html.includes(escape(text)));
    }
    assert(html.includes(escape(museumMedia[item.slug]!.alt[locale])));
    assert(html.includes(`aria-label="${escape(ui.challenge)}"`));
   }else{
    assert.equal(item.pages.length,3);assert(html.includes(escape(item.pages[0]!.title)));assert(html.includes(escape(item.pages[0]!.text)));
    assert(html.includes(`aria-label="${escape(ui.bookPages)}"`));assert(!html.includes(`aria-label="${escape(ui.challenge)}"`),"Question remains on the final page");
   }
   if(locale!=="en")for(const phrase of ["Discovery navigation","Choose a practical challenge","Sources for grown-ups","Larger text","Read a page, then choose Next."])assert(!html.includes(phrase),`${locale}/${source.slug}: English interface leak`);
  }
 }
 {
  const library=draftDiscoveryPresentation("library",locale),html=render(library);
  assertCards(library,libraryBooks.map(book=>book.slug));assert.equal(library.shelves?.locale,locale);
  for(const text of [ui.libraryTitle,ui.libraryIntro,ui.libraryGuide])assert(html.includes(escape(text)));
  for(const book of library.shelves!.books)assert(html.includes(escape(book.title)));
 }
}
const hub=draftDiscoveryPresentation("library","en");
assert.throws(()=>render({...hub,shelves:undefined}),/complete shelf presentation/);
assert.throws(()=>draftDiscoveryPresentation("museum","ro","missing-room"),/Unknown museum/);
assert.throws(()=>draftDiscoveryPresentation("library","ro","missing-book"),/Unknown short-read/);
assert.equal(publicDiscoveryPresentation("museum","unknown").locale,"en");
const originalTitle=museumRooms[0]!.title;
try{museumRooms[0]!.title+=" changed";assert.throws(()=>draftDiscoveryPresentation("museum","ro",museumRooms[0]!.slug),/Stale translation/);}finally{museumRooms[0]!.title=originalTitle;}
const originalFeedback=discoveryNotes[libraryBooks[0]!.slug]!.feedback;
try{discoveryNotes[libraryBooks[0]!.slug]!.feedback+=" changed";assert.throws(()=>draftDiscoveryPresentation("library","ro",libraryBooks[0]!.slug),/Stale translation/);}finally{discoveryNotes[libraryBooks[0]!.slug]!.feedback=originalFeedback;}
assert.deepEqual(ACTIVE_LOCALES,LOCALES);assert.equal(renders,180);
console.log("PASS: 351 discovery UI strings, 180 successful localized component SSR renders (18 details across nine locales, nine Museum hubs, nine full Library hubs), lean cards/current detail, canonical identifiers/sources/answers, distinct age challenges, stale-source refusal and English-only gate. SSR covers the first short-read page; non-English browser interaction, global layout, actual voice quality and final editorial review remain pending.");
