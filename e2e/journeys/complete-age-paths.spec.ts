import { demandDecisions, demandEvidenceLabels } from "../../src/content/entrepreneur-quest/demand-decisions";
import { completeExplorerMoneyBasics } from "../fixtures/explorer-money-basics";
import {openBuilderTask} from '../fixtures/builder-scenes';
import englishMessages from '../../messages/en.json';
const enEntrepreneurStages = englishMessages.entrepreneurQuest.stages;
import {certificateCopy} from "../../src/content/certificate-copy";
import {cinematicCopy,skipScene} from "../../src/content/cinematic-copy";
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
import {explorerAiCopy} from '../../src/content/explorer-ai-copy';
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


for(const band of ['explorer','builder','strategist'] as const)test(`${band}: complete every core lesson and standard game through the controls`,async({page})=>{
 test.setTimeout(600000);
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/en');
 await page.locator(`.mq-age-portal[href*="band=${band}"]`).click();
 const avatar = page.getByRole('button', {name:'Avatar 2', exact:true});
 await avatar.click();
 await expect(avatar).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button', {name:cinematicCopy.en[1], exact:true}).click();
 await page.getByRole('button', {name:cinematicCopy.en[2], exact:true}).click();
 await page.getByRole('button', {name:'Money Quest', exact:true}).click();
 await page.getByRole('link', {name:cinematicCopy.en[3], exact:true}).click();
 await expect(page).toHaveURL(/\/en\/play$/);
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
    await expect(page.locator('[data-mission-result]')).toBeVisible();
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
 await page.goto(`/en/academy-certificate?level=${band}`);
 const certificate = page.getByRole('main');
 await expect(certificate.getByText(certificateCopy.en.locked, {exact:true})).toBeVisible();
 await expect(certificate.getByRole('button', {name:certificateCopy.en.download, exact:true})).toHaveCount(0);
 await page.goto('/en/entrepreneur-quest/build');
 const main = page.getByRole('main');
 const save = main.getByRole('button', {name:'Save and Continue', exact:true});
 for (const [stage, choice, input] of [
  ['find-a-problem', 'Hard to choose a drink', 'Readers lose their place in a book.'],
  ['create-an-idea', 'Colourful drink choices', 'Make reusable bookmarks.'],
 ] as const) {
  await test.step(stage, async () => {
   if (band === 'builder') await openBuilderTask(page, stage);
   await expect(save).toBeDisabled();
   if (band === 'explorer') {
    await expect(main.getByRole('textbox')).toHaveCount(0);
    await main.getByRole('button', {name:choice, exact:true}).click();
   } else {
    await page.locator(`#eq-field-${stage}`).fill(input);
   }
   await save.click();
   await expect.poll(() => page.evaluate(bandId => {
    const saved = JSON.parse(localStorage.getItem('moneyquest_entrepreneur_quest_v1') ?? '{}');
    return saved.byBand?.[bandId]?.completedStageIds ?? [];
   }, band)).toContain(stage);
  });
 }
 await page.reload();
 await expect(main.getByRole('heading', {level:1})).toHaveText(enEntrepreneurStages['research-demand'].title);
 for (const [stage, event] of [
  ['research-demand', 'market-detective-reflection'],
  ['test-the-idea', 'test-before-invest'],
 ] as const) {
  await test.step(stage, async () => {
   await expect(main.getByRole('heading', {level:1})).toHaveText(enEntrepreneurStages[stage].title);
   if (band === 'builder') await openBuilderTask(page, stage);
   await expect(save).toHaveCount(0);
   const demand = stage === 'research-demand' && band !== 'explorer' ? demandDecisions.en[band] : undefined;
   if (demand && band !== 'explorer') {
    const other = demandDecisions.en[band === 'builder' ? 'strategist' : 'builder'];
    await expect(main.getByText(demand.situation, {exact:true})).toBeVisible();
    await expect(main.getByRole('button', {name:other.choices[0]!.label, exact:true})).toHaveCount(0);
    const evidence = main.locator(`[data-demand-evidence="${band}"]`);
    const [first, second] = demandEvidenceLabels.en[band];
    if (band === 'builder') {
     await expect(evidence.getByRole('listitem').filter({hasText:first})).toContainText('5');
     await expect(evidence.getByRole('listitem').filter({hasText:second})).toContainText('3');
    } else {
     await expect(evidence.getByRole('img', {name:`${first}: 9 / 10`})).toBeVisible();
     await expect(evidence.getByRole('img', {name:`${second}: 12 / 30`})).toBeVisible();
    }
    const alternate = demand.choices[band === 'builder' ? 1 : 0]!;
    await main.getByRole('button', {name:alternate.label, exact:true}).click();
    await expect(main.getByText(alternate.consequence, {exact:true})).toBeVisible();
    await page.reload();
    await expect(main.getByRole('heading', {level:1})).toHaveText(enEntrepreneurStages[stage].title);
    if (band === 'builder') await openBuilderTask(page, stage);
    await expect(evidence).toBeVisible();
    await expect(save).toHaveCount(0);
   }
   const choice = demand?.choices[band === 'strategist' ? 1 : 0]
    ?? englishMessages.entrepreneurQuest.decisionEvents[event].choices[0]!;
   await main.getByRole('button', {name:choice.label, exact:true}).click();
   await expect(main.getByText(choice.consequence, {exact:true})).toBeVisible();
   await save.click();
  });
 }
 await expect(main.getByRole('heading', {level:1})).toHaveText(enEntrepreneurStages['name-your-business'].title);
 if (band === 'builder') await openBuilderTask(page, 'name-your-business');
 if (band === 'explorer') {
  await main.getByRole('button', {name:'Rainbow Shop', exact:true}).click();
 } else {
  await page.locator('#eq-field-name-your-business').fill('Paper Stars');
 }
 await save.click();
 if (band === 'builder') await openBuilderTask(page, 'create-your-logo');
 await expect(save).toBeDisabled();
 await main.getByRole('button', {name:'Circle', exact:true}).click();
 await save.click();
 await page.reload();
 await expect(main.getByRole('heading', {level:1})).toHaveText(enEntrepreneurStages['choose-your-product'].title);
 if (band === 'builder') await openBuilderTask(page, 'choose-your-product');
 const businessCopy = englishMessages.entrepreneurQuest;
 await main.getByRole('button', {name:'Crafts', exact:true}).click();
 if (band === 'explorer') {
  await main.getByRole('button', {name:'Colourful drink choices', exact:true}).click();
 } else {
  await main.locator('#eq-product-description').fill('Paper bookmarks');
 }
 await save.click();
 if (band === 'builder') await openBuilderTask(page, 'choose-your-customer');
 await main.getByRole('button', {name:businessCopy.customerCategories.kids, exact:true}).click();
 await save.click();
 for (const [stage, amount] of [['understand-costs','1'], ['set-your-price','3']] as const) {
  await expect(main.getByRole('heading', {level:1})).toHaveText(enEntrepreneurStages[stage].title);
  if (band === 'builder') await openBuilderTask(page, stage);
  if (band === 'explorer') await main.getByRole('button', {name:/Increase/i}).click();
  else await main.getByRole('spinbutton').fill(amount);
  await save.click();
 }
 if (band === 'builder') await openBuilderTask(page, 'create-your-marketing');
 await main.getByRole('button', {name:businessCopy.marketingApproaches.poster, exact:true}).click();
 await main.getByRole('button', {name:businessCopy.continueButton, exact:true}).click();
 const marketingChoice = Object.values(businessCopy.decisionEvents['product-unclear'].choices)[0]!;
 await main.getByRole('button', {name:marketingChoice.label, exact:true}).click();
 await expect(main.getByText(marketingChoice.consequence, {exact:true})).toBeVisible();
 await save.click();
 if (band === 'builder') await openBuilderTask(page, 'make-your-first-sale');
 await main.getByRole('link', {name:enEntrepreneurStages['make-your-first-sale'].ctaButton, exact:true}).click();
 if (band === 'explorer') {
  const simulator = main.locator('[data-explorer-simulator]');
  const materials = simulator.locator('[data-sim-add="materials"]');
  await materials.click();
  await materials.click();
  await simulator.locator('[data-sim-add="advertising"]').click();
  await expect(simulator.locator('[data-sim-reserve]')).toHaveAttribute('data-sim-reserve','2');
  await simulator.locator('[data-sim-run]').press('Enter');
  await expect(simulator.locator('[data-sim-result]')).toBeVisible();
 } else {
  for (const [category, amount] of [['Materials',20],['Packaging',5],['Advertising',10],['Money kept aside',15]] as const) {
   const increase = main.getByRole('button', {name:`Increase ${category}`, exact:true});
   for (let coin = 0; coin < amount; coin++) await increase.click();
  }
  await main.getByRole('button', {name:'See What Happens', exact:true}).click();
 }
 await expect.poll(() => page.evaluate(bandId => {
  const state = JSON.parse(localStorage.getItem('moneyquest_entrepreneur_quest_v1') ?? '{}');
  return state.byBand?.[bandId]?.latestSimulatorRun?.unitsSold ?? 0;
 }, band)).toBeGreaterThan(0);
 await page.goto('/en/entrepreneur-quest/build');
 await expect(main.getByRole('heading', {level:1})).toHaveText(enEntrepreneurStages['calculate-your-profit'].title);
 if (band === 'builder') await openBuilderTask(page, 'calculate-your-profit');
 await save.click();
 for (const [stage, events] of [
  ['handle-competition', ['competitor-lower-price']],
  ['handle-a-customer-problem', ['materials-cost-increase', 'too-expensive-feedback']],
  ['make-a-business-decision', ['more-orders-than-expected', 'teammate-wants-change']],
  ['grow-your-business', ['fewer-sales-than-expected']],
 ] as const) {
  await expect(main.getByRole('heading', {level:1})).toHaveText(enEntrepreneurStages[stage].title);
  if (band === 'builder') await openBuilderTask(page, stage);
  for (const [index, event] of events.entries()) {
   const choice = Object.values(businessCopy.decisionEvents[event].choices)[0]!;
   await main.getByRole('button', {name:choice.label, exact:true}).click();
   await expect(main.getByText(choice.consequence, {exact:true})).toBeVisible();
   const advance = index === events.length - 1 ? save : main.getByRole('button', {name:businessCopy.continueButton, exact:true});
   await advance.click();
  }
 }
 if (band === 'builder') await openBuilderTask(page, 'create-your-final-pitch');
 const finish = main.getByRole('button', {name:enEntrepreneurStages['create-your-final-pitch'].viewPitchButton, exact:true});
 await expect(finish).toBeDisabled();
 if (band === 'explorer') {
  await main.getByRole('button', {name:'Made with care', exact:true}).click();
  await main.getByRole('button', {name:'Ask customers', exact:true}).click();
 } else {
  await main.locator('#eq-why-choose').fill('Reusable bookmarks made from card.');
  await main.locator('#eq-next-step').fill('Ask readers which designs they prefer.');
 }
 await finish.click();
 await expect(page).toHaveURL(/\/entrepreneur-quest\/pitch$/);
 await page.reload();
 await expect(main.getByText(band === 'explorer' ? 'Rainbow Shop' : 'Paper Stars', {exact:true}).first()).toBeVisible();
 const business = await page.evaluate(bandId => JSON.parse(localStorage.getItem('moneyquest_entrepreneur_quest_v1')!).byBand[bandId], band);
 expect(new Set(business.completedStageIds).size).toBe(18);
 expect(business.pitchCompleted).toBe(true);
 await page.goto(`/en/academy-certificate?level=${band}`);
 await expect(main.getByText(certificateCopy.en.locked, {exact:true})).toBeVisible();
 await expect(main.getByRole('button', {name:certificateCopy.en.download, exact:true})).toHaveCount(0);

 const leadership = englishMessages.leadershipQuest;
 const openBuilderLeadershipActivity = async () => {
  if (band !== 'builder') return;
  const comic = main.locator('[data-builder-leadership-comic]');
  await expect(comic).toBeVisible();
  for (let scene = 0; scene < 8 && await comic.count(); scene++) {
   await comic.getByRole('button', {name:leadership.continueButton, exact:true}).click();
  }
  await expect(comic).toHaveCount(0);
 };
 // Explorer band renders purpose-built picture UIs for these Leadership
 // events instead of the generic Match/Spot/Decision mechanics - these
 // selectors match each component's own real DOM contract.
 const EXPLORER_DECISION_STEPS: Record<string, string[]> = {
  'everyone-has-an-idea': ['[data-idea-person="nadia"]', '[data-idea-person="oren"]', '[data-share-ideas]'],
  'missing-task': ['[data-check-teammate]', '[data-task-choice="together"]'],
  'big-mistake': ['[data-mistake-choice="private"]', '[data-rebuild-together]'],
  'angry-customer': ['[data-customer-choice="listen"]', '[data-fix-customer-item]'],
  'better-idea': ['[data-idea-plan="team"]', '[data-combine-better-idea]'],
 };
 const EXPLORER_SPOT_STEPS: Record<string, string[]> = {
  'team-conflict': ['[data-conflict-signal="yell"]', '[data-conflict-signal="blame"]', '[data-pause-conflict]'],
  'motivation-problem': ['[data-energy-signal="goal"]', '[data-energy-signal="ignored"]', '[data-check-low-energy]'],
 };
 const EXPLORER_RESOLVE_STEPS: Record<string, string[]> = {
  'team-conflict': ['[data-hear-side="priya"]', '[data-hear-side="theo"]', '[data-find-common-ground]'],
  'motivation-problem': ['[data-energy-choice="check"]', '[data-give-team-break]', '[data-restart-together]'],
 };
 const clickAll = async (selectors: string[]) => {
  for (const selector of selectors) await main.locator(selector).click();
 };
 await page.goto('/en/leadership-quest');
 await main.locator('a[href$="/missions/meet-your-team"]').click();
 for (const [id, assignments] of [
  ['meet-your-team', [['come-up-with-ideas','nadia'],['fix-something-broken','oren'],['talk-to-a-visitor','priya'],['keep-track-of-the-plan','theo']]],
  ['first-challenge', [['design-the-poster','nadia'],['build-the-display','oren'],['explain-it-to-visitors','priya'],['make-the-plan','theo']]],
 ] as const) {
  await test.step(id, async () => {
   await openBuilderLeadershipActivity();
   const tasks: Record<string,string> = leadership.missions[id].tasks;
   for (const [task, character] of assignments) {
    if (band === 'explorer') {
     // Explorer's meet-your-team-match and first-challenge-match events use
     // their own picture-based assignment UI, not the generic match mechanic.
     if (id === 'meet-your-team') await main.locator(`[data-team-role="${task}"]`).click();
     else {
      await main.locator(`[data-project-person="${character}"]`).click();
      await main.locator(`[data-project-task="${task}"]`).click();
     }
    } else {
     await main.getByRole('group', {name:englishMessages.game.matchThese, exact:true}).getByRole('button', {name:tasks[task]!, exact:true}).click();
     await main.getByRole('group', {name:englishMessages.game.withThese, exact:true}).getByRole('button', {name:leadership.characters[character].name, exact:true}).click();
    }
   }
   const advance = main.getByRole('button', {name:leadership.continueButton, exact:true});
   await advance.click();
   if (id === 'meet-your-team') {
    const choice = leadership.missions[id].events['meet-your-team-reflection'].choices[0]!;
    if (band === 'explorer') {
     // Explorer's meet-your-team-reflection event is the picture-choice
     // ExplorerTeamFeeling component, which resolves on a single click.
     await main.locator('[data-team-feeling-choice]').first().click();
    } else {
     await main.getByRole('button', {name:choice.label, exact:true}).click();
     await expect(main.getByText(choice.consequence, {exact:true})).toBeVisible();
    }
    await advance.click();
   }
   if (band === 'strategist' && id === 'first-challenge') {
    const choice = leadership.uhOh['uh-oh-printer'].choices[0]!;
    await main.getByRole('button', {name:choice.label, exact:true}).click();
    await expect(main.getByText(choice.consequence, {exact:true})).toBeVisible();
    await advance.click();
   }
   await main.getByRole('button', {name:leadership.finishMissionButton, exact:true}).click();
   await main.getByRole('link', {name:leadership.continueToNextMissionButton, exact:true}).click();
  });
 }
 await expect(page).toHaveURL(/everyone-has-an-idea$/);
 const decisions = [
  ['everyone-has-an-idea', leadership.missions['everyone-has-an-idea'].events['everyone-has-an-idea-choice']],
  ['missing-task', leadership.missions['missing-task'].events['missing-task-choice']],
  ['big-mistake', leadership.missions['big-mistake'].events['big-mistake-choice']],
  ['angry-customer', leadership.missions['angry-customer'].events['angry-customer-choice']],
  ['better-idea', leadership.missions['better-idea'].events['better-idea-choice']],
 ] as const;
 for (const [id, event] of decisions) {
  await test.step(id, async () => {
   await expect(page).toHaveURL(new RegExp('/missions/' + id + '$'));
   await openBuilderLeadershipActivity();
   if (id === 'missing-task' && band !== 'explorer') {
    const reveal = main.getByRole('button', {name:businessCopy.problemFlow.tapToReveal, exact:true});
    await expect(reveal).toHaveCount(3);
    for (let clue = 0; clue < 3; clue++) await reveal.first().click();
   }
   const choice = event.choices[0]!;
   if (band === 'explorer') {
    await clickAll(EXPLORER_DECISION_STEPS[id]!);
   } else {
    await main.getByRole('button', {name:choice.label, exact:true}).click();
    await expect(main.getByText(choice.consequence, {exact:true})).toBeVisible();
   }
   const advance = main.getByRole('button', {name:leadership.continueButton, exact:true});
   await advance.click();
   if (band === 'strategist' && (id === 'big-mistake' || id === 'better-idea')) {
    const surprise = leadership.uhOh[id === 'big-mistake' ? 'uh-oh-teammate-absent' : 'uh-oh-customer-changed-mind'].choices[0]!;
    await main.getByRole('button', {name:surprise.label, exact:true}).click();
    await expect(main.getByText(surprise.consequence, {exact:true})).toBeVisible();
    await advance.click();
   }
   await main.getByRole('button', {name:leadership.finishMissionButton, exact:true}).click();
   await main.getByRole('link', {name:leadership.continueToNextMissionButton, exact:true}).click();
  });
 }
 await expect(page).toHaveURL(/team-conflict$/);
 for (const [id, signs, event] of [
  ['team-conflict', [leadership.spotItems.teamConflict['you-never-listen-to-me'], leadership.spotItems.teamConflict['youre-doing-this-on-purpose']], leadership.missions['team-conflict'].events['team-conflict-choice']],
  ['motivation-problem', [leadership.spotItems.motivationProblem['unclear-goal'], leadership.spotItems.motivationProblem['feeling-ignored']], leadership.missions['motivation-problem'].events['motivation-problem-choice']],
 ] as const) {
  await test.step(id, async () => {
   await expect(page).toHaveURL(new RegExp('/missions/' + id + '$'));
   await openBuilderLeadershipActivity();
   if (band === 'explorer') {
    await clickAll(EXPLORER_SPOT_STEPS[id]!);
   } else {
    for (const sign of signs) await main.getByRole('button', {name:sign, exact:true}).click();
    await main.getByRole('button', {name:englishMessages.game.checkWhatIFound, exact:true}).click();
   }
   const advance = main.getByRole('button', {name:leadership.continueButton, exact:true});
   await advance.click();
   const choice = event.choices[0]!;
   if (band === 'explorer') {
    await clickAll(EXPLORER_RESOLVE_STEPS[id]!);
   } else {
    await main.getByRole('button', {name:choice.label, exact:true}).click();
    await expect(main.getByText(choice.consequence, {exact:true})).toBeVisible();
   }
   await advance.click();
   if (band === 'strategist' && id === 'team-conflict') {
    const surprise = leadership.uhOh['uh-oh-misunderstood-instructions'].choices[0]!;
    await main.getByRole('button', {name:surprise.label, exact:true}).click();
    await expect(main.getByText(surprise.consequence, {exact:true})).toBeVisible();
    await advance.click();
   }
   await main.getByRole('button', {name:leadership.finishMissionButton, exact:true}).click();
   await main.getByRole('link', {name:leadership.continueToNextMissionButton, exact:true}).click();
  });
 }
 await expect(page).toHaveURL(/the-deadline$/);
 await test.step('the-deadline', async () => {
  await openBuilderLeadershipActivity();
  const mission = leadership.missions['the-deadline'];
  if (band === 'explorer') {
   await clickAll(['[data-deadline-task="finish-the-main-feature"]', '[data-deadline-task="fix-the-known-problem"]', '[data-check-deadline-priorities]']);
  } else {
   for (const [key, clicks] of [['finish-the-main-feature',4],['fix-the-known-problem',3],['polish-the-design',1],['write-the-instructions',1],['extra-nice-to-have',1]] as const) {
    const name = englishMessages.a11y.increaseCategory.replace('{category}', mission.tasks[key]);
    for (let i = 0; i < clicks; i++) await main.getByRole('button',{name,exact:true}).click();
   }
   await main.getByRole('button',{name:englishMessages.game.checkMyPlan,exact:true}).click();
  }
  const advance = main.getByRole('button',{name:leadership.continueButton,exact:true});
  await advance.click();
  const choices = [mission.events['the-deadline-choice'].choices[0]!];
  if (band === 'strategist') choices.push(leadership.uhOh['uh-oh-idea-stops-working'].choices[0]!);
  for (const choice of choices) {
   if (band === 'explorer') {
    await clickAll(['[data-consult-deadline-teammate="one"]', '[data-consult-deadline-teammate="two"]', '[data-build-shared-deadline-plan]']);
   } else {
    await main.getByRole('button',{name:choice.label,exact:true}).click();
    await expect(main.getByText(choice.consequence,{exact:true})).toBeVisible();
   }
   await advance.click();
  }
  await main.getByRole('button',{name:leadership.finishMissionButton,exact:true}).click();
  await main.getByRole('link',{name:leadership.continueToNextMissionButton,exact:true}).click();
  await expect(page).toHaveURL(/pressure-test$/);
 });
 const advanceLeadership = main.getByRole('button',{name:leadership.continueButton,exact:true});
 const finishLeadership = main.getByRole('button',{name:leadership.finishMissionButton,exact:true});
 const pressure = leadership.missions['pressure-test'];
 await openBuilderLeadershipActivity();
 if (band === 'explorer') {
  await clickAll(['[data-pressure-item="a-teammate-is-stuck-and-blocked"]', '[data-pressure-item="the-customer-is-waiting-for-an-answer"]', '[data-pressure-item="a-small-typo-in-the-document"]', '[data-check-pressure-order]']);
 } else {
  for (const [problem,bucket] of [
   ['a-teammate-is-stuck-and-blocked','deal-with-first'],
   ['the-customer-is-waiting-for-an-answer','deal-with-first'],
   ['one-teammate-seems-upset','deal-with-next'],
   ['a-small-typo-in-the-document','can-wait'],
   ['an-idea-for-a-later-improvement','can-wait'],
  ] as const) {
   await main.getByRole('group',{name:englishMessages.game.itemsToSort,exact:true}).getByRole('button',{name:pressure.problems[problem],exact:true}).click();
   await main.getByRole('button',{name:pressure.buckets[bucket],exact:true}).click();
  }
  await main.getByRole('button',{name:englishMessages.game.checkMySorting,exact:true}).click();
 }
 await advanceLeadership.click();
 const reflection = pressure.events['pressure-test-reflection'].choices[0]!;
 if (band === 'explorer') {
  await clickAll(['[data-pause-pressure]', '[data-pressure-helper="one"]', '[data-pressure-helper="two"]', '[data-restart-pressure-together]']);
 } else {
  await main.getByRole('button',{name:reflection.label,exact:true}).click();
  await expect(main.getByText(reflection.consequence,{exact:true})).toBeVisible();
 }
 await advanceLeadership.click();
 await finishLeadership.click();
 await main.getByRole('link',{name:leadership.continueToNextMissionButton,exact:true}).click();
 await expect(page).toHaveURL(/final-challenge$/);
 await openBuilderLeadershipActivity();
 const finalMission = leadership.missions['final-challenge'];
 if (band === 'explorer') {
  // ExplorerCoordinateFinalProject requires this exact sequence (EXPLORER_FINAL_PROJECT_SEQUENCE).
  await clickAll(['[data-final-step="come-up-with-the-idea"]', '[data-final-step="keep-everyone-on-track"]', '[data-final-step="build-the-thing"]', '[data-final-step="present-it-to-people"]']);
 } else {
  for (const [task,character] of [['come-up-with-the-idea','nadia'],['build-the-thing','oren'],['present-it-to-people','priya'],['keep-everyone-on-track','theo']] as const) {
   await main.getByRole('group',{name:englishMessages.game.matchThese,exact:true}).getByRole('button',{name:finalMission.tasks[task],exact:true}).click();
   await main.getByRole('group',{name:englishMessages.game.withThese,exact:true}).getByRole('button',{name:leadership.characters[character].name,exact:true}).click();
  }
 }
 await advanceLeadership.click();
 const EXPLORER_FINAL_CHOICE: Record<string, string> = {
  'final-challenge-choice-1': '[data-final-choice="trust-the-team-to-handle-it"]',
  'final-challenge-choice-2': '[data-final-choice="celebrate-what-the-team-achieved"]',
 };
 for (const key of ['final-challenge-choice-1','final-challenge-choice-2'] as const) {
  const choice = finalMission.events[key].choices[0]!;
  if (band === 'explorer') {
   await main.locator(EXPLORER_FINAL_CHOICE[key]!).click();
  } else {
   await main.getByRole('button',{name:choice.label,exact:true}).click();
   await expect(main.getByText(choice.consequence,{exact:true})).toBeVisible();
  }
  await advanceLeadership.click();
 }
 await finishLeadership.click();
 const celebration = page.locator('dialog[open][aria-labelledby="mq-world-celebration-heading"]');
 await expect(celebration).toBeVisible();
 await celebration.getByRole('button',{name:skipScene.en,exact:true}).click();
 await expect(celebration).toBeHidden();
 await main.locator('a[href$="/leadership-quest/profile"]').click();
 await expect(page).toHaveURL(/leadership-quest\/profile$/);
 await page.goto('/en/ai-quest');
 const ai = JSON.parse(readFileSync('src/content/ai-quest/lessons.json','utf8')).en;
 const lab = businessCopy.aiLab;
 const aiButton = (name:string) => main.getByRole('button',{name,exact:true});
 const explorerAi = explorerAiCopy.en;
 for (let step = 0; step < 5; step++) {
  await expect(main.getByRole('heading',{name:ai.titles[step],exact:true})).toBeVisible();
  await expect(aiButton(certificateCopy.en.download)).toHaveCount(0);
  if (band === 'builder') await openBuilderTask(page, `ai-${step + 1}`);
  const proceed = aiButton(businessCopy.continueButton);
  await expect(proceed).toHaveCount(0);
  if (band === 'explorer' && step === 0) {
   await aiButton(ai.suggestIdeas).click();
  } else if (band === 'explorer' && step === 1) {
   await aiButton(ai.clearPrompt).click();
  } else if (band === 'explorer' && step === 2) {
   for (let i = 0; i < 3; i++) await aiButton(`${explorerAi.tapAll} ${i + 1}`).click();
  } else if (band === 'explorer' && step === 3) {
   for (let i = 0; i < 4; i++) await aiButton(`${explorerAi.tapAll} ${i + 1}`).click();
   await aiButton('4').click();
  } else if (band === 'explorer') {
   await aiButton(lab.privacy.quizOptions['product-name']).click();
   await aiButton(explorerAi.share).click();
   await expect(proceed).toHaveCount(0);
   await expect(aiButton(certificateCopy.en.download)).toHaveCount(0);
   await aiButton(lab.privacy.quizOptions['real-address']).click();
   await aiButton(explorerAi.keepPrivate).click();
  } else if (step === 0) {
   const example = lab.askAi.questions[band === 'builder' ? 'brainstorm-ideas' : 'compare-options'];
   await aiButton(example.question).click();
   await expect(main.getByText(example.answer,{exact:true})).toBeVisible();
   await aiButton(ai.suggestIdeas).click();
  } else if (step === 1) {
   await aiButton(lab.promptQuality.options.better).click();
  } else if (step === 2) {
   await main.getByRole('spinbutton',{name:ai.yourTotal}).fill(band === 'builder' ? '18' : '60');
   await aiButton(englishMessages.lesson.checkMyAnswer).click();
  } else if (step === 3) {
   await aiButton(lab.wrongAnswer.choices['check-the-data-first'].label).click();
  } else {
   await aiButton(lab.privacy.quizOptions['customer-phone-number']).click();
   await expect(main.getByText(ai.privacy,{exact:false})).toBeVisible();
   await expect(proceed).toHaveCount(0);
   await expect(aiButton(certificateCopy.en.download)).toHaveCount(0);
   await aiButton(lab.privacy.quizOptions['product-name']).click();
  }
  await proceed.click();
 }
 await expect(celebration).toBeVisible();
 await celebration.getByRole('button',{name:skipScene.en,exact:true}).click();
 await expect(celebration).toBeHidden();
 await main.getByRole('link',{name:certificateCopy.en.view,exact:true}).click();
 await expect(page).toHaveURL(new RegExp('academy-certificate\\?level=' + band + '$'));
 const pendingDownload = page.waitForEvent('download');
 await aiButton(certificateCopy.en.download).click();
 const pdf = await pendingDownload;
 expect(await pdf.failure()).toBeNull();
 expect(pdf.suggestedFilename()).toMatch(/\.pdf$/i);
 const pdfBytes = readFileSync((await pdf.path())!);
 expect(pdfBytes.subarray(0,5).toString()).toBe('%PDF-');
 expect(pdfBytes.toString('latin1').trimEnd()).toMatch(/%%EOF$/);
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
