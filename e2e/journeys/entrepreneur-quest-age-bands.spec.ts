import {openBuilderTask} from '../fixtures/builder-scenes';
import {test,expect,type Page} from '@playwright/test';
import {explorerBusinessReflection} from '../../src/content/explorer-business-reflection';
import {LOCALES} from '../../src/i18n/config';
import AxeBuilder from '@axe-core/playwright';
import {createDefaultState as createLocalProgressDefault} from '../../src/lib/local-progress/state';
import {createDefaultState} from '../../src/lib/entrepreneur-quest/state';
import {EQ_STAGES} from '../../src/content/entrepreneur-quest/structures';

/** Explorer (6-8) gets a tap-only coin stepper for the numeric Build
 * stages instead of a typed decimal input - a child who cannot yet
 * read independently cannot type a price and read back a currency
 * symbol. Builder and Strategist keep the existing typed input
 * (see business-save-and-simulate.spec.ts for Builder's own coverage
 * of that), since nothing in the brief asks for anything other than
 * Explorer to drop typed numeric entry. */

async function seedAtStage(page: Page, band: 'explorer'|'builder'|'strategist', stageOrder: number, ideaDescription = '') {
 const eq = createDefaultState();
 eq.business.ideaDescription = ideaDescription;
 eq.completedStageIds = EQ_STAGES.filter(stage => stage.order < stageOrder).map(stage => stage.id);
 if (eq.completedStageIds.includes('make-your-first-sale')) {
  eq.latestSimulatorRun = {
   startingMoneyMinorUnits: 5000, materialsMinorUnits: 0, packagingMinorUnits: 0, advertisingMinorUnits: 0, savedAsideMinorUnits: 0,
   unitsMade: 10, unitsSold: 8, salesMinorUnits: 1600, costsMinorUnits: 800, profitMinorUnits: 800, remainingMoneyMinorUnits: 5800,
  };
 }
 await page.addInitScript(([localProgress, eqState]) => {
  localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(localProgress));
  if (!localStorage.getItem('moneyquest_entrepreneur_quest_v1')) localStorage.setItem('moneyquest_entrepreneur_quest_v1', JSON.stringify(eqState));
 }, [{...createLocalProgressDefault(), ageBand: band}, {byBand: {[band]: eq}}]);
}

test('Explorer sees a tap-only coin stepper for Understand Costs, not a typed field', async ({page}) => {
 await seedAtStage(page, 'explorer', 9);
 await page.goto('/en/entrepreneur-quest/build');
 await expect(page.getByRole('heading', {name: 'Understand Costs', exact: true})).toBeVisible();
 await expect(page.getByRole('spinbutton')).toHaveCount(0);
 const increase = page.getByRole('button', {name: /Increase/i});
 const decrease = page.getByRole('button', {name: /Decrease/i});
 await expect(increase).toBeVisible();
 await expect(decrease).toBeVisible();
 await expect(page.getByText('£2.00', {exact: true})).toBeVisible();
 await increase.click();await increase.click();await increase.click();
 await expect(page.getByText('£5.00', {exact: true})).toBeVisible();
 await decrease.click();
 await expect(page.getByText('£4.00', {exact: true})).toBeVisible();
 await page.getByRole('button', {name: 'Save and Continue', exact: true}).click();
 await expect(page.getByRole('heading', {name: 'Set Your Price', exact: true})).toBeVisible();
 const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('moneyquest_entrepreneur_quest_v1')!).byBand.explorer.business.costPerUnitMinorUnits);
 expect(saved).toBe(400);
});

