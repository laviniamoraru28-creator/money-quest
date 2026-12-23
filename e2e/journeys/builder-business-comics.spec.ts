import {expect, test, type Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';
import {LOCALES} from '../../src/i18n/config';
import {createDefaultState} from '../../src/lib/local-progress/state';
import {createDefaultState as createEntrepreneurState} from '../../src/lib/entrepreneur-quest/state';
import {EQ_STAGES} from '../../src/content/entrepreneur-quest/structures';

async function start(page: Page, locale: string, band = 'builder') {
  await page.addInitScript(progress => {
    localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(progress));
    localStorage.setItem('moneyquest_avatar_v1', '2');
  }, {...createDefaultState(), ageBand: band});
  await page.goto(`/${locale}/entrepreneur-quest/build`);
}

for (const locale of LOCALES) {
  test(`${locale}: business panels lead to a separate task at 320px`, async ({page}) => {
    const messages = JSON.parse(readFileSync(`messages/${locale}.json`, 'utf8'));
    const copy = messages.entrepreneurQuest.stages['find-a-problem'];
    await page.setViewportSize({width: 320, height: 760});
    await start(page, locale);
    const comic = page.locator('[data-builder-comic="find-a-problem"]');
    const next = comic.getByRole('button', {name: messages.entrepreneurQuest.continueButton, exact: true});
    const back = comic.getByRole('button', {name: messages.common.back, exact: true});
    const line = comic.locator('[data-panel-line]');
    await expect(line).toHaveText(copy.learnText);
    await expect(comic.locator('img').first()).toHaveAttribute('src', /entrepreneur(%2F|\/)intro.webp/);
    await expect(back).toBeDisabled();
    for (const button of [back, next]) {
      expect(await button.evaluate(el => el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(48);
    }
    await expect(page.locator('#eq-field-find-a-problem')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await next.press('Enter');
    await expect(line).toHaveText(copy.fieldLabel);
    expect(await comic.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await back.click();
    await expect(line).toHaveText(copy.learnText);
    await next.click();
    await next.press('Enter');
    await expect(comic).toHaveCount(0);
    await expect(page.locator('[data-builder-activity]')).toBeFocused();
    await expect(page.locator('#eq-field-find-a-problem')).toBeVisible();
    await expect(page.getByRole('button', {name: messages.entrepreneurQuest.saveAndContinueButton, exact: true})).toBeDisabled();
    const completed = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('moneyquest_entrepreneur_quest_v1') ?? '{}').byBand?.builder?.completedStageIds ?? []);
    expect(completed).toEqual([]);
  });
}

for (const locale of LOCALES) {
  test(`${locale}: all 18 Builder business openings hand off to practical stages at 320px`, async ({page}, info) => {
    test.skip(info.project.name !== 'desktop-chrome', 'the full nine-locale matrix runs once in Chromium');
    test.setTimeout(240000);
    const messages = JSON.parse(readFileSync(`messages/${locale}.json`, 'utf8'));
    await page.setViewportSize({width: 320, height: 760});
    await page.goto(`/${locale}`);
    await page.evaluate(progress => {
      localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(progress));
      localStorage.setItem('moneyquest_avatar_v1', '2');
    }, {...createDefaultState(), ageBand: 'builder'});

    for (const stage of EQ_STAGES) {
      const entrepreneur = createEntrepreneurState();
      entrepreneur.completedStageIds = EQ_STAGES.filter(item => item.order < stage.order).map(item => item.id);
      if (entrepreneur.completedStageIds.includes('make-your-first-sale')) {
        entrepreneur.latestSimulatorRun = {
          startingMoneyMinorUnits: 5000,
          materialsMinorUnits: 400,
          packagingMinorUnits: 200,
          advertisingMinorUnits: 100,
          savedAsideMinorUnits: 0,
          unitsMade: 10,
          unitsSold: 8,
          salesMinorUnits: 1600,
          costsMinorUnits: 700,
          profitMinorUnits: 900,
          remainingMoneyMinorUnits: 5900,
        };
      }
      await page.evaluate(state => {
        localStorage.setItem('moneyquest_entrepreneur_quest_v1', JSON.stringify({byBand: {builder: state}}));
      }, entrepreneur);
      await page.goto(`/${locale}/entrepreneur-quest/build`);

      const comic = page.locator(`[data-builder-comic="${stage.id}"]`);
      const line = comic.locator('[data-panel-line]');
      const next = comic.getByRole('button', {name: messages.entrepreneurQuest.continueButton, exact: true});
      await expect(comic, stage.id).toBeVisible();
      await expect(line, stage.id).toHaveText(messages.entrepreneurQuest.stages[stage.id].learnText);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), stage.id).toBe(true);
      await next.click();
      await expect(comic, stage.id).toHaveAttribute('data-scene', '2');
      expect((await line.innerText()).trim().length, stage.id).toBeGreaterThan(0);
      await next.click();
      await expect(page.locator(`[data-builder-activity="${stage.id}"]`), stage.id).toBeVisible();
      const completed = await page.evaluate(() =>
        JSON.parse(localStorage.getItem('moneyquest_entrepreneur_quest_v1') ?? '{}').byBand?.builder?.completedStageIds ?? []);
      expect(completed, stage.id).not.toContain(stage.id);
    }
  });
}

test('Business comic respects reduced motion and passes axe', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await start(page, 'en');
  await page.locator('[data-panel-next]').press('Enter');
  await expect(page.locator('[data-panel-line]')).toHaveCSS('animation-name', 'none');
  const result = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(result.violations).toEqual([]);
});

for (const band of ['explorer', 'strategist']) {
  test(`${band}: business activity opens directly`, async ({page}) => {
    await start(page, 'en', band);
    // Explorer's no-typing reflection is the picture-choice ExplorerBusinessReflection
    // component (data-visual-choice), not the ReflectTextStage text-field fallback.
    const target = band === 'explorer' ? '[data-visual-choice]' : '#eq-field-find-a-problem';
    await expect(page.locator(target).first()).toBeVisible();
    await expect(page.locator('[data-builder-comic]')).toHaveCount(0);
  });
}
