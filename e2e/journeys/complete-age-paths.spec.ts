import { completeExplorerMoneyBasics } from "../fixtures/explorer-money-basics";
import {cinematicCopy} from "../../src/content/cinematic-copy";
import {readFileSync} from 'node:fs';
import {test,expect,type Page} from '@playwright/test';
import {LESSON_STRUCTURES} from '../../src/content/curriculum/structures';
import {GAME_STRUCTURES} from '../../src/game-engine/structures';
import {buildGameConfigFromStructure} from '../../src/game-engine/build-config';
import {getVariant,type GameRound} from '../../src/game-engine/types';
import {needsWantsLessonCopy} from '../../src/content/explorer-needs-wants-lesson';
import {givingLessonCopy} from '../../src/content/explorer-giving-lesson';
import {getActivityHref,getWorldCatalog} from '../../src/content/catalog';
import {WORLDS} from '../../src/content/worlds';
import {nextActivityCopy,romanianExplorerCopy} from '../../src/i18n/explorer-copy';
import {LOCALES,type Locale} from '../../src/i18n/config';

const messages=JSON.parse(readFileSync('messages/en.json','utf8'));
async function solveRound(page:Page,round:GameRound,copy=messages){
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 switch(round.mechanic){
  case 'multiple-choice':
   await page.getByRole('radio',{name:round.correctOption,exact:true}).check();
   await button(copy.lesson.checkMyAnswer).click();break;
  case 'numeric':
   await page.getByRole('spinbutton').fill(String(round.correctValue));
   await button(copy.lesson.checkMyAnswer).click();break;
  case 'sort':
   for(const item of round.items){
    await page.getByRole('group',{name:copy.game.itemsToSort,exact:true}).getByRole('button',{name:item.label,exact:true}).click();
    await button(round.buckets.find(bucket=>bucket.key===item.correctBucketKey)!.label).click();
   }
   await button(copy.game.checkMySorting).click();break;
  case 'match':
   for(const pair of round.pairs){
    await page.getByRole('group',{name:copy.game.matchThese,exact:true}).getByRole('button',{name:pair.left,exact:true}).click();
    await page.getByRole('group',{name:copy.game.withThese,exact:true}).getByRole('button',{name:pair.right,exact:true}).click();
   }break;
  case 'compare':
   await page.getByRole('button').filter({has:page.getByText(round.options.find(option=>option.key===round.correctOptionKey)!.label,{exact:true})}).click();
   await button(copy.game.checkMyChoice).click();break;
  case 'allocate':
   for(const target of round.targets){
    const category=round.categories.find(item=>item.key===target.categoryKey)!;
    expect(target.targetMinorUnits%100).toBe(0);
    for(let value=0;value<target.targetMinorUnits;value+=100)await button(copy.a11y.increaseCategory.replace('{category}',category.label)).click();
   }
   await button(copy.game.checkMyPlan).click();break;
  case 'spot':
   for(const item of round.items.filter(item=>item.isSuspicious))await button(item.text).click();
   await button(copy.game.checkWhatIFound).click();break;
  case 'mission':
   // Every mission choice is valid. Its consequence must remain visible.
   await page.getByRole('button').filter({has:page.getByText(round.choices[0]!.label,{exact:true})}).click();break;
 }
}

/** Every Explorer lesson runs its own picture-first interactive flow
 * instead of a single quiz radio; this drives each topic's exact
 * activity sequence (verified directly against the running app). */