test('Explorer coin stepper never goes below 1 coin or above the 50-coin cap', async ({page}) => {
 test.setTimeout(60000);
 await seedAtStage(page, 'explorer', 9);
 await page.goto('/en/entrepreneur-quest/build');
 const decrease = page.getByRole('button', {name: /Decrease/i});
 const increase = page.getByRole('button', {name: /Increase/i});
 // starts at the default cost (2 coins) - one tap reaches the 1-coin floor
 await decrease.click();
 await expect(page.getByText('£1.00', {exact: true})).toBeVisible();
 await expect(decrease).toBeDisabled();
 for (let i = 0; i < 49; i++) await increase.click();
 await expect(page.getByText('£50.00', {exact: true})).toBeVisible();
 await expect(increase).toBeDisabled();
});

test('Explorer sees money-in/money-out coin piles for Calculate Your Profit, not a bare subtraction', async ({page}) => {
 await seedAtStage(page, 'explorer', 13);
 await page.goto('/en/entrepreneur-quest/build');
 await expect(page.getByRole('heading', {name: 'Calculate Your Profit', exact: true})).toBeVisible();
 await expect(page.getByText('Money coming in', {exact: true})).toBeVisible();
 await expect(page.getByText('Money going out', {exact: true})).toBeVisible();
 await expect(page.getByText('£16.00', {exact: true})).toBeVisible();
 await expect(page.getByText('£8.00', {exact: true})).toBeVisible();
 await page.locator('[data-profit-match]').click();
 await expect(page.getByText("What's left: £8.00", {exact: true})).toBeVisible();
});

test('Explorer coin stepper has no accessibility violations and fits a 320px mobile screen', async ({page}) => {
 await page.setViewportSize({width: 320, height: 760});
 await seedAtStage(page, 'explorer', 9);
 await page.goto('/en/entrepreneur-quest/build');
 await expect(page.getByRole('heading', {name: 'Understand Costs', exact: true})).toBeVisible();
 expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
 const accessibility = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
 expect(accessibility.violations).toEqual([]);
 // tap-only: keyboard focus reaches both stepper buttons, same as any other button
 const increase = page.getByRole('button', {name: /Increase/i});
 await increase.focus();
 await expect(increase).toBeFocused();
 await page.keyboard.press('Enter');
 await expect(page.getByText('£3.00', {exact: true})).toBeVisible();
});

for (const band of ['builder', 'strategist'] as const) test(`${band} keeps the existing typed field for Understand Costs (regression)`, async ({page}) => {
 await seedAtStage(page, band, 9);
 await page.goto('/en/entrepreneur-quest/build');
 if (band === 'builder') await openBuilderTask(page, 'understand-costs');
 await expect(page.getByRole('heading', {name: 'Understand Costs', exact: true})).toBeVisible();
 await expect(page.getByRole('spinbutton')).toBeVisible();
 await expect(page.getByRole('button', {name: /Increase/i})).toHaveCount(0);
});

test('Explorer hub dashboard has no typed goal field; Builder and Strategist keep it (regression)', async ({page}) => {
 await seedAtStage(page, 'explorer', 2);
 await page.goto('/en/entrepreneur-quest');
 await expect(page.locator('#eq-dashboard-goal')).toHaveCount(0);
 await expect(page.locator('[data-explorer-businesses-link]')).toBeVisible();
});

for (const band of ['builder', 'strategist'] as const) test(`${band} hub dashboard keeps the typed goal field (regression)`, async ({page}) => {
 await seedAtStage(page, band, 2);
 await page.goto('/en/entrepreneur-quest');
 await expect(page.locator('#eq-dashboard-goal')).toBeVisible();
});

