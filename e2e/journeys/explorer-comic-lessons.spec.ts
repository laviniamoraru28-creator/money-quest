import {completeExplorerMoneyBasics} from '../fixtures/explorer-money-basics';
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';
import {LESSON_STRUCTURES} from '../../src/content/curriculum/structures';
import {LOCALES} from '../../src/i18n/config';

/**
 * Explorer lessons must open their practical visual activity directly.
 * The supplied comic assets stay in the repository for Builder adaptation,
 * but they must never become a reading gate for children aged 6 to 8.
 */
const messagesByLocale = Object.fromEntries(LOCALES.map((locale) => [locale, JSON.parse(readFileSync(`messages/${locale}.json`, 'utf8'))]));
const explorerLessons = LESSON_STRUCTURES.filter((lesson) => lesson.ageBand === 'explorer');

function lessonFor(band: 'explorer'|'builder'|'strategist', topicId: string) {
  return LESSON_STRUCTURES.find(lesson => lesson.ageBand === band && lesson.topicId === topicId)!;
}

const practicalScenes: Record<string, string> = {
  money_basics: '[data-explorer-discover]',
  needs_wants: '[data-explorer-picture-sort]',
  saving: '[data-explorer-saving-jar]',
  currencies: '[data-travel-purse]',
  giving: '[data-explorer-picture-sort]',
  long_term_thinking: '[data-weekly-saving]',
  investing_basics: '[data-investment-practice]',
  junior_isa: '[data-guided-saving]',
  scams: '[data-safety]',
  digital_money: '[data-crystal-shop]',
};

function progress(ageBand: string) {
  return {ageBand, currencyCode: 'GBP', xpTotal: 0, walletBalanceMinorUnits: 0, completedActivityIds: [], goals: [], earnedBadgeIds: []};
}

test('all ten Money Explorer lessons have a direct practical scene', () => {
  expect(explorerLessons).toHaveLength(10);
  expect(explorerLessons.map((lesson) => lesson.topicId).sort()).toEqual(Object.keys(practicalScenes).sort());
});

for (const locale of LOCALES) {
  test(`${locale}/explorer: all ten lessons open practical activities without comic or prose gates`, async ({page}) => {
    test.setTimeout(120000);
    await page.addInitScript((state) => localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(state)), progress('explorer'));
    for (const lesson of explorerLessons) {
      await page.goto(`/${locale}/play/world/${lesson.worldId}/lesson/${lesson.id}`);

      const scene = page.locator(practicalScenes[lesson.topicId]!);
      await expect(scene).toBeVisible();
      await expect(scene.getByRole('button').first()).toBeEnabled();
      await expect(page.locator('[data-explorer-comic-lesson]')).toHaveCount(0);
      await expect(page.locator('[data-builder-comic-lesson]')).toHaveCount(0);
      await expect(page.locator('[data-lesson-illustration]')).toHaveCount(0);
      await expect(page.locator('textarea, input[type="text"]')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
    }
  });
}

for (const locale of ['en', 'ro'] as const) {
  test(`${locale}/builder money_basics: keeps the cinematic comic, not Explorer's visual path`, async ({page}) => {
    const lesson = LESSON_STRUCTURES.find((item) => item.ageBand === 'builder' && item.topicId === 'money_basics')!;
    await page.addInitScript((state) => localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(state)), progress('builder'));
    await page.goto(`/${locale}/play/world/${lesson.worldId}/lesson/${lesson.id}`);
    await expect(page.locator('[data-builder-comic-lesson="money_basics"]')).toBeVisible();
    await expect(page.locator('[data-explorer-comic-lesson]')).toHaveCount(0);
  });

  test(`${locale}/strategist money_basics: keeps its own lesson presentation`, async ({page}) => {
    const lesson = LESSON_STRUCTURES.find((item) => item.ageBand === 'strategist' && item.topicId === 'money_basics')!;
    await page.addInitScript((state) => localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(state)), progress('strategist'));
    await page.goto(`/${locale}/play/world/${lesson.worldId}/lesson/${lesson.id}`);
    await expect(page.locator('[data-lesson-illustration="money_basics"]')).toBeVisible();
    await expect(page.locator('[data-explorer-comic-lesson]')).toHaveCount(0);
    await expect(page.locator('[data-lesson-section="lesson"] h1')).toHaveText(messagesByLocale[locale].curriculum[lesson.id].title);
  });
}

for (const locale of ['en', 'ro'] as const) {
  test(`${locale}: Builder keeps the cinematic comic while Explorer does not`, async ({page}) => {
    const builder = lessonFor('builder', 'money_basics');
    await page.addInitScript(state => localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(state)), progress('builder'));
    await page.goto(`/${locale}/play/world/${builder.worldId}/lesson/${builder.id}`);
    await expect(page.locator('[data-builder-comic-lesson="money_basics"]')).toBeVisible();
    await expect(page.locator('[data-explorer-comic-lesson]')).toHaveCount(0);
  });

  test(`${locale}: Strategist keeps its differentiated reading lesson without either comic`, async ({page}) => {
    const strategist = lessonFor('strategist', 'money_basics');
    await page.addInitScript(state => localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(state)), progress('strategist'));
    await page.goto(`/${locale}/play/world/${strategist.worldId}/lesson/${strategist.id}`);
    await expect(page.locator('[data-lesson-illustration="money_basics"]')).toBeVisible();
    await expect(page.locator('[data-builder-comic-lesson]')).toHaveCount(0);
  });
}

