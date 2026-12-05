import { expect, test } from "@playwright/test";

const progress = {
  ageBand: "explorer",
  currencyCode: "GBP",
  xpTotal: 0,
  walletBalanceMinorUnits: 0,
  completedActivityIds: [],
  goals: [],
  earnedBadgeIds: [],
};

test("star and trophy events create non-blocking feedback and target the collection", async ({ page }) => {
  await page.addInitScript((state) => {
    localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(state));
  }, progress);
  await page.goto("/en/play");
  await expect(page.locator("[data-reward-flight-listener]")).toBeAttached();

  await page.evaluate(() => {
    window.dispatchEvent(new CustomEvent("moneyquest-star-award", { detail: { amount: 25 } }));
  });
  const star = page.locator('[data-reward-flight="star"]');
  await expect(star).toBeVisible();
  await expect(star).toContainText("+25");
  await expect(star).toHaveCSS("pointer-events", "none");

  await page.evaluate(() => {
    window.dispatchEvent(new CustomEvent("moneyquest-badge-award", { detail: { badgeId: "eq-problem-solver" } }));
  });
  const trophy = page.locator('[data-reward-flight="badge"]');
  await expect(trophy).toBeVisible();
  await expect(trophy).toHaveAttribute("data-reward-target-found", "true");
  await expect(page.locator("[data-rewards-trigger]")).toBeVisible();
});

test("Reduced Motion keeps reward confirmation static", async ({ page }) => {
  await page.addInitScript((state) => {
    localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(state));
    localStorage.setItem("moneyquest_accessibility_prefs_v1", JSON.stringify({
      presentation: "calm",
      reducedMotion: true,
      focusMode: false,
      nightView: false,
      imageSize: "full",
      textSize: "normal",
      highContrast: false,
    }));
  }, progress);
  await page.goto("/en/play");
  await expect(page.locator("[data-reward-flight-listener]")).toBeAttached();
  await page.evaluate(() => {
    window.dispatchEvent(new CustomEvent("moneyquest-badge-award", { detail: { badgeId: "lq-problem-solver" } }));
  });

  const trophy = page.locator('[data-reward-flight="badge"]');
  await expect(trophy).toBeVisible();
  await expect(trophy).toHaveAttribute("data-reduced-motion", "true");
  await expect(trophy).toHaveCSS("animation-name", "none");
});
