import {expect, test} from '@playwright/test';
import {createDefaultState} from '../../src/lib/local-progress/state';
import {EQ_BADGE_IDS} from '../../src/content/entrepreneur-quest/structures';
import en from '../../messages/en.json';
import ro from '../../messages/ro.json';

for (const [locale, messages] of Object.entries({en, ro})) {
  test(`Explorer ${locale}: three picture decisions persist in one business without speech or typing`, async ({page}) => {
    await page.setViewportSize({width: 320, height: 760});
    await page.addInitScript(progress => {
      Object.defineProperty(window, 'speechSynthesis', {value: undefined});
      const key = 'moneyquest_local_progress_v1';
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(progress));
    }, {...createDefaultState(), ageBand: 'explorer'});
    await page.goto(`/${locale}/entrepreneur-quest/build`);
    const main = page.getByRole('main');
    const saved = () => page.evaluate(() =>
      JSON.parse(localStorage.getItem('moneyquest_entrepreneur_quest_v1') ?? 'null')?.byBand?.explorer);
    const badges = () => page.evaluate(() =>
      JSON.parse(localStorage.getItem('moneyquest_local_progress_v1')!).earnedBadgeIds);
    const completed: string[] = [];
    const business: Record<string, string> = {};
    const copy = messages.entrepreneurQuest;

    async function picture(stage: string, field: string, index: number) {
      const wrapper = main.locator(`[data-explorer-reflection="${stage}"]`);
      const choices = wrapper.locator('[data-visual-choice]');
      const next = wrapper.locator('[data-explorer-reflection-continue]');
      await expect(choices).toHaveCount(3);
      await expect(main.getByRole('textbox')).toHaveCount(0);
      await expect(next).toBeDisabled();
      const choice = choices.nth(index);
      const label = (await choice.locator('span:not([aria-hidden="true"])').first().textContent())?.trim();
      expect(label).toBeTruthy();
      business[field] = label!;
      if (locale === 'en') await choice.press('Enter');
      else await choice.click();
      await expect(choice).toHaveAttribute('aria-pressed', 'true');
      await expect.poll(saved).toMatchObject({business, completedStageIds: completed});
      await page.reload();
      await expect(choice).toHaveAttribute('aria-pressed', 'true');
      await expect(next).toBeEnabled();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await next.press('Enter');
      completed.push(stage);
      await expect.poll(saved).toMatchObject({business, completedStageIds: completed});
    }

    expect(await badges()).not.toContain(EQ_BADGE_IDS.problemSolver);
    const index = locale === 'en' ? 0 : 1;
    await picture('find-a-problem', 'problem', index);
    await expect.poll(badges).toContain(EQ_BADGE_IDS.problemSolver);
    expect(await badges()).not.toContain(EQ_BADGE_IDS.ideaFinder);
    await picture('create-an-idea', 'ideaDescription', index);
    await expect.poll(badges).toContain(EQ_BADGE_IDS.ideaFinder);

    // These intermediate missions still have written choices. Exercise their
    // actual controls without claiming that their meaning is clear to a pre-reader.
    for (const [stage, event] of [['research-demand', 'market-detective-reflection'],
      ['test-the-idea', 'test-before-invest']] as const) {
      await expect(main.getByRole('heading', {name: copy.stages[stage].title, exact: true})).toBeVisible();
      await expect(main.getByRole('textbox')).toHaveCount(0);
      const decision = copy.decisionEvents[event].choices[index]!;
      await main.getByRole('button', {name: decision.label, exact: true}).click();
      await expect(main.getByText(decision.consequence, {exact: true})).toBeVisible();
      await main.getByRole('button', {name: copy.saveAndContinueButton, exact: true}).click();
      completed.push(stage);
      await expect.poll(saved).toMatchObject({completedStageIds: completed, decisionChoices: {[event]: decision.key}});
    }
    await picture('name-your-business', 'businessName', index);
    await page.reload();
    await expect(main.getByRole('heading', {name: copy.stages['create-your-logo'].title, exact: true})).toBeVisible();
    expect(await saved()).toMatchObject({business, completedStageIds: completed, pitchCompleted: false});
  });
}
