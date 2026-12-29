import { expect, test } from "@playwright/test";
import { LOCALES } from "../../src/i18n/config";

const mobileWidths = [320, 360, 390, 430] as const;

for (const locale of LOCALES) {
  test(`${locale}: child HUD stays usable at every supported mobile width`, async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify({
        ageBand: "explorer",
        currencyCode: "GBP",
        walletBalanceMinorUnits: 1234,
      }));
    });

    for (const width of mobileWidths) {
      await page.setViewportSize({ width, height: 812 });
      await page.goto(`/${locale}/play`);

      const hud = page.locator("[data-adventure-hud]");
      await expect(hud).toBeVisible();
      const controls = hud.locator("[data-hud-control]");
      await expect(controls).toHaveCount(10);
      await expect(hud.locator('[data-hud-wallet="1234"]')).toBeVisible();

      for (const control of await controls.all()) {
        const box = await control.boundingBox();
        expect(box, `${locale} ${width}px HUD control has a box`).not.toBeNull();
        expect(box!.x, `${locale} ${width}px HUD control starts in viewport`).toBeGreaterThanOrEqual(0);
        expect(box!.x + box!.width, `${locale} ${width}px HUD control ends in viewport`).toBeLessThanOrEqual(width + 1);
        expect(box!.height, `${locale} ${width}px HUD target is at least 48px`).toBeGreaterThanOrEqual(48);
      }

      const navBox = await hud.boundingBox();
      expect(navBox).not.toBeNull();
      expect(navBox!.height, `${locale} ${width}px HUD has two intentional rows`).toBeLessThanOrEqual(140);
      expect(await hud.evaluate((element) => element.scrollWidth <= element.clientWidth + 1), `${locale} ${width}px HUD has no internal horizontal overflow`).toBe(true);
    }
  });
}

test("child HUD exposes wallet, rewards and Learning Hub without adult links", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify({
      ageBand: "builder",
      currencyCode: "GBP",
      walletBalanceMinorUnits: 250,
    }));
  });
  await page.setViewportSize({ width: 320, height: 812 });
  await page.goto("/en/play");

  const hud = page.locator("[data-adventure-hud]");
  await expect(hud.locator('[data-hud-wallet="250"]')).toBeVisible();
  await expect(hud.locator("[data-rewards-trigger]")).toBeVisible();
  await expect(hud.getByRole("link", { name: "My Learning Hub" })).toHaveAttribute("href", "/en/my-learning-hub");
  await expect(hud.getByRole("link", { name: /parent|teacher|school/i })).toHaveCount(0);
});
