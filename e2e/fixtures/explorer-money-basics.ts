import { expect, type Page } from "@playwright/test";
import { moneyBasicsLessonCopy } from "../../src/content/explorer-money-basics-lesson";

export async function completeExplorerMoneyBasics(page: Page, locale: "en" | "ro" = "en") {
  const next = locale === "ro" ? "Continuă" : "Continue";
  for (const form of ["banknote", "coin", "card"]) {
    await page.locator(`[data-match="${form}"]`).click();
  }
  const count = page.locator("[data-explorer-coin-count]");
  const add = count.getByRole("button", { name: locale === "ro" ? "Adaugă" : "Add", exact: true });
  for (let i = 0; i < 3; i++) await add.click();
  await count.getByRole("button", { name: locale === "ro" ? "Verifică" : "Check", exact: true }).click();
  await count.getByRole("button", { name: next, exact: true }).click();
  const shop = page.locator("[data-explorer-mini-shop]");
  await shop.getByRole("button", { name: moneyBasicsLessonCopy[locale].card, exact: true }).click();
  await shop.getByRole("button", { name: next, exact: true }).click();
  for (const round of [0, 1]) {
    const tray = page.locator(`[data-change-tray="${round}"]`);
    await tray.locator("[data-submit-change]").click();
    await expect(tray.getByRole("status")).toContainText("+");
    for (let coin = 0; coin <= round; coin++) await tray.locator(`[data-coin="${coin}"]`).click();
    await tray.locator("[data-submit-change]").click();
  }
  await page.locator("[data-link-account]").click();
}
