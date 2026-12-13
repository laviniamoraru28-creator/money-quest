import {openBuilderTask} from '../fixtures/builder-scenes';
import {test,expect,type Page} from '@playwright/test';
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
 const next = page.getByRole('button', {name: 'Save and Continue', exact: true});
 await page.getByRole('button', {name: 'Crafts', exact: true}).click();
 await expect(next).toBeDisabled();
 await page.getByRole('button', {name: idea, exact: true}).click();
 await expect(page.locator('#eq-product-description')).toHaveValue(idea);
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
 test(`Explorer ${stageId} uses two practical picture actions without typing or visible answer text`, async ({page}) => {
  const stage = EQ_STAGES.find(item => item.id === stageId)!;
  await page.setViewportSize({width: 320, height: 760});
  await seedAtStage(page, 'explorer', stage.order);
  await page.goto('/en/entrepreneur-quest/build');
  const main = page.getByRole('main');
  await expect(main.getByRole('textbox')).toHaveCount(0);
  const actions = main.locator(`[data-explorer-reflect-option="${stageId}"]`);
  await expect(actions).toHaveCount(2);
  for (const action of await actions.all()) {
   const box = await action.boundingBox();
   const declaredMinHeight = await action.evaluate(element => Number.parseFloat(getComputedStyle(element).minHeight));
   expect(declaredMinHeight).toBeGreaterThanOrEqual(128);
   expect(box?.height ?? 0).toBeGreaterThanOrEqual(96);
   expect(await action.getAttribute('aria-label')).toBeTruthy();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  const next = main.locator(`[data-explorer-reflect-continue="${stageId}"]`);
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
  const actions = page.locator('[data-explorer-reflect-option="find-a-problem"]');
  await expect(actions).toHaveCount(2);
  const labels = await actions.evaluateAll(nodes => nodes.map(node => node.getAttribute('aria-label')));
  expect(labels.every(label => Boolean(label?.trim()))).toBe(true);
  expect(new Set(labels).size).toBe(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
 });
}