async function completeExplorerLesson(
 page:Page,
 topicId:string,
 locale:Locale="en",
 givingRecipient?:"shelter"|"foodbank",
){
 const next=locale==='ro'?'Continuă':'Continue';
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 const sort=async (pairs:[string,string][])=>{
  const stage=page.locator('[data-explorer-picture-sort]');
  for(const [item,destination] of pairs){
   await stage.getByRole('button',{name:item,exact:true}).first().click();
   await stage.getByRole('button',{name:new RegExp('^'+destination+' [0-9]+$')}).click();
  }
  await stage.getByRole('button',{name:next,exact:true}).click();
 };
 /** digital_money replaced its picture-choice quiz with CrystalShop, a
  * practical two-purchase tap-to-pay simulation (see CrystalShop.tsx):
  * pick a product, choose an instrument, tap the terminal - twice,
  * since the first purchase only sets up the balance the second one's
  * price depends on. `data-product`/`data-method`/`data-terminal` are
  * plain HTML attributes, not translated text, so this driver needs
  * no locale branching unlike the other topics above. */
 const completeDigitalMoneyPractice=async(instrument:'card'|'phone'='card')=>{
  const shop=page.locator('[data-crystal-shop]');
  await expect(shop).toHaveAttribute('data-crystal-shop','product');
  await shop.locator('[data-product="2"]').click();
  await shop.locator(`[data-method="${instrument}"]`).click();
  await shop.locator('[data-terminal]').click();
  await expect(shop).toHaveAttribute('data-crystal-shop','product');
  await shop.locator('[data-product="1"]').click();
  await shop.locator(`[data-method="${instrument}"]`).click();
  await shop.locator('[data-terminal]').click();
  await expect(shop).toHaveAttribute('data-crystal-shop','receipt');
 };
 switch(topicId){
  case 'money_basics':{
   await completeExplorerMoneyBasics(page,locale);break;
  }
  case 'needs_wants':{
   const c=needsWantsLessonCopy[locale];
   await sort([[c.food,c.needLabel],[c.water,c.needLabel],[c.toyCar,c.wantLabel],[c.candy,c.wantLabel]]);
   await page.locator('[data-pack="food"]').click();
   await page.locator('[data-pack="water"]').click();
   await page.locator('[data-picnic-go]').click();break;
  }
  case 'saving':{
   const jar=page.locator('[data-explorer-saving-jar]');
   const coins=jar.locator('button[draggable]');
   const currency = await page.locator('#currency-select').inputValue();
   await expect(coins).toHaveCount(currency === 'RON' ? 11 : 6);
   for(const coin of await coins.all())await coin.click();
   await jar.getByRole('button',{name:next,exact:true}).click();
   for (let deposit = 0; deposit < 2; deposit++) {
    await page.locator('[data-saving-coin]').click();
    await page.locator('[data-saving-bank]').click();
   }
   await page.locator('[data-redeem]').click();break;
  }
  case 'currencies':{
   for (const code of ['GBP','RON','EUR','USD','CHF','JPY']) {
    const purse = page.locator(`[data-travel-purse="${code}"]`);
    await purse.locator(`[data-travel-cash="${code}"]`).click();
    await purse.locator('[data-travel-place]').click();
    await purse.locator('[data-travel-go]').click();
   }
   break;
  }
  case 'scams':{
   for (const item of ['cash','card']) {
    await page.locator(`[data-safety-object="${item}"]`).click();
    await page.locator('[data-safe]').click();
   }
   await page.locator('[data-cover]').click();
   await page.locator('[data-dismiss]').click();
   await page.locator('[data-ask]').click();
   await expect(page.locator('[data-safety]')).toHaveAttribute('data-safety','done');
   break;
  }
  case 'long_term_thinking':{
   const plan = page.locator('[data-weekly-saving]');
   for (let week = 0; week < 4; week++) {
    await expect(plan.locator('[data-week-goal]')).toHaveCount(0);
    await plan.locator('[data-week-deposit]').click();
    await expect(plan.getByRole('status')).toContainText(`${week+1}/4`);
   }
   await plan.locator('[data-week-goal]').click();
   break;
  }
  case 'giving':{
   const c=givingLessonCopy[locale];
   const stage=page.locator('[data-explorer-picture-sort]');
   for(const [item,destination] of [[c.coinLabel,c.giveBox],...[1,2,3,4].map((): [string,string]=>[c.coinLabel,c.keepBox])] as [string,string][]){
    await stage.getByRole('button',{name:item,exact:true}).first().click();
    await stage.getByRole('button',{name:new RegExp('^'+destination+' [0-9]+$')}).click();
   }
   await stage.getByRole('button',{name:c.next,exact:true}).click();
   const recipient=givingRecipient??(locale==='en'?'shelter':'foodbank');
   await button(recipient==='shelter'?c.cause1:c.cause2).click();
   const transfer = page.locator('[data-gift-recipient]');
   await expect(transfer).toHaveAttribute('data-gift-recipient',recipient);
   const send = transfer.getByRole('button',{name:c.sendChoice,exact:true});
   await send.click();
   await expect(send).toBeDisabled();
   await expect(transfer.getByRole('status')).toContainText(c.success);
   break;
  }
  case 'digital_money':
   await completeDigitalMoneyPractice();break;
  case 'investing_basics':{
   const scene = page.locator('[data-investment-practice]');
   for (const value of [3,4,2]) {
    await expect(scene.locator('[data-practice-value]')).toHaveAttribute('data-practice-value',String(value));
    await scene.locator('[data-investment-next]').click();
   }
   break;
  }
  case 'junior_isa':
   await expect(page.locator('[data-family-deposit]')).toHaveCount(0);
   await page.locator('[data-invite-adult]').click();
   await page.locator('[data-family-deposit]').click();
   break;
  default:
   throw new Error(`No Explorer completion dispatcher for topic ${topicId}`);
 }
}