test('Explorer builds a final pitch from two visual decisions', async ({page}) => {
 const finalStage = EQ_STAGES.find(stage => stage.id === 'create-your-final-pitch')!;
 await seedAtStage(page, 'explorer', finalStage.order);
 await page.goto('/en/entrepreneur-quest/build');
 const finish = page.getByRole('button', {name: 'View My Business Pitch', exact: true});
 await expect(finish).toBeDisabled();
 await expect(page.locator('main textarea')).toHaveCount(0);
 const reason = page.getByRole('button', {name: 'Made with care', exact: true});
 await reason.click();
 await expect(reason).toHaveAttribute('aria-pressed', 'true');
 await expect(finish).toBeDisabled();
 await page.getByRole('button', {name: 'Ask customers', exact: true}).click();
 await expect(finish).toBeEnabled();
 await page.reload();
 await expect(reason).toHaveAttribute('aria-pressed', 'true');
 await expect(page.getByRole('button', {name: 'Ask customers', exact: true})).toHaveAttribute('aria-pressed', 'true');
 await expect(finish).toBeEnabled();
 await finish.click();
 await expect(page).toHaveURL(/\/entrepreneur-quest\/pitch$/);
 await expect(page.getByText('Made with care', {exact: true})).toBeVisible();
 await expect(page.getByText('Ask customers', {exact: true})).toBeVisible();
});

test('Explorer selects a saved product idea without typing and resumes at customer selection', async ({page}) => {
 const idea = 'Painted bookmarks';
 const productStage = EQ_STAGES.find(stage => stage.id === 'choose-your-product')!;
 await seedAtStage(page, 'explorer', productStage.order, idea);
 await page.goto('/en/entrepreneur-quest/build');
 await expect(page.locator('main textarea')).toHaveCount(0);
 await expect(page.locator('main input[type="text"]')).toHaveCount(0);
 const next = page.getByRole('button', {name: 'Save and Continue', exact: true});
 await page.getByRole('button', {name: 'Crafts', exact: true}).click();
 await expect(next).toBeDisabled();
 const ideaButton = page.getByRole('button', {name: idea, exact: true});
 await ideaButton.click();
 await expect(ideaButton).toHaveAttribute('aria-pressed', 'true');
 await next.click();
 const customerTitle = page.getByRole('heading', {name: "Choose Your Customer", exact: true});
 await expect(customerTitle).toBeVisible();
 await page.reload();
 await expect(customerTitle).toBeVisible();
});

for (const band of ['explorer', 'builder', 'strategist'] as const) {
 test(`${band} must choose a logo detail before saving the stage`, async ({page}) => {
  const stage = EQ_STAGES.find(item => item.id === 'create-your-logo')!;
  await seedAtStage(page, band, stage.order);
  await page.goto('/en/entrepreneur-quest/build');
 if (band === 'builder') await openBuilderTask(page, 'create-your-logo');
  const main = page.getByRole('main');
  const save = main.getByRole('button', {name: 'Save and Continue', exact: true});
  await expect(save).toBeDisabled();
  const initialShape = createDefaultState().business.logo.shape;
  const shape = main.getByRole('button', {name: new RegExp('^' + initialShape + '$', 'i')});
  await shape.click();
  await expect(shape).toHaveAttribute('aria-pressed', 'true');
  await expect(save).toBeEnabled();
  await save.click();
  await expect.poll(() => page.evaluate(bandId => {
   const data = JSON.parse(localStorage.getItem('moneyquest_entrepreneur_quest_v1') ?? '{}');
   return data.byBand?.[bandId]?.completedStageIds ?? [];
  }, band)).toContain(stage.id);
 });
}


