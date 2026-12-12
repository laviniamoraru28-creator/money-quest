import {expect, test} from "@playwright/test";
import {readFileSync} from "node:fs";
import {LOCALES} from "../../src/i18n/config";
import {createDefaultState} from "../../src/lib/local-progress/state";

for (const locale of LOCALES) {
  test(`${locale}: Explorer completes five practical offline AI experiments`, async ({page}) => {
    const messages = JSON.parse(readFileSync(`messages/${locale}.json`, "utf8"));
    await page.addInitScript(state => {
      if (!localStorage.getItem("moneyquest_local_progress_v1")) {
        localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(state));
      }
      localStorage.setItem("moneyquest_accessibility_prefs_v1", JSON.stringify({reducedMotion:true}));
    }, {...createDefaultState(), ageBand:"explorer"});
    await page.setViewportSize({width:320,height:760});
    await page.goto(`/${locale}/ai-quest`);

    const continueLabel = messages.entrepreneurQuest.continueButton;
    const finish = async (number: number) => {
      const experiment = page.locator(`[data-explorer-ai-experiment="${number}"]`);
      await expect(experiment).toBeVisible();
      await expect(experiment.getByRole("textbox")).toHaveCount(0);
      await expect(experiment.locator("textarea")).toHaveCount(0);
      await expect(experiment).not.toContainText(/\b(read|write|type|speak)\b/i);
      await expect(experiment.getByRole("status")).toContainText("✓");
      await experiment.getByRole("button",{name:continueLabel,exact:true}).click();
    };

    const first = page.locator('[data-explorer-ai-experiment="1"]');
    await first.locator("[data-ai-helper-choice] button").first().press("Enter");
    await finish(1);

    const second = page.locator('[data-explorer-ai-experiment="2"]');
    for (const button of await second.locator("[data-ai-prompt-builder] button").all().then(items => items.slice(0,3))) await button.click();
    await finish(2);

    const third = page.locator('[data-explorer-ai-experiment="3"]');
    for (const button of await third.locator("[data-ai-coin-check] button").all()) await button.click();
    await expect(third.locator("[data-ai-coin-check]")).toContainText("3");
    await finish(3);

    await page.reload();
    const fourth = page.locator('[data-explorer-ai-experiment="4"]');
    await expect(fourth).toBeVisible();
    for (const button of await fourth.locator("[data-ai-error-check] button").all()) await button.click();
    await finish(4);

    const fifth = page.locator('[data-explorer-ai-experiment="5"]');
    const privacy=fifth.locator("[data-ai-privacy-sort]");
    await privacy.locator('[data-ai-privacy-item="0"]').click();
    await privacy.locator('[data-ai-privacy-destination="0"]').click();
    await privacy.locator('[data-ai-privacy-item="1"]').click();
    await privacy.locator('[data-ai-privacy-destination="1"]').click();
    await finish(5);

    const state = await page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_local_progress_v1")!));
    expect(state.completedActivityIds).toEqual(expect.arrayContaining([
      "ai-quest-explorer",
      ...[1,2,3,4,5].map(number => `ai-quest-explorer-lesson-${number}`),
    ]));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test("Explorer AI experiments give a visible retry without losing the activity", async ({page}) => {
  await page.addInitScript(state => localStorage.setItem("moneyquest_local_progress_v1",JSON.stringify(state)),
    {...createDefaultState(),ageBand:"explorer"});
  await page.goto("/en/ai-quest");
  const experiment=page.locator('[data-explorer-ai-experiment="1"]');
  await experiment.locator("[data-ai-helper-choice] button").last().click();
  await expect(experiment.getByRole("status")).toContainText("↻");
  await expect(experiment).toBeVisible();
  await experiment.locator("[data-ai-helper-choice] button").first().click();
  await expect(experiment.getByRole("status")).toContainText("✓");
});
