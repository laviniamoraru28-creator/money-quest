import { expect, test } from "@playwright/test";
import { LOCALES } from "../../src/i18n/config";
import { resumeCopy } from "../../src/content/resume-copy";

function progress(quest: "money" | "entrepreneur" | "leadership" | "ai", activityId: string) {
  return {
    ageBand: "explorer",
    currencyCode: "GBP",
    xpTotal: 20,
    walletBalanceMinorUnits: 100,
    completedActivityIds: [],
    goals: [],
    earnedBadgeIds: [],
    lastActivityByBand: {
      explorer: { quest, activityId, timestamp: "2026-12-03T10:00:00.000Z" },
    },
  };
}

for (const locale of LOCALES) {
  test(`${locale}: return prompt is localized, optional and appears once per session`, async ({ page }) => {
    await page.addInitScript((state) => {
      localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(state));
    }, progress("ai", "ai-quest-explorer"));
    await page.goto(`/${locale}`);
    const dialog = page.locator('[role="dialog"][data-resume-prompt]');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("heading", { name: resumeCopy[locale].title, exact: true })).toBeVisible();
    await expect(dialog.getByRole("link", { name: resumeCopy[locale].continueLabel, exact: true })).toHaveAttribute("data-resume-target", "/ai-quest");
    await expect(dialog.getByRole("textbox")).toHaveCount(0);
    await dialog.getByRole("button", { name: resumeCopy[locale].dismissLabel, exact: true }).click();
    await expect(dialog).toBeHidden();

    await page.reload();
    await expect(page.locator("[data-resume-prompt-listener]")).toBeAttached();
    await expect(page.locator('[role="dialog"][data-resume-prompt]')).toHaveCount(0);
  });
}

test("Money Quest resumes the exact saved activity", async ({ page }) => {
  await page.addInitScript((state) => {
    localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(state));
  }, progress("money", "lesson-explorer-money_basics-l1"));
  await page.goto("/en");
  const dialog = page.locator('[role="dialog"][data-resume-prompt]');
  const resume = dialog.getByRole("link", { name: resumeCopy.en.continueLabel, exact: true });
  await expect(resume).toHaveAttribute("data-resume-target", "/play/world/coin-cove/lesson/explorer-money_basics-l1");
  await resume.click();
  await expect(page).toHaveURL(/\/en\/play\/world\/coin-cove\/lesson\/explorer-money_basics-l1$/);
});

test("an active child journey is never blocked by the return prompt", async ({ page }) => {
  await page.addInitScript((state) => {
    localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(state));
  }, progress("ai", "ai-quest-explorer"));
  await page.goto("/en/ai-quest");
  await expect(page.locator("[data-resume-prompt-listener]")).toBeAttached();
  await expect(page.locator('[role="dialog"][data-resume-prompt]')).toHaveCount(0);
});

test("adult resource pages never show the child return prompt", async ({ page }) => {
  await page.addInitScript((state) => {
    localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(state));
  }, progress("ai", "ai-quest-explorer"));
  await page.goto("/en/parents/resources");
  await expect(page.locator("[data-resume-prompt-listener]")).toBeAttached();
  await expect(page.locator('[role="dialog"][data-resume-prompt]')).toHaveCount(0);
});
