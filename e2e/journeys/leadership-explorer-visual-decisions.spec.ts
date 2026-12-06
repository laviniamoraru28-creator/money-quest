import {expect, test} from "@playwright/test";
import {readFileSync} from "node:fs";
import {LOCALES} from "../../src/i18n/config";
import {createDefaultState} from "../../src/lib/local-progress/state";

for (const locale of LOCALES) {
  test(`${locale}: Leadership Explorer makes a visual collaborative decision`, async ({page}) => {
    const messages = JSON.parse(readFileSync(`messages/${locale}.json`, "utf8"));
    const choices = messages.leadershipQuest.missions["everyone-has-an-idea"].events["everyone-has-an-idea-choice"].choices as {key:string;label:string}[];
    const combine = choices.find(choice => choice.key === "combine-both-ideas")!;
    const decideTogether = choices.find(choice => choice.key === "let-them-decide-together")!;

    await page.addInitScript(state => {
      localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(state));
      localStorage.setItem("moneyquest_accessibility_prefs_v1", JSON.stringify({reducedMotion:true}));
    }, {...createDefaultState(), ageBand:"explorer"});
    await page.setViewportSize({width:320,height:760});
    await page.goto(`/${locale}/leadership-quest/missions/everyone-has-an-idea`);

    const activity = page.locator('[data-explorer-leadership-decision="everyone-has-an-idea-choice"]');
    await expect(activity).toBeVisible();
    await expect(activity.getByRole("textbox")).toHaveCount(0);
    await expect(activity.locator("textarea")).toHaveCount(0);
    await expect(activity.getByRole("button",{name:combine.label,exact:true})).toBeVisible();
    await expect(activity.getByRole("button",{name:decideTogether.label,exact:true})).toBeVisible();
    await expect(activity.locator("[data-explorer-leadership-action]")).toHaveCount(2);

    const action = activity.getByRole("button",{name:combine.label,exact:true});
    await action.focus();
    await expect(action).toBeFocused();
    await action.press("Enter");
    await expect(action).toHaveAttribute("aria-pressed","true");
    await expect(activity.locator("[data-explorer-leadership-reaction]")).toBeVisible();
    await expect(page.getByRole("button",{name:messages.leadershipQuest.continueButton,exact:true})).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