for (const stageId of ['find-a-problem', 'create-an-idea', 'name-your-business'] as const) {
 test(`Explorer ${stageId} uses three practical picture actions without typing`, async ({page}) => {
  const stage = EQ_STAGES.find(item => item.id === stageId)!;
  await page.setViewportSize({width: 320, height: 760});
  await seedAtStage(page, 'explorer', stage.order);
  await page.goto('/en/entrepreneur-quest/build');
  const main = page.getByRole('main');
  await expect(main.getByRole('textbox')).toHaveCount(0);
  const actions = main.locator('[data-visual-choice]');
  await expect(actions).toHaveCount(3);
  for (const action of await actions.all()) {
   const box = await action.boundingBox();
   expect(box?.height ?? 0).toBeGreaterThanOrEqual(96);
   expect((await action.textContent())?.trim()).toBeTruthy();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  const next = main.locator('[data-explorer-reflection-continue]');
  await expect(next).toBeDisabled();
  await actions.first().press('Enter');
  await expect(next).toBeEnabled();
  const accessibility = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(accessibility.violations).toEqual([]);
 });
}

for (const locale of ['en','ro','es','fr','de','it','pt','nl','pl'] as const) {
 test(`${locale}: Explorer picture reflection keeps its localized accessible labels at 320px`, async ({page}) => {
  const stage = EQ_STAGES.find(item => item.id === 'find-a-problem')!;
  await page.setViewportSize({width: 320, height: 760});
  await seedAtStage(page, 'explorer', stage.order);
  await page.goto(`/${locale}/entrepreneur-quest/build`);
  const actions = page.locator('[data-visual-choice]');
  await expect(actions).toHaveCount(3);
  const labels = await actions.evaluateAll(nodes => nodes.map(node => node.textContent?.trim()));
  expect(labels.every(label => Boolean(label))).toBe(true);
  expect(new Set(labels).size).toBe(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
 });
}

for (const locale of LOCALES) test(`${locale}: Explorer compares a shop price with its cost at 320 px`, async ({page}) => {
 const stage = EQ_STAGES.find(({id}) => id === 'set-your-price')!;
 const eq = createDefaultState();
 eq.completedStageIds = EQ_STAGES.filter(({order}) => order < stage.order).map(({id}) => id);
 eq.business.costPerUnitMinorUnits = 400;
 eq.business.priceMinorUnits = 300;
 await page.setViewportSize({width:320,height:760});
 await page.addInitScript(({progress, state}) => {
  Object.defineProperty(window, 'speechSynthesis', {value:undefined});
  localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(progress));
  localStorage.setItem('moneyquest_entrepreneur_quest_v1', JSON.stringify({byBand:{explorer:state}}));
 }, {progress:{...createLocalProgressDefault(),ageBand:'explorer',currencyCode:'GBP'},state:eq});
 await page.goto(`/${locale}/entrepreneur-quest/build`);
 const price = page.locator('[data-explorer-price]');
 await expect(price.locator('input')).toHaveCount(0);
 await expect(price.locator('[data-price-margin="-100"]')).toContainText('↓');
 const increase = price.locator('[data-price-adjust="up"]');
 await increase.press('Enter');
 await expect(price.locator('[data-price-margin="0"]')).toContainText('=');
 await increase.press('Enter');
 await expect(price.locator('[data-price-margin="100"]')).toContainText('↑');
 await price.locator('button').last().press('Enter');
 await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('moneyquest_entrepreneur_quest_v1')!).byBand.explorer.business.priceMinorUnits)).toBe(500);
 expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
});

