import { expect, type Page } from "@playwright/test";
import type { Locale } from "../../src/i18n/config";

export async function completeExplorerMoneyBasics(page: Page, _locale: Locale = "en") {
  for (const form of ["banknote", "coin", "card"]) {
    await page.locator(`[data-match="${form}"]`).click();
  }
  const count = page.locator("[data-explorer-coin-count]");
  const add = count.locator("[data-count-add]");
  for (let i = 0; i < 3; i++) await add.click();
  await count.locator("[data-count-check]").click();
  await count.locator("[data-count-next]").click();
  const shop = page.locator("[data-explorer-mini-shop]");
  await shop.locator('[data-pay-with="card"]').click();
  await shop.locator("[data-shop-next]").click();
  for (const round of [0, 1]) {
    const tray = page.locator(`[data-change-tray="${round}"]`);
    await tray.locator("[data-submit-change]").click();
    await expect(tray.getByRole("status")).toContainText("+");
    for (let coin = 0; coin <= round; coin++) await tray.locator(`[data-coin="${coin}"]`).click();
    await tray.locator("[data-submit-change]").click();
  }
  await page.locator("[data-link-account]").click();
}
