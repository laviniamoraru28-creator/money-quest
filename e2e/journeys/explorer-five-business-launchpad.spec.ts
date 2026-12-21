import { expect, test } from "@playwright/test";
import { LOCALES } from "../../src/i18n/config";
import { createDefaultState as createLocalProgress } from "../../src/lib/local-progress/state";
import { explorerBusinessPath } from "../../src/content/explorer-business-path";

const widths = [320, 390, 768] as const;
const storageKey = "moneyquest_explorer_businesses_v1";

for (const [localeIndex, locale] of LOCALES.entries()) test(`${locale}: Explorer opens five independent visual businesses`, async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chrome");
  test.setTimeout(45_000);
  await page.setViewportSize({ width: widths[localeIndex % widths.length]!, height: 760 });
  await page.addInitScript((progress) => {
    Object.defineProperty(window, "speechSynthesis", { value: undefined });
    localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(progress));
  }, { ...createLocalProgress(), ageBand: "explorer" });
  await page.goto(`/${locale}/entrepreneur-quest`);

  const path = page.locator("[data-explorer-business-path]");
  await expect(path).toBeVisible();
  await expect(path.locator('input,textarea,[contenteditable="true"]')).toHaveCount(0);
  await expect(path.locator("[data-explorer-business-card]")).toHaveCount(5);

  const first = path.locator('[data-explorer-business-card="lemonade"]');
  await first.focus();
  await first.press("Enter");
  await expect(first).toHaveAttribute("aria-pressed", "true");
  await expect(path.locator('[data-explorer-business-preview="lemonade"]')).toBeVisible();

  for (const shop of explorerBusinessPath[locale].shops.slice(1)) {
    await path.locator(`[data-explorer-business-card="${shop.id}"]`).click();
  }
  await expect(path).toHaveAttribute("data-created-count", "5");
  const pathBox = await path.boundingBox();
  expect(pathBox).not.toBeNull();
  expect(pathBox!.x).toBeGreaterThanOrEqual(0);
  expect(pathBox!.x + pathBox!.width).toBeLessThanOrEqual(widths[localeIndex % widths.length]!);

  const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), storageKey);
  expect(Object.keys(saved.byBand.explorer.businesses).sort()).toEqual(["bakery", "bracelets", "flowers", "lemonade", "produce"]);
  for (const shop of explorerBusinessPath[locale].shops) expect(saved.byBand.explorer.businesses[shop.id].name).toBe(shop.name);

  await page.reload();
  await expect(page.locator("[data-explorer-business-path]")).toHaveAttribute("data-created-count", "5");
});

for (const band of ["builder", "strategist"] as const) test(`${band} does not render the Explorer business launchpad`, async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chrome");
  await page.addInitScript((progress) => localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(progress)), { ...createLocalProgress(), ageBand: band });
  await page.goto("/en/entrepreneur-quest");
  await expect(page.locator("[data-explorer-business-path]")).toHaveCount(0);
});

test("Explorer businesses remain isolated from Builder storage", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chrome");
  await page.addInitScript((progress) => localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(progress)), { ...createLocalProgress(), ageBand: "explorer" });
  await page.goto("/en/entrepreneur-quest");
  await page.locator('[data-explorer-business-card="lemonade"]').click();
  await page.evaluate(() => {
    const progress = JSON.parse(localStorage.getItem("moneyquest_local_progress_v1")!);
    progress.ageBand = "builder";
    localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(progress));
    window.dispatchEvent(new CustomEvent("moneyquest-progress", { detail: progress }));
  });
  await expect(page.locator("[data-explorer-business-path]")).toHaveCount(0);
  const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), storageKey);
  expect(saved.byBand.explorer.businesses.lemonade).toBeTruthy();
  expect(saved.byBand.builder).toBeUndefined();
});