for (const locale of LOCALES) test(`${locale}: Explorer matches sales coins to costs without rounding`, async ({page}) => {
 test.setTimeout(60_000);
 const stage = EQ_STAGES.find(({id}) => id === 'calculate-your-profit')!;
 const state = createDefaultState();
 state.completedStageIds = EQ_STAGES.filter(({order}) => order < stage.order).map(({id}) => id);
 const progress = {...createLocalProgressDefault(),ageBand:'explorer',currencyCode:'GBP'};
 await page.setViewportSize({width:320,height:760});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(() => Object.defineProperty(window,'speechSynthesis',{value:undefined}));
 await page.goto(`/${locale}/entrepreneur-quest/build`);
 for (const [sales,cost,profit,cue] of [[500,300,200,'↑'],[300,300,0,'='],[200,300,-100,'↓'],[0,300,-300,'↓'],[650,500,150,'↑'],[350,500,-150,'↓'],[0,0,0,'=']] as const) {
  state.latestSimulatorRun = {
   startingMoneyMinorUnits:5000,materialsMinorUnits:0,packagingMinorUnits:0,advertisingMinorUnits:0,savedAsideMinorUnits:0,
   unitsMade:10,unitsSold:8,salesMinorUnits:sales,costsMinorUnits:cost,profitMinorUnits:profit,remainingMoneyMinorUnits:5000+profit,
  };
  await page.evaluate(({progress,state}) => {
   localStorage.setItem('moneyquest_local_progress_v1',JSON.stringify(progress));
   localStorage.setItem('moneyquest_entrepreneur_quest_v1',JSON.stringify({byBand:{explorer:state}}));
  },{progress,state});
  await page.reload();
  const view = page.locator('[data-explorer-profit]');
  const match = view.locator('[data-profit-match]');
  await expect(view.locator('[data-profit-result]')).toHaveCount(0);
  await match.press('Enter');
  await expect(match).toHaveAttribute('aria-expanded','true');
  const covered = view.locator(`[data-profit-covered="${Math.min(sales,cost)}"]`);
  await expect(covered).toBeVisible();
  await expect(covered.locator('[data-profit-paid]')).toHaveCount(cost > 0 && profit >= 0 ? 1 : 0);
  await expect(covered.locator('[data-profit-slots="filled"]')).toHaveAttribute('data-profit-coins',String(Math.floor(Math.min(sales,cost)/100)));
  const result = view.locator(`[data-profit-remainder="${profit}"]`);
  await expect(result).toContainText(cue);
  await expect(result.locator('[data-profit-coins]')).toHaveAttribute('data-profit-coins',String(Math.floor(Math.abs(profit)/100)));
  await expect(result.locator('[data-profit-coins]')).toHaveAttribute('data-profit-slots',profit < 0 ? 'missing' : 'filled');
  await expect(result.locator('[data-profit-fraction="50"]')).toHaveCount(Math.abs(profit) % 100 === 50 ? 1 : 0);
  await match.click();
  await expect(view.locator('[data-profit-result]')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
 }
});

for (const locale of LOCALES) test(`${locale}: Explorer reconfirms the pictured product after changing its category`, async ({page}) => {
 const stage = EQ_STAGES.find(({id}) => id === 'choose-your-product')!;
 const savedLocale = locale === 'en' ? 'ro' : 'en';
 const savedIdea = explorerBusinessReflection[savedLocale].choices['create-an-idea'][0];
 const localIdea = explorerBusinessReflection[locale].choices['create-an-idea'][0];
 await seedAtStage(page,'explorer',stage.order,savedIdea.label);
 await page.addInitScript(() => Object.defineProperty(window,'speechSynthesis',{value:undefined}));
 await page.setViewportSize({width:320,height:760});
 await page.goto(`/${locale}/entrepreneur-quest/build`);
 const view = page.locator('[data-explorer-product]');
 const category = (icon: string) => view.getByRole('button').filter({hasText:icon});
 const confirm = view.locator('[data-explorer-product-confirm]');
 const save = view.locator('[data-explorer-product-save]');

 await expect(view.locator('input,textarea')).toHaveCount(0);
 await category('🍔').press('Enter');
 await expect(confirm.locator('[data-product-picture]')).toHaveText(savedIdea.icon);
 await expect(confirm).toHaveAccessibleName(localIdea.label);
 await expect(confirm).toContainText(localIdea.label);
 await expect(save).toBeDisabled();
 await confirm.press('Enter');
 await expect(save).toBeEnabled();
 await page.reload();
 await expect(confirm).toHaveAccessibleName(localIdea.label);
 await expect(save).toBeEnabled();
 await category('🎨').first().click();
 await expect(confirm).toHaveAttribute('aria-pressed','false');
 await expect(save).toBeDisabled();
 await page.reload();
 await expect(save).toBeDisabled();
 await confirm.press('Enter');
 await save.press('Enter');
 await expect(view).toHaveCount(0);
 const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('moneyquest_entrepreneur_quest_v1')!).byBand.explorer);
 expect(saved.business.productCategory).toBe('art');
 expect(saved.business.productDescription).toBe(savedIdea.label);
 expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
});