for(const band of ['explorer','strategist'] as const)test(`${band}: complete every core lesson and standard game through the controls`,async({page})=>{
 test.setTimeout(600000);
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/en/play');
 await page.getByRole('button',{name:band==='explorer'?/Explorer.*6-8/:/Strategist.*12-14/}).click();
 const expectedIds:string[]=[];
 for(const lesson of LESSON_STRUCTURES.filter(item=>item.ageBand===band)){
  await test.step(lesson.id,async()=>{
   await page.goto(`/en/play/world/${lesson.worldId}/lesson/${lesson.id}`);
   if(band==='explorer')await completeExplorerLesson(page,lesson.topicId);
   else{
    await page.getByRole('radio',{name:messages.curriculum[lesson.id].quiz.correctAnswer,exact:true}).check();
    await page.getByRole('button',{name:messages.lesson.checkMyAnswer,exact:true}).click();
   }
   if (band === 'explorer') {
    await expect(page.locator('#mission-result')).toBeVisible();
    await expect.poll(() => page.evaluate(() =>
     JSON.parse(localStorage.getItem('moneyquest_local_progress_v1')!).completedActivityIds as string[]
    )).toContain(lesson.id);
   } else {
    await expect(page.getByText(messages.activityGuide.lessonComplete,{exact:true})).toBeVisible();
   }
   expectedIds.push(lesson.id);
  });
 }
 for(const structure of GAME_STRUCTURES.filter(item=>item.variants.some(variant=>variant.ageBand===band&&variant.difficulty==='standard'))){
  await test.step(structure.key,async()=>{
   const id=`game-${band}-${structure.key}`;
   const variant=getVariant(buildGameConfigFromStructure(structure,messages.games[structure.key]),band,'standard')!;
   await page.goto(`/en/play/world/${structure.worldId}/game/${id}`);
   for(let i=0;i<variant.rounds.length;i++){
    const round=variant.rounds[i]!;
    await expect(page.getByText(round.prompt,{exact:true})).toBeVisible();
    await solveRound(page,round);
    if(i<variant.rounds.length-1){
     await expect(page.getByText(round.explanation,{exact:true})).toBeVisible();
     await page.getByRole('button',{name:messages.game.nextRound,exact:true}).click();
    }
   }
   await expect(page.getByRole('heading',{name:messages.game.questComplete,exact:true})).toBeVisible();
   expectedIds.push(id);
  });
 }
 await page.reload();
 const progress=await page.evaluate(()=>JSON.parse(localStorage.getItem('moneyquest_local_progress_v1')!));
 expect(progress.completedActivityIds.slice().sort()).toEqual(expectedIds.slice().sort());
 expect(new Set(progress.completedActivityIds).size).toBe(expectedIds.length);
 expect(progress.xpTotal).toBeGreaterThan(0);
 expect(errors).toEqual([]);
});

