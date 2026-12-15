import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';
import {LESSON_STRUCTURES} from '../../src/content/curriculum/structures';
import {LOCALES} from '../../src/i18n/config';

const messagesByLocale = Object.fromEntries(
  LOCALES.map(locale => [locale, JSON.parse(readFileSync(`messages/${locale}.json`, 'utf8'))])
);
const explorerLessons = LESSON_STRUCTURES.filter(lesson => lesson.ageBand === 'explorer');
const explorerTopics = [...new Set(explorerLessons.map(lesson => lesson.topicId))];

function lessonFor(band: 'explorer'|'builder'|'strategist', topicId: string) {
  return LESSON_STRUCTURES.find(lesson => lesson.ageBand === band && lesson.topicId === topicId)!;
}

function progress(ageBand: string) {
  return {ageBand, currencyCode: 'GBP', xpTotal: 0, walletBalanceMinorUnits: 0, completedActivityIds: [], goals: [], earnedBadgeIds: []};
}

for (const locale of LOCALES) {
  test(`${locale}: every Explorer money lesson starts with a practical visual activity, never a comic or reading panel`, async ({page}) => {
    test.setTimeout(90000);
    await page.setViewportSize({width: 320, height: 760});
    await page.addInitScript(state => localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(state)), progress('explorer'));
    const messages = messagesByLocale[locale];

    for (const topicId of explorerTopics) {
      const lesson = lessonFor('explorer', topicId);
      await page.goto(`/${locale}/play/world/${lesson.worldId}/lesson/${lesson.id}`);
      const intro = page.locator('[data-explorer-practical-intro]');
      const activity = page.locator('[data-explorer-interactive-lesson]');
      await expect(intro, topicId).toBeVisible();
      await expect(activity, topicId).toBeVisible();
      await expect(page.locator('[data-explorer-comic-lesson]'), topicId).toHaveCount(0);
      await expect(page.locator('[data-builder-comic-lesson]'), topicId).toHaveCount(0);
      await expect(page.locator('#mission-story p'), topicId).toHaveCount(0);
      await expect(page.getByRole('textbox'), topicId).toHaveCount(0);
      await expect(page.locator('[data-lesson-section="lesson"] h1'), topicId).toHaveText(messages.curriculum[lesson.id].title);
      await expect(intro.getByRole('button', {name: messages.a11y.listenToLessonLabel, exact: true}), topicId).toHaveCount(1);
      const order = await page.evaluate(() => {
        const all = Array.from(document.querySelector('main')!.querySelectorAll('*'));
        return {
          intro: all.indexOf(document.querySelector('[data-explorer-practical-intro]')!),
          activity: all.indexOf(document.querySelector('[data-explorer-interactive-lesson]')!),
        };
      });
      expect(order.intro, topicId).toBeGreaterThanOrEqual(0);
      expect(order.intro, topicId).toBeLessThan(order.activity);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), topicId).toBe(true);
    }
  });
}

for (const locale of ['en', 'ro'] as const) {
  test(`${locale}: Builder keeps the cinematic comic while Explorer does not`, async ({page}) => {
    const builder = lessonFor('builder', 'money_basics');
    await page.addInitScript(state => localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(state)), progress('builder'));
    await page.goto(`/${locale}/play/world/${builder.worldId}/lesson/${builder.id}`);
    await expect(page.locator('[data-builder-comic-lesson="money_basics"]')).toBeVisible();
    await expect(page.locator('[data-explorer-practical-intro]')).toHaveCount(0);
    await expect(page.locator('[data-explorer-comic-lesson]')).toHaveCount(0);
  });

  test(`${locale}: Strategist keeps its differentiated reading lesson without either comic`, async ({page}) => {
    const strategist = lessonFor('strategist', 'money_basics');
    await page.addInitScript(state => localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(state)), progress('strategist'));
    await page.goto(`/${locale}/play/world/${strategist.worldId}/lesson/${strategist.id}`);
    await expect(page.locator('[data-lesson-illustration="money_basics"]')).toBeVisible();
    await expect(page.locator('[data-builder-comic-lesson]')).toHaveCount(0);
    await expect(page.locator('[data-explorer-practical-intro]')).toHaveCount(0);
  });
}

test('Explorer practical lesson is keyboard accessible, WCAG clean and has no mandatory prose', async ({page}) => {
  const lesson = lessonFor('explorer', 'money_basics');
  await page.setViewportSize({width: 320, height: 760});
  await page.addInitScript(state => localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(state)), progress('explorer'));
  await page.goto(`/en/play/world/${lesson.worldId}/lesson/${lesson.id}`);
  const intro = page.locator('[data-explorer-practical-intro]');
  await expect(intro).toBeVisible();
  await expect(page.locator('#mission-story p')).toHaveCount(0);
  const listen = intro.getByRole('button');
  await listen.focus();
  await expect(listen).toBeFocused();
  const scan = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
  expect(scan.violations).toEqual([]);
});

test('Explorer full money basics journey keeps every practical activity after removing the comic', async ({page}) => {
  const lesson = lessonFor('explorer', 'money_basics');
  await page.addInitScript(state => localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(state)), progress('explorer'));
  await page.goto(`/en/play/world/coin-cove/lesson/${lesson.id}`);
  await expect(page.locator('[data-explorer-comic-lesson]')).toHaveCount(0);
  await expect(page.locator('[data-explorer-practical-intro]')).toBeVisible();

  const discover = page.locator('[data-explorer-discover] button[aria-pressed]');
  await expect(discover).toHaveCount(3);
  for (let index = 0; index < 3; index++) await discover.nth(index).click();
  await page.locator('[data-explorer-discover] button:not([aria-pressed]):not([title])').click();

  await expect(page.locator('[data-explorer-coin-count]')).toBeVisible();
  for (let index = 0; index < 3; index++) await page.locator('[data-explorer-coin-count] button:not([title])').nth(1).click();
  await page.locator('[data-explorer-coin-count] button').last().click();
  await page.locator('[data-explorer-coin-count] button').last().click();

  await expect(page.locator('[data-explorer-mini-shop]')).toBeVisible();
  await page.locator('[data-explorer-mini-shop] button[aria-pressed]').first().click();
  await page.locator('[data-explorer-mini-shop] button:not([aria-pressed]):not([title])').first().click();
  await expect(page.locator('[data-explorer-picture-choice]')).toBeVisible();
});

for (const locale of LOCALES) {
  test(`${locale}: Explorer coin-cove starts with the first practical lesson, not a separate theory screen`, async ({page}) => {
    await page.addInitScript(state => localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(state)), progress('explorer'));
    await page.goto(`/${locale}/play/world/coin-cove`);
    await expect(page.locator('#money-examples-heading')).toHaveCount(0);
    await expect(page.locator('[data-explorer-mini-shop]')).toHaveCount(0);
    const lesson = lessonFor('explorer', 'money_basics');
    await expect(page.locator(`main a[href="/${locale}/play/world/coin-cove/lesson/${lesson.id}"]`)).toBeVisible();
  });
}