test('Explorer practical lesson is keyboard accessible, WCAG clean and has no mandatory prose', async ({page}) => {
  const lesson = lessonFor('explorer', 'money_basics');
  await page.setViewportSize({width: 320, height: 760});
  await page.addInitScript(state => localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(state)), progress('explorer'));
  await page.goto(`/en/play/world/${lesson.worldId}/lesson/${lesson.id}`);
  const discover = page.locator('[data-explorer-discover]');
  await expect(discover).toBeVisible();
  await expect(page.locator('textarea, input[type="text"]')).toHaveCount(0);
  const firstControl = discover.getByRole('button').first();
  await firstControl.focus();
  await expect(firstControl).toBeFocused();
  const scan = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
  expect(scan.violations).toEqual([]);
});

test('Explorer full money basics journey keeps every practical activity after removing the comic', async ({page}) => {
  const lesson = lessonFor('explorer', 'money_basics');
  await page.addInitScript(state => localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(state)), progress('explorer'));
  await page.goto(`/en/play/world/coin-cove/lesson/${lesson.id}`);
  await expect(page.locator('[data-explorer-comic-lesson]')).toHaveCount(0);

  const discover = page.locator('[data-explorer-discover]');
  await expect(discover).toBeVisible();
  // The target cycles banknote, coin, card (see ExplorerInteractiveLesson's
  // money_basics stage 0) - tap the matching picture each round.
  for (const matchId of ['banknote', 'coin', 'card']) {
    await discover.locator(`[data-match="${matchId}"]`).click();
  }

  await expect(page.locator('[data-explorer-coin-count]')).toBeVisible();
  for (let index = 0; index < 3; index++) await page.locator('[data-explorer-coin-count] button:not([title])').nth(1).click();
  await page.locator('[data-explorer-coin-count] button').last().click();
  await page.locator('[data-explorer-coin-count] button').last().click();

  await expect(page.locator('[data-explorer-mini-shop]')).toBeVisible();
  await page.locator('[data-explorer-mini-shop] button[aria-pressed]').first().click();
  await page.locator('[data-explorer-mini-shop] button:not([aria-pressed]):not([title])').first().click();

  // ChangeTray: round 0 needs paid(3)-price(2)=1 coin, round 1 needs 5-3=2.
  await expect(page.locator('[data-change-tray]')).toBeVisible();
  await page.locator('[data-change-tray] [data-coin]').first().click();
  await page.locator('[data-submit-change]').click();
  await page.locator('[data-change-tray] [data-coin]').nth(0).click();
  await page.locator('[data-change-tray] [data-coin]').nth(1).click();
  await page.locator('[data-submit-change]').click();

  await expect(page.locator('[data-link-debit]')).toBeVisible();
  await page.locator('[data-link-account]').click();
  await expect(page.locator('[data-mission-result]')).toBeVisible();
});

for (const locale of LOCALES) {
  test(`${locale}/explorer coin-cove starts with the first practical lesson, not a separate theory screen`, async ({page}) => {
    const lesson = explorerLessons.find((item) => item.topicId === 'money_basics')!;
    await page.addInitScript((state) => localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(state)), progress('explorer'));
    await page.goto(`/${locale}/play/world/coin-cove`);
    await expect(page.locator('#money-examples-heading')).toHaveCount(0);
    await expect(page.locator('[data-explorer-mini-shop]')).toHaveCount(0);
    await expect(page.locator(`main a[href="/${locale}/play/world/coin-cove/lesson/${lesson.id}"]`)).toBeVisible();
  });
}

for (const locale of LOCALES) {
  test(`${locale}/explorer money_basics completes cash, shopping, change and earns one reward even on replay`, async ({page}) => {
    await page.setViewportSize({width: 320, height: 760});
    const lesson = explorerLessons.find((item) => item.topicId === 'money_basics')!;
    const key = 'moneyquest_local_progress_v1';
    await page.addInitScript(({key, state}) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(state));
    }, {key, state: progress('explorer')});
    await page.goto(`/${locale}/play/world/coin-cove/lesson/${lesson.id}`);

    const saved = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)!), key);
    const before = await saved();
    await expect(page.locator('[data-explorer-comic-lesson]')).toHaveCount(0);
    await completeExplorerMoneyBasics(page, locale);
    await expect(page.locator('[data-mission-result]')).toBeVisible();
    await expect.poll(async () => (await saved()).walletBalanceMinorUnits).toBeGreaterThan(before.walletBalanceMinorUnits);
    const earned = await saved();
    expect(earned.completedActivityIds).toEqual([lesson.id]);

    await page.reload();
    await completeExplorerMoneyBasics(page, locale);
    await expect(page.locator('[data-mission-result]')).toBeVisible();
    const replayed = await saved();
    expect(replayed.walletBalanceMinorUnits).toBe(earned.walletBalanceMinorUnits);
    expect(replayed.completedActivityIds).toEqual(earned.completedActivityIds);
  });
}