for(const locale of ['ro','en'] as const)test(`${locale}: Explorer follows the full mobile learning route in order`,async({page},info)=>{
 test.skip(info.project.name!=='mobile-chrome','runs one Android-sized browser per language');
 test.setTimeout(600_000);
 const copy=JSON.parse(readFileSync(`messages/${locale}.json`,'utf8'));
 const progress=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('moneyquest_local_progress_v1')!));
 const itinerary=WORLDS.flatMap(world=>getWorldCatalog(world.id,'explorer',key=>key));
 await page.goto(`/${locale}`);
 await page.getByRole('link',{name:new RegExp(locale==='ro'?romanianExplorerCopy.play.earlyLearner:copy.play.earlyLearner)}).click();
 await page.getByRole("button",{name:"Avatar 1",exact:true}).click();
 await page.getByRole("button",{name:cinematicCopy[locale][1],exact:true}).click();
 await page.getByRole("button",{name:cinematicCopy[locale][2],exact:true}).click();
 await page.getByRole("button",{name:"Money Quest",exact:true}).click();
 await page.getByRole("link",{name:cinematicCopy[locale][3],exact:true}).click();
 await page.getByRole('link',{name:/Coin Cove/}).click();
 await page.locator(`main a[href$="${itinerary[0]!.id}"]`).click();
 const expected:string[]=[];
 for(const entry of itinerary){
  await test.step(entry.id,async()=>{
   await expect(page).toHaveURL(new RegExp(getActivityHref(entry.worldId,entry)+'$'));
   if(entry.activityType==='lesson')await completeExplorerLesson(page,entry.topicId,locale);
   else {
    const key=entry.id.slice('game-explorer-'.length);
    const structure=GAME_STRUCTURES.find(game=>game.key===key)!;
    const variant=getVariant(buildGameConfigFromStructure(structure,copy.games[key]),'explorer','standard')!;
    for(const [index,round] of variant.rounds.entries()){
     await expect(page.getByText(round.prompt,{exact:true})).toBeVisible();
     await solveRound(page,round,copy);
     if(index<variant.rounds.length-1)await page.getByRole('button',{name:copy.game.nextRound,exact:true}).click();
    }
   }
   expected.push(entry.id);
   await expect.poll(async()=> (await progress()).completedActivityIds).toEqual(expected);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   if(entry!==itinerary.at(-1))await page.getByRole('button',{name:nextActivityCopy[locale],exact:true}).click();
  });
 }
 const saved=await progress();
 await page.reload();
 expect(await progress()).toEqual(saved);
});

