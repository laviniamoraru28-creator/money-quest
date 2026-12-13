import {expect, test} from "@playwright/test";
import {readFileSync} from "node:fs";
import {LOCALES} from "../../src/i18n/config";
import {LQ_MISSIONS} from "../../src/content/leadership-quest/structures";
import {createDefaultState} from "../../src/lib/local-progress/state";

for (const locale of LOCALES) test(`${locale}: assign jobs visually, correct a mismatch and resume without audio`, async ({page}, info) => {
  test.skip(info.project.name !== "desktop-chrome");
  const messages = JSON.parse(readFileSync(`messages/${locale}.json`, "utf8"));
  const copy = messages.leadershipQuest;
  await page.setViewportSize({width:320, height:760});
  await page.addInitScript(state => {
    Object.defineProperty(window,"speechSynthesis",{value: undefined});
    localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(state));
    localStorage.setItem("moneyquest_accessibility_prefs_v1", JSON.stringify({reducedMotion:true}));
  }, {...createDefaultState(), ageBand:"explorer"});
  for (const mission of LQ_MISSIONS.filter(m => m.matchPairs)) {
    await page.goto(`/${locale}/leadership-quest/missions/${mission.id}`);
    const activity = page.locator("[data-team-match]");
    const advance = page.getByRole("main").getByRole("button",{name:copy.continueButton,exact:true});
    await expect(activity.locator("[data-task]")).toHaveCount(4);
    await expect(activity.locator("[data-teammate]")).toHaveCount(4);
    await expect(activity.locator("input,textarea")).toHaveCount(0);
    const tasks = activity.getByRole("group",{name:messages.game.matchThese,exact:true});
    const team = activity.getByRole("group",{name:messages.game.withThese,exact:true});
    const pairs = mission.matchPairs!;
    for (const [index,pair] of pairs.entries()) {
      const task = tasks.getByRole("button",{name:copy.missions[mission.id].tasks[pair.id],exact:true});
      const person = team.getByRole("button",{name:copy.characters[pair.characterId].name,exact:true});
      await expect(advance).toHaveCount(0);
      await expect(task).toHaveText(/\p{Extended_Pictographic}/u);
      await expect(person).toHaveText(/\p{Extended_Pictographic}/u);
      await task.press("Enter");
      if (!index) {
        const wrong = team.locator(`[data-teammate="${pairs[1]!.characterId}"]`);
        await wrong.click();
        await expect(wrong).toContainText("↻");
        await expect(task).toHaveAttribute("aria-pressed","true");
        await expect(activity.getByRole("status")).toContainText(messages.game.notAMatch);
        await expect(advance).toHaveCount(0);
      }
      await person.click();
      await expect(person).toContainText("✓");
      await expect(task).toBeDisabled();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    }
    await expect(advance).toBeVisible();
    await page.reload();
    await expect(activity.locator("[data-teammate]:disabled")).toHaveCount(4);
    await expect(advance).toBeVisible();
    await advance.click();
    if (mission.eventIds.length > 1) await expect(page.locator("[data-explorer-leadership-action]").first()).toBeVisible();
    else await expect(page.getByRole("button",{name:copy.finishMissionButton,exact:true})).toBeVisible();
  }
});
