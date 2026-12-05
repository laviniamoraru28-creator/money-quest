import { expect, test } from "@playwright/test";

const progress = {
  ageBand: "explorer",
  currencyCode: "GBP",
  xpTotal: 0,
  walletBalanceMinorUnits: 500,
  completedActivityIds: [],
  goals: [{
    id: "goal-wallet-motion",
    name: "Bike",
    targetMinorUnits: 1000,
    currentMinorUnits: 0,
    achievedAt: null,
  }],
  earnedBadgeIds: [],
};

test("successful saving movements animate from the persistent wallet in both directions", async ({ page }) => {
  await page.addInitScript((state) => {
    localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(state));
  }, progress);
  await page.goto("/en/play/goals");
  await expect(page.locator("[data-coin-effect-listener]")).toBeAttached();
  await expect(page.locator("[data-hud-wallet]")).toBeVisible();

  await page.getByRole("spinbutton", { name: "Amount to add", exact: true }).fill("1");
  await page.getByRole("button", { name: "Add coins", exact: true }).click();

  const spend = page.locator('[data-coin-movement="spend"]');
  await expect(spend).toBeVisible();
  await expect(spend).toHaveAttribute("data-wallet-target-found", "true");
  await expect(spend.locator('[data-coin-flight="spend"]')).toBeVisible();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_local_progress_v1")!).walletBalanceMinorUnits)).toBe(400);

  await page.getByRole("spinbutton", { name: "Amount to spend", exact: true }).fill("0.5");
  await page.getByRole("button", { name: "Spend some", exact: true }).click();

  const earn = page.locator('[data-coin-movement="earn"]');
  await expect(earn).toBeVisible();
  await expect(earn).toHaveAttribute("data-wallet-target-found", "true");
  await expect(earn.locator('[data-coin-flight="earn"]')).toBeVisible();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_local_progress_v1")!).walletBalanceMinorUnits)).toBe(450);
});

test("Reduced Motion keeps the wallet change visible without a flying coin", async ({ page }) => {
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
  await expect(page.locator("[data-coin-effect-listener]")).toBeAttached();
  await page.evaluate(() => {
    window.dispatchEvent(new CustomEvent("moneyquest-wallet-move", {
      detail: { kind: "spend", amount: 75, currency: "GBP" },
    }));
  });

  const movement = page.locator('[data-coin-movement="spend"]');
  await expect(movement).toBeVisible();
  await expect(movement.locator("[data-wallet-move-label]")).toContainText("Spent");
  await expect(movement.locator("[data-wallet-move-label]")).toContainText("£0.75");
  await expect(movement.locator("[data-coin-flight]")).toHaveCount(0);
  await expect(movement).toHaveAttribute("data-reduced-motion", "true");
});
