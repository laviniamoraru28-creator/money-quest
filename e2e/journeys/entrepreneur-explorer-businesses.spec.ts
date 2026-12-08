import {expect, test} from "@playwright/test";
import {LOCALES} from "../../src/i18n/config";
import {createDefaultState, applyActivityCompletion} from "../../src/lib/local-progress/state";
import {BUSINESS_CATEGORIES} from "../../src/lib/entrepreneur-quest/businesses";
import {requiredCertificateActivities} from "../../src/lib/certificates/eligibility";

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

for (const [locale, tryFreeLabel] of [["en","Try it for free"],["ro","Exersează gratuit"]] as const) {
  test(`${locale}: the free-practice button has a real accessible name and opens by keyboard, no audio needed`, async ({page}) => {
    await page.addInitScript(state => localStorage.setItem("moneyquest_local_progress_v1",JSON.stringify(state)),
      {...createDefaultState(),ageBand:"explorer",walletBalanceMinorUnits:0});
    await page.goto(`/${locale}/entrepreneur-quest/businesses`);
    const shop = await openLemonadeToStuck(page);

    // Named by its real accessible text, not a data-selector - this is
    // exactly what regressed at 770ee38d (icon AND label both wrapped
    // in one aria-hidden span, leaving the button with no accessible
    // name at all).
    const tryFreeButton = shop.getByRole("button", {name: tryFreeLabel});
    await expect(tryFreeButton).toBeVisible();

    // Keyboard-only activation, with no ReadAloud/audio interaction
    // anywhere in this test - the feature must not depend on sound.
    await tryFreeButton.focus();
    await expect(tryFreeButton).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(shop.locator("[data-business-free-practice-numbers]")).toBeVisible();
  });
}

test("Explorer: same profile, start to finish - a zero-coins preview changes nothing, earning coins through the normal flow unblocks the same saved shop, and one buy plus one sell applies exactly once each", async ({page}) => {
  // Guarded, not unconditional: this test reloads the page below to
  // simulate "returning to the saved shop" after earning coins, and
  // addInitScript reruns on every navigation including that reload -
  // an unconditional set here would silently wipe the earned wallet
  // balance straight back to 0 (see academy-certificates.spec.ts's
  // own identical guard for the same reason).
  await page.addInitScript(state => {
    if (!localStorage.getItem("moneyquest_local_progress_v1")) localStorage.setItem("moneyquest_local_progress_v1",JSON.stringify(state));
  }, {...createDefaultState(),ageBand:"explorer",walletBalanceMinorUnits:0});
  await page.goto("/en/entrepreneur-quest/businesses");
  let shop = await openLemonadeToStuck(page);
  await expect(shop.locator("[data-business-stuck]")).toBeVisible();

  // Preview, close, reopen ("replay") - confirm it is genuinely a
  // read-only preview, not a disguised one-shot action.
  const tryFree = shop.locator("[data-business-try-free]");
  await tryFree.click();
  await expect(shop.locator("[data-business-free-practice-numbers]")).toBeVisible();
  await tryFree.click();
  await expect(shop.locator("[data-business-free-practice-numbers]")).toHaveCount(0);
  await tryFree.click();
  await expect(shop.locator("[data-business-free-practice-numbers]")).toBeVisible();

  let saved = await page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_explorer_businesses_v1")!));
  let progress = await page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_local_progress_v1")!));
  expect(saved.byBand.explorer.businesses.lemonade.products[0].stock).toBe(0);
  expect(saved.byBand.explorer.businesses.lemonade.sales.length).toBe(0);
  expect(progress.walletBalanceMinorUnits).toBe(0);

  // Earn coins through the normal flow - the exact production
  // applyActivityCompletion() path a real Money Quest lesson
  // completion calls, for a real existing certificate activity id,
  // with a realistic small Explorer lesson reward. Same browser
  // profile throughout: this only replaces driving one unrelated
  // lesson's own bespoke multi-step UI with the identical production
  // function that lesson's completion would call, so the result is
  // the SAME real wallet state a real completion produces.
  const activityId = requiredCertificateActivities("explorer")[0]!;
  const EXPLORER_LESSON_REWARD_MINOR_UNITS = 200;
  const earned = applyActivityCompletion(progress, activityId, true, 10, EXPLORER_LESSON_REWARD_MINOR_UNITS, new Date(), "money");
  expect(earned.coinsAwarded).toBe(EXPLORER_LESSON_REWARD_MINOR_UNITS);
  await page.evaluate(state => localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(state)), earned.state);

  // Return to that saved shop.
  await page.reload();
  await page.locator('[data-business-category="lemonade"]').click();
  shop = page.locator('[data-explorer-business="lemonade"]');
  await expect(shop.locator("[data-business-stuck]")).toHaveCount(0);

  // One buy, one sell - exactly once each, no duplicate reward.
  await shop.getByRole("button", {name: /Buy materials/i}).click();
  await shop.getByRole("button", {name: /Make a sale/i}).click();

  saved = await page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_explorer_businesses_v1")!));
  progress = await page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_local_progress_v1")!));
  const business = saved.byBand.explorer.businesses.lemonade;
  expect(business.products[0].stock).toBe(0); // bought 1, sold the same 1 straight back
  expect(business.sales.length).toBe(1); // exactly one sale recorded, not two
  // walletBalance = earned reward (200) - materials (100) + sale price (300) = 400, exactly once each way.
  expect(progress.walletBalanceMinorUnits).toBe(EXPLORER_LESSON_REWARD_MINOR_UNITS - 100 + 300);
});
