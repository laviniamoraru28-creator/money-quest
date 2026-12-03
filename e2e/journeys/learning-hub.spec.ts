import { expect, test } from "@playwright/test";
import { LOCALES } from "../../src/i18n/config";
import { learningHubCopy } from "../../src/content/learning-hub-copy";

for (const locale of LOCALES) {
  test(`${locale}: My Learning Hub has five real destinations and four quest stamps`, async ({page}) => {
    await page.addInitScript(() => {
      localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify({ageBand:"explorer",currencyCode:"GBP"}));
    });
    await page.setViewportSize({width:320,height:812});
    await page.goto(`/${locale}/my-learning-hub`);
    await expect(page.getByRole("heading", {name:learningHubCopy[locale].title,exact:true})).toBeVisible();
    await expect(page.locator("[data-learning-hub]")).toHaveAttribute("data-hub-destinations","5");
    await expect(page.locator("[data-quest-stamp]")).toHaveCount(4);
    await expect(page.getByRole("navigation", {name:learningHubCopy[locale].title}).getByRole("link")).toHaveCount(5);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test("partial Explorer profile shows truthful wallet, resume, portfolio and Reduced Motion avatar", async ({page}) => {
  await page.addInitScript(() => {
    localStorage.setItem("moneyquest_avatar_v1", "2");
    localStorage.setItem("moneyquest_accessibility_prefs_v1", JSON.stringify({
      presentation:"calm",reducedMotion:true,focusMode:false,nightView:false,imageSize:"full",textSize:"normal",highContrast:false,
    }));
    localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify({
      ageBand:"explorer",currencyCode:"GBP",xpTotal:40,walletBalanceMinorUnits:1234,
      walletEarnedTotalMinorUnits:1500,walletSpentTotalMinorUnits:266,
      completedActivityIds:["explorer-money_basics-l1"],earnedBadgeIds:["first-step"],
      lastActivityByBand:{explorer:{quest:"money",activityId:"explorer-money_basics-l1",timestamp:"2026-12-03T12:00:00.000Z"}},
    }));
  });
  await page.goto("/en/my-learning-hub");
  await expect(page.locator("[data-wallet-balance]")).toHaveAttribute("data-wallet-balance","1234");
  await expect(page.locator("[data-portfolio-demonstrated]")).toHaveAttribute("data-portfolio-demonstrated","1");
  await expect(page.getByRole("link",{name:learningHubCopy.en.continueLabel,exact:true})).toHaveAttribute("href",/explorer-money_basics-l1$/);
  await expect(page.locator("[data-hub-avatar] img")).toHaveAttribute("src","/cinematic/avatars/avatar-02/portrait.webp");
  await expect(page.locator("[data-hub-avatar] video")).toHaveCount(0);
  await expect(page.locator('[data-quest-stamp="money"]')).toHaveAttribute("data-stamp-status","in_progress");
});
