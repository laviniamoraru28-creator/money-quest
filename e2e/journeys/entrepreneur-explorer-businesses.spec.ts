import {expect, test} from "@playwright/test";
import {LOCALES} from "../../src/i18n/config";
import {createDefaultState} from "../../src/lib/local-progress/state";
import {BUSINESS_CATEGORIES} from "../../src/lib/entrepreneur-quest/businesses";
import {EXPLORER_BUSINESS_SCENARIOS} from "../../src/content/explorer-business-scenarios";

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
      const scenario=EXPLORER_BUSINESS_SCENARIOS[category.id];
      await page.locator(`[data-business-category="${category.id}"]`).click();
      const shop = page.locator(`[data-explorer-business="${category.id}"]`);
      await expect(shop).toBeVisible();
      await expect(shop.locator(`[data-business-practice-target="${category.id}"]`)).toBeVisible();
      await shop.locator("[data-business-color]").first().click();
      await shop.locator("[data-business-add-product]").click();
      await shop.locator("[data-business-design]").first().click();
      await shop.locator("[data-business-counter]").first().click();
      await shop.locator(`[data-business-price="${scenario.defaultPriceMinorUnits}"]`).click();
      for (const symbol of scenario.practiceOrder) {
        await shop.locator(`[data-business-practice-option="${symbol}"]`).press("Enter");
      }
      await shop.locator("[data-business-practice-customer]").click();
      await shop.locator(`[data-business-hour="${scenario.openingHour}"]`).click();
      await shop.locator(`[data-business-change="${500-scenario.defaultPriceMinorUnits}"]`).click();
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
    const overflow = await page.evaluate(() => ({
      page: {scrollWidth:document.documentElement.scrollWidth,innerWidth},
      elements:[...document.querySelectorAll<HTMLElement>("body *")]
        .filter(element => {
          const box=element.getBoundingClientRect();
          return box.right > innerWidth + 1 || box.left < -1;
        })
        .slice(0,8)
        .map(element => ({tag:element.tagName,className:element.className,text:element.innerText?.slice(0,80)})),
    }));
    expect(overflow,JSON.stringify(overflow)).toEqual({page:{scrollWidth:320,innerWidth:320},elements:[]});
  });
}

test("Builder cannot open the Explorer shops", async ({page}) => {
  await page.addInitScript(state => localStorage.setItem("moneyquest_local_progress_v1",JSON.stringify(state)),
    {...createDefaultState(),ageBand:"builder"});
  await page.goto("/en/entrepreneur-quest/businesses");
  await expect(page.locator("[data-business-category]")).toHaveCount(0);
  await expect(page.locator("main").getByRole("link")).toHaveCount(1);
});

test("Each Explorer shop has a distinct practical task and visible retry", async ({page}) => {
  await page.addInitScript(state => localStorage.setItem("moneyquest_local_progress_v1",JSON.stringify(state)),
    {...createDefaultState(),ageBand:"explorer"});
  await page.goto("/en/entrepreneur-quest/businesses");
  const targets:string[]=[];
  for (const category of BUSINESS_CATEGORIES) {
    const scenario=EXPLORER_BUSINESS_SCENARIOS[category.id];
    await page.locator(`[data-business-category="${category.id}"]`).click();
    const shop=page.locator(`[data-explorer-business="${category.id}"]`);
    await shop.locator("[data-business-add-product]").click();
    targets.push(await shop.locator("[data-business-practice-target]").textContent() ?? "");
    const wrong=scenario.practiceOptions.find(symbol => symbol!==scenario.practiceOrder[0])!;
    await shop.locator(`[data-business-practice-option="${wrong}"]`).click();
    await expect(shop.locator("[data-business-feedback]")).toHaveText("↻");
  }
  expect(new Set(targets).size).toBe(5);
});
