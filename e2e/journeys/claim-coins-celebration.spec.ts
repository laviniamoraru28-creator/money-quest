import { expect, test } from "@playwright/test";
import { LOCALES, type Locale } from "../../src/i18n/config";

const claimCopy: Record<Locale, string> = {
  en: "Claim your coins",
  ro: "Revendică monedele",
  es: "Reclama tus monedas",
  fr: "Récupère tes pièces",
  de: "Münzen einsammeln",
  it: "Ritira le monete",
  pt: "Recolhe as moedas",
  nl: "Verzamel je munten",
  pl: "Odbierz monety",
};

for (const locale of LOCALES) {
  test(`${locale}: quest celebration claims the existing reward without awarding twice`, async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify({
        ageBand: "builder",
        currencyCode: "GBP",
        xpTotal: 0,
        walletBalanceMinorUnits: 250,
        completedActivityIds: [],
        goals: [],
        earnedBadgeIds: [],
      }));
    });
    await page.goto(`/${locale}/play`);
    await expect(page.locator("[data-world-celebration-listener]")).toBeAttached();
    await expect(page.locator("[data-coin-effect-listener]")).toBeAttached();

    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent("moneyquest-coin-award", {
        detail: { amount: 50, currency: "GBP" },
      }));
      window.dispatchEvent(new CustomEvent("moneyquest-quest-complete", {
        detail: "entrepreneur",
      }));
    });

    const dialog = page.locator('dialog[open][aria-labelledby="mq-world-celebration-heading"]');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("[data-claim-coins]")).toHaveCount(1);
    await expect(dialog.getByRole("button", { name: claimCopy[locale], exact: true })).toBeVisible();
    await expect(dialog.getByRole("button", { name: /Skip|Sari peste|Omitir|Passer|Überspringen|Salta|Saltar|Overslaan|Pomiń/, exact: true })).toBeVisible();

    await dialog.getByRole("button", { name: claimCopy[locale], exact: true }).click();
    await expect(dialog).toBeHidden();
    await expect(page.locator("[data-coin-award]")).toBeVisible();
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_local_progress_v1")!).walletBalanceMinorUnits)).toBe(250);
  });
}
