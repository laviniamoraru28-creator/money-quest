import {completeExplorerMoneyBasics} from '../fixtures/explorer-money-basics';
import {test, expect} from '@playwright/test';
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
      await expect(page.locator('[data-lesson-illustration]')).toHaveCount(0);
      await expect(page.locator('textarea, input[type="text"]')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
    }
  });
}

for (const locale of ['en', 'ro'] as const) {
  for (const band of ['builder', 'strategist'] as const) {
    test(`${locale}/${band} money_basics: keeps its own lesson presentation`, async ({page}) => {
      const lesson = LESSON_STRUCTURES.find((item) => item.ageBand === band && item.topicId === 'money_basics')!;
      await page.addInitScript((state) => localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(state)), progress(band));
      await page.goto(`/${locale}/play/world/${lesson.worldId}/lesson/${lesson.id}`);
      await expect(page.locator('[data-lesson-illustration="money_basics"]')).toBeVisible();
      await expect(page.locator('[data-explorer-comic-lesson]')).toHaveCount(0);
      await expect(page.locator('[data-lesson-section="lesson"] h1')).toHaveText(messagesByLocale[locale].curriculum[lesson.id].title);
    });
  }
}

for (const locale of LOCALES) {
  test(`${locale}/explorer coin-cove starts with the practical lesson`, async ({page}) => {
    const lesson = explorerLessons.find((item) => item.topicId === 'money_basics')!;
    await page.addInitScript((state) => localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(state)), progress('explorer'));
    await page.goto(`/${locale}/play/world/coin-cove`);
    await expect(page.locator('#money-examples-heading')).toHaveCount(0);
    await expect(page.locator(`main a[href="/${locale}/play/world/coin-cove/lesson/${lesson.id}"]`)).toBeVisible();
  });
}

for (const locale of ['en', 'ro'] as const) {
  test(`${locale}/explorer money_basics completes cash, shopping, change and reward without duplicate screens`, async ({page}) => {
    const lesson = explorerLessons.find((item) => item.topicId === 'money_basics')!;
    await page.addInitScript((state) => localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(state)), progress('explorer'));
    await page.goto(`/${locale}/play/world/coin-cove/lesson/${lesson.id}`);

    await expect(page.locator('[data-explorer-comic-lesson]')).toHaveCount(0);
    await completeExplorerMoneyBasics(page, locale);
    await expect(page.locator('#mission-result')).toBeVisible();
  });
}