for (const [index,locale] of LOCALES.entries()) {
 test(`Explorer donation in ${locale} preserves the recipient and awards once on replay`, async ({page}) => {
  const recipient=index%2===0?'shelter':'foodbank';
  const lesson = LESSON_STRUCTURES.find(item => item.ageBand === 'explorer' && item.topicId === 'giving')!;
  await page.addInitScript(() => {
   if (!localStorage.getItem('moneyquest_local_progress_v1')) {
    localStorage.setItem('moneyquest_local_progress_v1',JSON.stringify({ageBand:'explorer'}));
   }
  });
  await page.goto(`/${locale}/play/world/${lesson.worldId}/lesson/${lesson.id}`);
  const wallet = () => page.evaluate(() => JSON.parse(localStorage.getItem('moneyquest_local_progress_v1')!).walletBalanceMinorUnits ?? 0);
  const before = await wallet();
  await completeExplorerLesson(page,'giving',locale,recipient);
  await expect.poll(wallet).toBeGreaterThan(before);
  const earned = await wallet();
  await page.reload();
  await completeExplorerLesson(page,'giving',locale,recipient);
  expect(await wallet()).toBe(earned);
 });
}
)}).click();
   }
   await stage.getByRole('button',{name:c.next,exact:true}).click();
   const recipient=givingRecipient??(locale==='en'?'shelter':'foodbank');
   await button(recipient==='shelter'?c.cause1:c.cause2).click();
   const transfer = page.locator('[data-gift-recipient]');
   await expect(transfer).toHaveAttribute('data-gift-recipient',recipient);
   const send = transfer.getByRole('button',{name:c.sendChoice,exact:true});
   await send.click();
   await expect(send).toBeDisabled();
   await expect(transfer.getByRole('status')).toContainText(c.success);
   break;
  }
  case 'digital_money':
   await completeDigitalMoneyPractice();break;
  case 'investing_basics':{
   const scene = page.locator('[data-investment-practice]');
   for (const value of [3,4,2]) {
    await expect(scene.locator('[data-practice-value]')).toHaveAttribute('data-practice-value',String(value));
    await scene.locator('[data-investment-next]').click();
   }
   break;
  }
  case 'junior_isa':
   await expect(page.locator('[data-family-deposit]')).toHaveCount(0);
   await page.locator('[data-invite-adult]').click();
   await page.locator('[data-family-deposit]').click();
   break;
  default:
   throw new Error(`No Explorer completion dispatcher for topic ${topicId}`);
 }
}

for(const band of ['explorer','strategist'] as const)test(`${band}: complete every core lesson and standard game through the controls`,async({page})=>{
 test.setTimeout(600000);
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/en/play');
 await page.getByRole('button',{name:band==='explorer'?/Explorer.*6-8/:/Strategist.*12-14/}).click();
 const expectedIds:string[]=[];
 for(const lesson of LESSON_STRUCTURES.filter(item=>item.ageBand===band)){
  await test.step(lesson.id,async()=>{
   await page.goto(`/en/play/world/${lesson.worldId}/lesson/${lesson.id}`);
   if(band==='explorer')await completeExplorerLesson(page,lesson.topicId);
   else{
    await page.getByRole('radio',{name:messages.curriculum[lesson.id].quiz.correctAnswer,exact:true}).check();
    await page.getByRole('button',{name:messages.lesson.checkMyAnswer,exact:true}).click();
   }
   if (band === 'explorer') {
    await expect(page.locator('#mission-result')).toBeVisible();
    await expect.poll(() => page.evaluate(() =>
     JSON.parse(localStorage.getItem('moneyquest_local_progress_v1')!).completedActivityIds as string[]
    )).toContain(lesson.id);
   } else {
    await expect(page.getByText(messages.activityGuide.lessonComplete,{exact:true})).toBeVisible();
   }
   expectedIds.push(lesson.id);
  });
 }
 for(const structure of GAME_STRUCTURES.filter(item=>item.variants.some(variant=>variant.ageBand===band&&variant.difficulty==='standard'))){
  await test.step(structure.key,async()=>{
   const id=`game-${band}-${structure.key}`;
   const variant=getVariant(buildGameConfigFromStructure(structure,messages.games[structure.key]),band,'standard')!;
   await page.goto(`/en/play/world/${structure.worldId}/game/${id}`);
   for(let i=0;i<variant.rounds.length;i++){
    const round=variant.rounds[i]!;
    await expect(page.getByText(round.prompt,{exact:true})).toBeVisible();
    await solveRound(page,round);
    if(i<variant.rounds.length-1){
     await expect(page.getByText(round.explanation,{exact:true})).toBeVisible();
     await page.getByRole('button',{name:messages.game.nextRound,exact:true}).click();
    }
   }
   await expect(page.getByRole('heading',{name:messages.game.questComplete,exact:true})).toBeVisible();
   expectedIds.push(id);
  });
 }
 await page.reload();
 const progress=await page.evaluate(()=>JSON.parse(localStorage.getItem('moneyquest_local_progress_v1')!));
 expect(progress.completedActivityIds.slice().sort()).toEqual(expectedIds.slice().sort());
 expect(new Set(progress.completedActivityIds).size).toBe(expectedIds.length);
 expect(progress.xpTotal).toBeGreaterThan(0);
 expect(errors).toEqual([]);
});

