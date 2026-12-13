import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";
import { LOCALES } from "../../src/i18n/config";
import { LQ_MISSIONS } from "../../src/content/leadership-quest/structures";
import { createDefaultState } from "../../src/lib/local-progress/state";

const messagesByLocale = Object.fromEntries(
  LOCALES.map((locale) => [locale, JSON.parse(readFileSync(`messages/${locale}.json`, "utf8"))]),
);

async function selectBuilder(page: import("@playwright/test").Page) {
  await page.addInitScript((state) => {
    localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(state));
  }, { ...createDefaultState(), ageBand: "builder" });
}

for (const locale of LOCALES) {
  test(`${locale}/builder Leadership comic uses localized live scenes before the practical activity`, async ({ page }) => {
    const messages = messagesByLocale[locale];
    const mission = LQ_MISSIONS[0]!;
    const copy = messages.leadershipQuest.missions[mission.id];
    await page.setViewportSize({ width: 320, height: 760 });
    await selectBuilder(page);
    await page.goto(`/${locale}/leadership-quest/missions/${mission.id}`);

    const comic = page.locator("[data-builder-leadership-comic]");
    await expect(comic).toBeVisible();
    await expect(page.locator("[data-builder-leadership-activity]" )).toHaveCount(0);
    await expect(comic.locator("[data-builder-leadership-scene]")).toContainText(copy.dialogue[0].text);
    await expect(comic.locator("img")).toHaveAttribute("src", "/cinematic/quests/leadership/intro.webp");

    const next = comic.getByRole("button", { name: messages.leadershipQuest.continueButton, exact: true });
    for (let index = 1; index < copy.dialogue.length; index += 1) {
      await next.click();
      await expect(comic).toHaveAttribute("data-scene", String(index + 1));
      await expect(comic.locator("[data-builder-leadership-scene]")).toContainText(copy.dialogue[index].text);
    }
    await next.click();
    await expect(comic).toHaveCount(0);
    await expect(page.locator("[data-builder-leadership-activity]")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  });
}

test("all 12 Builder Leadership missions use the comic gate and retain their practical activity", async ({ page }) => {
  test.setTimeout(120000);
  const messages = messagesByLocale.en;
  await selectBuilder(page);
  for (const mission of LQ_MISSIONS) {
    await page.goto(`/en/leadership-quest/missions/${mission.id}`);
    const comic = page.locator("[data-builder-leadership-comic]");
    const lines = messages.leadershipQuest.missions[mission.id].dialogue;
    await expect(comic).toBeVisible();
    const next = comic.getByRole("button", { name: messages.leadershipQuest.continueButton, exact: true });
    for (let index = 0; index < lines.length; index += 1) await next.click();
    await expect(page.locator("[data-builder-leadership-activity]")).toBeVisible();
  }
});

test("Builder Leadership comic is keyboard accessible and respects Reduced Motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await selectBuilder(page);
  await page.goto("/en/leadership-quest/missions/meet-your-team");
  const comic = page.locator("[data-builder-leadership-comic]");
  const next = comic.getByRole("button", { name: "Continue", exact: true });
  await next.focus();
  await expect(next).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(comic).toHaveAttribute("data-scene", "2");
  await expect(comic.locator("[data-builder-leadership-scene]")).toHaveCSS("animation-name", "none");
  const accessibility = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(accessibility.violations).toEqual([]);
});
