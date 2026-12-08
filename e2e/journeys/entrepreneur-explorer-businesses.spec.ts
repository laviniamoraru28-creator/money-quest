import {expect, test} from "@playwright/test";
import {LOCALES} from "../../src/i18n/config";
import {createDefaultState} from "../../src/lib/local-progress/state";
import {BUSINESS_CATEGORIES} from "../../src/lib/entrepreneur-quest/businesses";

for (const locale of LOCALES) {
  test(`${locale}: Explorer builds and resumes five persistent visual shops`, async ({page}) => {
    await page.addInitScript(state => {
      localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(state));
      localStorage.setItem("moneyquest_accessibility_prefs_v1", JSON.stringify({reducedMotion:true}));
    }, {...createDefaultState(), ageBand:"explorer"});
    await page.setViewportSize({width:320,height:760});
    await page.goto(`/${locale}/entrepreneur-quest/businesses`);

    await expect(page.getByRole("textbox")).toHaveCount(0);
    await expect(page.locator("textarea")).toHaveCount(0);

    for (const category of BUSINESS_CATEGORIES) {
      await page.locator(`[data-business-category="${category.id}"]`).click();
      const shop = page.locator(`[data-explorer-business="${category.id}"]`);
      await expect(shop).toBeVisible();
      await shop.locator("[data-business-color]").first().click();
      await shop.locator("[data-business-add-product]").click();
      await shop.locator("[data-business-design]").first().click();
      await shop.locator("[data-business-counter]").first().click();
      await shop.locator('[data-business-price="300"]').click();
      await shop.locator("[data-business-practice-materials]").press("Enter");
      await shop.locator("[data-business-practice-customer]").click();
      await expect(shop.locator("[data-business-ready]")).toBeVisible();
    }

    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_explorer_businesses_v1")!));
    expect(Object.keys(saved.byBand.explorer.businesses)).toEqual(expect.arrayContaining(BUSINESS_CATEGORIES.map(category => category.id)));

    await page.reload();
    await expect(page.getByLabel("5 / 5")).toBeVisible();
    for (const category of BUSINESS_CATEGORIES) {
      await page.locator(`[data-business-category="${category.id}"]`).click();
      await expect(page.locator(`[data-explorer-business="${category.id}"] [data-business-ready]`)).toBeVisible();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test("Builder cannot open the Explorer shops", async ({page}) => {
  await page.addInitScript(state => localStorage.setItem("moneyquest_local_progress_v1",JSON.stringify(state)),
    {...createDefaultState(),ageBand:"builder"});
  await page.goto("/en/entrepreneur-quest/businesses");
  await expect(page.locator("[data-business-category]")).toHaveCount(0);
  await expect(page.locator("[data-explorer-blocked-back]")).toBeVisible();
});

async function openLemonadeToStuck(page: import("@playwright/test").Page) {
  await page.locator('[data-business-category="lemonade"]').click();
  const shop = page.locator('[data-explorer-business="lemonade"]');
  await shop.locator("[data-business-color]").first().click();
  await shop.locator("[data-business-add-product]").click();
  await shop.locator("[data-business-design]").first().click();
  await shop.locator("[data-business-counter]").first().click();
  await shop.locator('[data-business-price="300"]').click();
  return shop;
}

test("Explorer with no coins and no stock sees a free-practice recovery, never a dead buy button", async ({page}) => {
  await page.addInitScript(state => localStorage.setItem("moneyquest_local_progress_v1",JSON.stringify(state)),
    {...createDefaultState(),ageBand:"explorer",walletBalanceMinorUnits:0});
  await page.goto("/en/entrepreneur-quest/businesses");
  const shop = await openLemonadeToStuck(page);

  await expect(shop.locator("[data-business-stuck]")).toBeVisible();
  await expect(shop.getByRole("button",{name:/Buy materials/i})).toHaveCount(0);
  await expect(shop.locator("[data-business-free-practice-numbers]")).toHaveCount(0);

  await shop.locator("[data-business-try-free]").click();
  const preview = shop.locator("[data-business-free-practice-numbers]");
  await expect(preview).toBeVisible();
  await expect(preview).toContainText("£1.00");
  await expect(preview).toContainText("£3.00");

  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_explorer_businesses_v1")!));
  const progress = await page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_local_progress_v1")!));
  expect(saved.byBand.explorer.businesses.lemonade.products[0].stock).toBe(0);
  expect(progress.walletBalanceMinorUnits).toBe(0);
});

test("Explorer with enough coins sees the real buy/sell buttons, not the recovery UI", async ({page}) => {
  await page.addInitScript(state => localStorage.setItem("moneyquest_local_progress_v1",JSON.stringify(state)),
    {...createDefaultState(),ageBand:"explorer",walletBalanceMinorUnits:1000});
  await page.goto("/en/entrepreneur-quest/businesses");
  const shop = await openLemonadeToStuck(page);

  await expect(shop.locator("[data-business-stuck]")).toHaveCount(0);
  await expect(shop.getByRole("button",{name:/Buy materials/i})).toBeVisible();
});