for(const locale of ['ro','en'] as const)test(`${locale}: Explorer follows the full mobile learning route in order`,async({page},info)=>{
 test.skip(info.project.name!=='mobile-chrome','runs one Android-sized browser per language');
 test.setTimeout(600_000);
 const copy=JSON.parse(readFileSync(`messages/${locale}.json`,'utf8'));
 const progress=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('moneyquest_local_progress_v1')!));
 const itinerary=WORLDS.flatMap(world=>getWorldCatalog(world.id,'explorer',key=>key));
 await page.goto(`/${locale}`);
 await page.getByRole('link',{name:new RegExp(locale==='ro'?romanianExplorerCopy.play.earlyLearner:copy.play.earlyLearner)}).click();
 await page.getByRole("button",{name:"Avatar 1",exact:true}).click();
 await page.getByRole("button",{name:cinematicCopy[locale][1],exact:true}).click();
 await page.getByRole("button",{name:cinematicCopy[locale][2],exact:true}).click();
 await page.getByRole("button",{name:"Money Quest",exact:true}).click();
 await page.getByRole("link",{name:cinematicCopy[locale][3],exact:true}).click();
 await page.getByRole('link',{name:/Coin Cove/}).click();
 await page.locator(`main a[href$="${itinerary[0]!.id}"]`).click();
 const expected:string[]=[];
 for(const entry of itinerary){
  await test.step(entry.id,async()=>{
   await expect(page).toHaveURL(new RegExp(getActivityHref(entry.worldId,entry)+'$'));
   if(entry.activityType==='lesson')await completeExplorerLesson(page,entry.topicId,locale);
   else {
    const key=entry.id.slice('game-explorer-'.length);
    const structure=GAME_STRUCTURES.find(game=>game.key===key)!;
    const variant=getVariant(buildGameConfigFromStructure(structure,copy.games[key]),'explorer','standard')!;
    for(const [index,round] of variant.rounds.entries()){
     await expect(page.getByText(round.prompt,{exact:true})).toBeVisible();
     await solveRound(page,round,copy);
     if(index<variant.rounds.length-1)await page.getByRole('button',{name:copy.game.nextRound,exact:true}).click();
    }
   }
   expected.push(entry.id);
   await expect.poll(async()=> (await progress()).completedActivityIds).toEqual(expected);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   if(entry!==itinerary.at(-1))await page.getByRole('button',{name:nextActivityCopy[locale],exact:true}).click();
  });
 }
 const saved=await progress();
 await page.reload();
 expect(await progress()).toEqual(saved);
});

for (const locale of ['en','ro'] as const) {
 test(`Explorer donation in ${locale} preserves the recipient and awards once on replay`, async ({page}) => {
  const lesson = LESSON_STRUCTURES.find(item => item.ageBand === 'explorer' && item.topicId === 'giving')!;
  await page.addInitScript(() => {
   if (!localStorage.getItem('moneyquest_local_progress_v1')) {
    localStorage.setItem('moneyquest_local_progress_v1',JSON.stringify({ageBand:'explorer'}));
   }
  });
  await page.goto(`/${locale}/play/world/${lesson.worldId}/lesson/${lesson.id}`);
  const wallet = () => page.evaluate(() => JSON.parse(localStorage.getItem('moneyquest_local_progress_v1')!).walletBalanceMinorUnits ?? 0);
  const before = await wallet();
  await completeExplorerLesson(page,'giving',locale);
  await expect.poll(wallet).toBeGreaterThan(before);
  const earned = await wallet();
  await page.reload();
  await completeExplorerLesson(page,'giving',locale);
  expect(await wallet()).toBe(earned);
 });
}
