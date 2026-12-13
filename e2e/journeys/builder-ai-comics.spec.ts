import {expect, test} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';
import {LOCALES} from '../../src/i18n/config';
import {createDefaultState} from '../../src/lib/local-progress/state';
import lessons from '../../src/content/ai-quest/lessons.json';
import {openBuilderTask} from '../fixtures/builder-scenes';

for (const locale of LOCALES) {
  test(`${locale}: AI Builder openings keep the simulated workshop and require practice`, async ({page}) => {
    const messages = JSON.parse(readFileSync(`messages/${locale}.json`, 'utf8'));
    const copy = lessons[locale];
    const eq = messages.entrepreneurQuest;
    const lab = eq.aiLab;
    await page.setViewportSize({width: 320, height: 760});
    await page.emulateMedia({reducedMotion: 'reduce'});
    await page.addInitScript(state => {
      if (!localStorage.getItem('moneyquest_local_progress_v1')) {
        localStorage.setItem('moneyquest_local_progress_v1', JSON.stringify(state));
      }
    }, {...createDefaultState(), ageBand: 'builder'});
    await page.goto(`/${locale}/ai-quest`);
    const comic = page.locator('[data-builder-comic]');
    const line = comic.locator('[data-panel-line]');
    const activity = page.locator('[data-builder-activity]');
    const button = (name: string) => activity.getByRole('button', {name, exact: true});
    const completed = () => page.evaluate(() =>
      JSON.parse(localStorage.getItem('moneyquest_local_progress_v1')!).completedActivityIds);
    await expect(line).toHaveText(copy.definition);
    await expect(line).toHaveCSS('animation-name', 'none');
    await expect(activity).toHaveCount(0);
    if (locale === 'en') {
      const audit = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      expect(audit.violations).toEqual([]);
    }
    for (let step = 1; step <= 5; step++) {
      await expect(comic).toHaveAttribute('data-builder-comic', `ai-${step}`);
      await expect(page.locator('[data-opening-title]')).toHaveText(copy.titles[step - 1]!);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await openBuilderTask(page, `ai-${step}`);
      expect(await completed()).not.toContain(`ai-quest-builder-lesson-${step}`);
      const proceed = button(eq.continueButton);
      await expect(proceed).toHaveCount(0);
      if (step === 1) {
        const prompt = lab.askAi.questions['brainstorm-ideas'];
        await expect(button(copy.suggestIdeas)).toBeDisabled();
        await button(prompt.question).click();
        await expect(activity.getByText(prompt.answer, {exact: true})).toBeVisible();
        await button(copy.suggestIdeas).click();
      } else if (step === 2) {
        await button(lab.promptQuality.options.better).click();
      } else if (step === 3) {
        await activity.getByRole('spinbutton').fill('18');
        await button(messages.lesson.checkMyAnswer).click();
      } else if (step === 4) {
        await button(lab.wrongAnswer.choices['check-the-data-first'].label).click();
      } else {
        await button(lab.privacy.quizOptions['customer-phone-number']).click();
        await expect(proceed).toHaveCount(0);
        await button(lab.privacy.quizOptions['product-name']).click();
      }
      await proceed.click();
      await expect.poll(completed).toContain(`ai-quest-builder-lesson-${step}`);
      if (step === 1) await page.reload();
    }
    await expect.poll(completed).toContain('ai-quest-builder');
  });
}
