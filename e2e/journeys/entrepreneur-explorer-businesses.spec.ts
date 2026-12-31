import {expect, test} from "@playwright/test";
import {learningHubCopy} from "../../src/content/learning-hub-copy";
import {resumeCopy} from "../../src/content/resume-copy";
import {LOCALES} from "../../src/i18n/config";
import {createDefaultState, applyActivityCompletion} from "../../src/lib/local-progress/state";
import {BUSINESS_CATEGORIES} from "../../src/lib/entrepreneur-quest/businesses";
import {EXPLORER_BUSINESS_SCENARIOS} from "../../src/content/explorer-business-scenarios";
import {requiredCertificateActivities} from "../../src/lib/certificates/eligibility";
import {formatCurrency} from "../../src/lib/currency/format";

for (const locale of LOCALES) {
  test(`${locale}: Explorer runs a visual business plan with a reserve`, async ({page}) => {
    await page.addInitScript(state => {
      if (!localStorage.getItem("moneyquest_local_progress_v1")) localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(state));
    }, {...createDefaultState(), ageBand:"explorer", walletBalanceMinorUnits:500});
    await page.setViewportSize({width:320,height:760});
    await page.goto(`/${locale}/entrepreneur-quest/simulator`);
    const scene = page.locator("[data-explorer-simulator]");
    const run = scene.locator("[data-sim-run]");
    await expect(run).toBeDisabled();
    await scene.locator('[data-sim-add="materials"]').press("Enter");
    await run.click();
    await expect(scene.locator("[data-sim-sold]")).toHaveAttribute("data-sim-sold","0");
    await scene.locator('[data-sim-add="advertising"]').click();
    await expect(scene.locator("[data-sim-result]")).toHaveCount(0);
    await expect(scene.locator("[data-sim-reserve]")).toHaveAttribute("data-sim-reserve","3");
    await run.press("Enter");
    await expect(scene.locator("[data-sim-result]")).toBeVisible();
    expect(Number(await scene.locator("[data-sim-sold]").getAttribute("data-sim-sold"))).toBeGreaterThan(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.reload();
    await expect(scene).toBeVisible();
    const saved = await page.evaluate(() => ({
      quest: JSON.parse(localStorage.getItem("moneyquest_entrepreneur_quest_v1")!),
      progress: JSON.parse(localStorage.getItem("moneyquest_local_progress_v1")!),
    }));
    expect(saved.quest.byBand.explorer.latestSimulatorRun.savedAsideMinorUnits).toBe(3000);
    expect(saved.progress.walletBalanceMinorUnits).toBe(500);
    await expect(page.getByRole("spinbutton")).toHaveCount(0);
  });

  test(`${locale}: Explorer listens and resolves a customer complaint`, async ({page}) => {
    await page.addInitScript(state => {
      if (!localStorage.getItem("moneyquest_local_progress_v1")) localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(state));
    }, {...createDefaultState(), ageBand:"explorer", walletBalanceMinorUnits:500});
    await page.setViewportSize({width:320,height:760});
    await page.goto(`/${locale}/entrepreneur-quest/challenges/bad-review-challenge`);
    const scene = page.locator("[data-explorer-review]");
    const readCompleted = () => page.evaluate(() =>
      JSON.parse(localStorage.getItem("moneyquest_entrepreneur_quest_v1") ?? "{}").byBand?.explorer?.completedChallengeIds ?? []);
    await scene.locator('[data-review-action="move-on"]').press("Enter");
    await expect(scene).toHaveAttribute("data-explorer-review","retry");
    expect(await readCompleted()).not.toContain("bad-review-challenge");
    await scene.locator('[data-review-action="listen"]').click();
    await expect(scene).toHaveAttribute("data-explorer-review","inspect");
    await scene.locator('[data-review-action="replace"]').press("Enter");
    await expect(scene).toHaveAttribute("data-explorer-review","resolved");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.reload();
    await expect(scene).toHaveAttribute("data-explorer-review","start");
    expect(await readCompleted()).toContain("bad-review-challenge");
    const wallet = await page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_local_progress_v1")!).walletBalanceMinorUnits);
    expect(wallet).toBe(500);
  });

  test(`${locale}: Explorer compares promotion reach and coins left`, async ({page}) => {
    await page.addInitScript(state => {
      if (!localStorage.getItem("moneyquest_local_progress_v1")) localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(state));
    }, {...createDefaultState(), ageBand:"explorer", walletBalanceMinorUnits:500});
    await page.setViewportSize({width:320,height:760});
    await page.goto(`/${locale}/entrepreneur-quest/challenges/marketing-challenge`);
    const scene = page.locator("[data-explorer-marketing]");
    const share = scene.locator("[data-marketing-share]");
    await expect(share).toBeDisabled();
    for (const [choice, reach, coins] of [["friend","1","5"],["large","5","0"],["small","3","3"]] as const) {
      await scene.locator(`[data-marketing-option="${choice}"]`).press("Enter");
      await share.click();
      await expect(scene.locator("[data-marketing-reach]")).toHaveAttribute("data-marketing-reach",reach);
      await expect(scene.locator("[data-marketing-coins]")).toHaveAttribute("data-marketing-coins",coins);
      await expect(share).toBeDisabled();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.reload();
    await expect(scene).toBeVisible();
    const saved = await page.evaluate(() => ({
      quest: JSON.parse(localStorage.getItem("moneyquest_entrepreneur_quest_v1")!),
      progress: JSON.parse(localStorage.getItem("moneyquest_local_progress_v1")!),
    }));
    expect(saved.quest.byBand.explorer.completedChallengeIds.filter((id:string) => id === "marketing-challenge")).toHaveLength(1);
    expect(saved.progress.walletBalanceMinorUnits).toBe(500);
  });

  test(`${locale}: Explorer asks what a customer needs and retries an unsuitable offer`, async ({page}) => {
    await page.addInitScript(state => {
      if (!localStorage.getItem("moneyquest_local_progress_v1")) localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(state));
    }, {...createDefaultState(), ageBand:"explorer", walletBalanceMinorUnits:500});
    await page.setViewportSize({width:320,height:760});
    await page.goto(`/${locale}/entrepreneur-quest/challenges/customer-challenge`);
    const scene = page.locator("[data-explorer-customer]");
    const readCompleted = () => page.evaluate(() =>
      JSON.parse(localStorage.getItem("moneyquest_entrepreneur_quest_v1") ?? "{}").byBand?.explorer?.completedChallengeIds ?? []);
    await expect(scene.locator("[data-customer-offer]")).toHaveCount(0);
    await scene.locator("[data-customer-ask]").press("Enter");
    await expect(scene).toHaveAttribute("data-explorer-customer","need");
    await scene.locator('[data-customer-offer="cap"]').click();
    await expect(scene).toHaveAttribute("data-explorer-customer","retry");
    expect(await readCompleted()).not.toContain("customer-challenge");
    await scene.locator('[data-customer-offer="umbrella"]').press("Enter");
    await expect(scene).toHaveAttribute("data-explorer-customer","served");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.reload();
    await expect(scene).toHaveAttribute("data-explorer-customer","ask");
    expect(await readCompleted()).toContain("customer-challenge");
    const wallet = await page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_local_progress_v1")!).walletBalanceMinorUnits);
    expect(wallet).toBe(500);
  });

  test(`${locale}: Explorer tests prices and sees sales and profit`, async ({page}) => {
    await page.addInitScript(state => {
      if (!localStorage.getItem("moneyquest_local_progress_v1")) localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(state));
    }, {...createDefaultState(), ageBand:"explorer", walletBalanceMinorUnits:500});
    await page.setViewportSize({width:320,height:760});
    await page.goto(`/${locale}/entrepreneur-quest/challenges/pricing-challenge`);
    const scene = page.locator("[data-explorer-pricing]");
    const open = scene.locator("[data-price-open]");
    const customers = scene.getByRole("listitem").locator(".sr-only");
    const readCompleted = () => page.evaluate(() =>
      JSON.parse(localStorage.getItem("moneyquest_entrepreneur_quest_v1") ?? "{}").byBand?.explorer?.completedChallengeIds ?? []);
    await expect(open).toBeDisabled();
    await expect(customers).toHaveCount(3);
    await expect(customers).toHaveText([/3$/, /4$/, /5$/]);
    await scene.locator('[data-price-option="3"]').press("Enter");
    await open.press("Enter");
    await expect(scene.locator("[data-price-sold]")).toHaveAttribute("data-price-sold","3");
    await expect(scene.locator("[data-price-profit]")).toHaveAttribute("data-price-profit","3");
    expect(await readCompleted()).not.toContain("pricing-challenge");
    await scene.locator('[data-price-option="3"]').press("Enter");
    await open.press("Enter");
    await expect(scene.locator("[data-price-trial]")).toHaveCount(1);
    expect(await readCompleted()).not.toContain("pricing-challenge");
    await scene.locator('[data-price-option="5"]').click();
    await open.click();
    await expect(scene.locator("[data-price-sold]")).toHaveAttribute("data-price-sold","1");
    await expect(scene.locator("[data-price-profit]")).toHaveAttribute("data-price-profit","3");
    if (locale === "en") {
      await expect(customers).toHaveText([
        /Customer budget: 3\. Does not buy/,
        /Customer budget: 4\. Does not buy/,
        /Customer budget: 5\. Buys/,
      ]);
    }
    if (locale === "ro") {
      await expect(customers).toHaveText([
        /Bugetul clientului: 3\. Nu cumpără/,
        /Bugetul clientului: 4\. Nu cumpără/,
        /Bugetul clientului: 5\. Cumpără/,
      ]);
    }
    await expect(scene.locator('[data-price-trial="3"]')).toBeVisible();
    await expect(scene.locator('[data-price-trial="5"]')).toBeVisible();
    await expect.poll(readCompleted).toContain("pricing-challenge");
    await scene.locator('[data-price-option="4"]').click();
    await open.click();
    await expect(scene.locator("[data-price-sold]")).toHaveAttribute("data-price-sold","2");
    await expect(scene.locator("[data-price-profit]")).toHaveAttribute("data-price-profit","4");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.reload();
    await expect(scene).toBeVisible();
    const saved = await page.evaluate(() => ({
      quest: JSON.parse(localStorage.getItem("moneyquest_entrepreneur_quest_v1")!),
      progress: JSON.parse(localStorage.getItem("moneyquest_local_progress_v1")!),
    }));
    expect(saved.quest.byBand.explorer.completedChallengeIds.filter((id:string) => id === "pricing-challenge")).toHaveLength(1);
    expect(saved.progress.walletBalanceMinorUnits).toBe(500);
  });

  test(`${locale}: Explorer spends practice coins in the Entrepreneur budget challenge`, async ({page}) => {
    const challengeId = "five-pound-challenge";
    await page.addInitScript(state => {
      if (!localStorage.getItem("moneyquest_local_progress_v1")) {
        localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(state));
      }
    }, {...createDefaultState(), ageBand:"explorer", walletBalanceMinorUnits:500});
    await page.setViewportSize({width:320,height:760});
    await page.goto(`/${locale}/entrepreneur-quest/challenges/${challengeId}`);

    const scene = page.locator("[data-explorer-budget]");
    const balance = scene.locator("[data-budget-remaining]");
    const special = scene.locator('[data-budget-buy="special"]');
    const simple = scene.locator('[data-budget-buy="simple"]');
    const finish = scene.locator("[data-budget-finish]");
    await expect(balance).toHaveAttribute("data-budget-remaining","5");
    await expect(finish).toBeDisabled();
    await special.press("Enter");
    await expect(balance).toHaveAttribute("data-budget-remaining","2");
    await expect(special).toBeDisabled();
    await expect(scene.locator("[data-budget-items]")).toHaveAttribute("data-budget-items","1");
    await scene.locator("[data-budget-reset]").click();
    await expect(balance).toHaveAttribute("data-budget-remaining","5");
    await simple.click();
    await expect(balance).toHaveAttribute("data-budget-remaining","4");
    await finish.press("Enter");
    await page.reload();
    await expect(scene).toBeVisible();
    const saved = await page.evaluate(() => ({
      quest: JSON.parse(localStorage.getItem("moneyquest_entrepreneur_quest_v1")!),
      progress: JSON.parse(localStorage.getItem("moneyquest_local_progress_v1")!),
    }));
    expect(saved.quest.byBand.explorer.completedChallengeIds).toContain(challengeId);
    expect(saved.progress.walletBalanceMinorUnits).toBe(500);
    await expect(page.getByRole("textbox")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
}

for (const locale of LOCALES) {
  test(`${locale}: Explorer builds and resumes five persistent visual shops`, async ({page}) => {
    await page.addInitScript(state => {
      if (!localStorage.getItem("moneyquest_local_progress_v1")) {
        localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(state));
      }
      localStorage.setItem("moneyquest_accessibility_prefs_v1", JSON.stringify({reducedMotion:true}));
    }, {...createDefaultState(), ageBand:"explorer", walletBalanceMinorUnits:500});
    await page.setViewportSize({width:320,height:760});
    await page.goto(`/${locale}/entrepreneur-quest/businesses`);

    await expect(page.getByRole("textbox")).toHaveCount(0);
    await expect(page.locator("textarea")).toHaveCount(0);
    const readProgress = () => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_local_progress_v1")!));
    const initialProgress = await readProgress();
    const amount = (value: number) => formatCurrency(value, initialProgress.currencyCode, locale);
    let wallet = initialProgress.walletBalanceMinorUnits;

    for (const category of BUSINESS_CATEGORIES) {
      const scenario=EXPLORER_BUSINESS_SCENARIOS[category.id];
      await page.locator(`[data-business-category="${category.id}"]`).click();
      const shop = page.locator(`[data-explorer-business="${category.id}"]`);
      await expect(shop).toBeVisible();
      await shop.locator("[data-business-color]").first().click();
      await shop.locator("[data-business-add-product]").click();
      await expect(shop.locator(`[data-business-practice-target="${category.id}"]`)).toBeVisible();
      await shop.locator("[data-business-design]").first().click();
      await shop.locator("[data-business-counter]").first().click();
      await shop.locator(`[data-business-price="${scenario.defaultPriceMinorUnits}"]`).click();
      for (const symbol of scenario.practiceOrder) {
        await shop.locator(`[data-business-practice-option="${symbol}"]`).press("Enter");
      }
      await shop.locator("[data-business-practice-customer]").click();
      if (category.id === "produce") {
        const result = shop.locator("[data-produce-result]");
        await shop.locator('[data-produce-order="3"]').press("Enter");
        await expect(result).toHaveAttribute("data-produce-result", "3");
        await shop.locator('[data-produce-order="2"]').click();
        await expect(result).toHaveAttribute("data-produce-result", "2");
        await expect(shop.locator("[data-business-sell]")).toBeDisabled();
        expect((await readProgress()).walletBalanceMinorUnits).toBe(wallet);
      }
      if (category.id === "bracelets") {
        const result = shop.locator("[data-bracelet-result]");
        await shop.locator('[data-bracelet-bead="0"]').press("Enter");
        await expect(result).toHaveAttribute("data-bracelet-result", "compare");
        await shop.locator('[data-bracelet-bead="1"]').click();
        await shop.locator('[data-bracelet-replace="circle"]').click();
        await expect(result).toHaveAttribute("data-bracelet-result", "retry");
        await shop.locator('[data-bracelet-replace="diamond"]').press("Enter");
        await expect(result).toHaveAttribute("data-bracelet-result", "matched");
        await expect(shop.locator("[data-business-sell]")).toBeDisabled();
        expect((await readProgress()).walletBalanceMinorUnits).toBe(wallet);
      }
      if (category.id === "flowers") {
        const result = shop.locator("[data-flower-result]");
        const deliver = shop.locator('[data-flower-choice="deliver"]');
        await expect(deliver).toHaveCount(0);
        await shop.locator('[data-flower-choice="wait"]').press("Enter");
        await expect(result).toHaveAttribute("data-flower-result", "waiting");
        await expect(deliver).toHaveCount(0);
        await shop.locator('[data-flower-choice="offer"]').click();
        await expect(result).toHaveAttribute("data-flower-result", "accepted");
        await deliver.click();
        await expect(result).toHaveAttribute("data-flower-result", "delivered");
        await expect(shop.locator("[data-business-sell]")).toBeDisabled();
        expect((await readProgress()).walletBalanceMinorUnits).toBe(wallet);
      }
      if (category.id === "bakery") {
        const remake = shop.locator("[data-bakery-remake]");
        await shop.locator('[data-bakery-topping="cherry"]').press("Enter");
        await expect(remake).toHaveAttribute("data-bakery-remake","retry");
        await shop.locator('[data-bakery-topping="strawberry"]').click();
        await expect(remake).toHaveAttribute("data-bakery-remake","strawberry");
        await expect(shop.locator("[data-business-sell]")).toBeDisabled();
        expect((await readProgress()).walletBalanceMinorUnits).toBe(wallet);
      }
      await shop.locator(`[data-business-hour="${scenario.openingHour}"]`).click();
      await shop.locator(`[data-business-change="${500-scenario.defaultPriceMinorUnits}"]`).click();
      await expect(shop.locator("[data-business-ready]")).toBeVisible();
      const buy = shop.locator("[data-business-buy]");
      const sell = shop.locator("[data-business-sell]");
      await expect(buy).toContainText(amount(scenario.materialCostMinorUnits));
      await expect(sell).toContainText(amount(scenario.defaultPriceMinorUnits));
      await expect(sell).toBeDisabled();
      await buy.press("Enter");
      wallet -= scenario.materialCostMinorUnits;
      if (category.id === "lemonade") {
        await expect(shop.locator("[data-lemonade-queue]")).toHaveAttribute("data-lemonade-queue","2");
      }
      await expect(shop.locator("[data-business-expenses]")).toContainText(amount(scenario.materialCostMinorUnits));
      await expect(shop.locator("[data-business-profit]")).toContainText(amount(-scenario.materialCostMinorUnits));
      expect((await readProgress()).walletBalanceMinorUnits).toBe(wallet);
      await sell.click();
      wallet += scenario.defaultPriceMinorUnits;
      await expect(shop.locator("[data-business-revenue]")).toContainText(amount(scenario.defaultPriceMinorUnits));
      await expect(shop.locator("[data-business-profit]")).toContainText(amount(scenario.defaultPriceMinorUnits - scenario.materialCostMinorUnits));
      await expect(sell).toBeDisabled();
      expect((await readProgress()).walletBalanceMinorUnits).toBe(wallet);
      if (category.id === "lemonade") {
        await expect(shop.locator("[data-lemonade-queue]")).toHaveAttribute("data-lemonade-queue","1");
        await expect(sell).toBeDisabled();
        await shop.locator("[data-lemonade-wait]").press("Enter");
        await expect(shop.locator("[data-lemonade-waiting]")).toBeVisible();
        expect((await readProgress()).walletBalanceMinorUnits).toBe(wallet);
        await expect(buy).toContainText(amount(scenario.materialCostMinorUnits));
        await buy.click();
        wallet -= scenario.materialCostMinorUnits;
        await sell.click();
        wallet += scenario.defaultPriceMinorUnits;
        await expect(shop.locator("[data-lemonade-queue]")).toHaveAttribute("data-lemonade-queue","0");
        await expect(shop.locator("[data-lemonade-wait]")).toHaveCount(0);
        await expect(shop.locator("[data-business-profit]")).toContainText(amount(2*(scenario.defaultPriceMinorUnits - scenario.materialCostMinorUnits)));
        expect((await readProgress()).walletBalanceMinorUnits).toBe(wallet);
      }
    }

    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_explorer_businesses_v1")!));
    expect(Object.keys(saved.byBand.explorer.businesses)).toEqual(expect.arrayContaining(BUSINESS_CATEGORIES.map(category => category.id)));

    await page.reload();
    await expect(page.getByLabel("5 / 5")).toBeVisible();
    for (const category of BUSINESS_CATEGORIES) {
      await page.locator(`[data-business-category="${category.id}"]`).click();
      const shop = page.locator(`[data-explorer-business="${category.id}"]`);
      const scenario = EXPLORER_BUSINESS_SCENARIOS[category.id];
      await expect(shop.locator("[data-business-ready]")).toBeVisible();
      const sales = category.id === "lemonade" ? 2 : 1;
      await expect(shop.locator("[data-business-revenue]")).toContainText(amount(sales * scenario.defaultPriceMinorUnits));
      if (category.id === "lemonade") {
        await expect(shop.locator("[data-lemonade-queue]")).toHaveAttribute("data-lemonade-queue","0");
      }
      if (category.id === "bakery") {
        await expect(shop.locator("[data-bakery-remake]")).toHaveAttribute("data-bakery-remake","strawberry");
      }
      if (category.id === "flowers") {
        await expect(shop.locator("[data-flower-result]")).toHaveAttribute("data-flower-result", "delivered");
      }
      if (category.id === "bracelets") {
        await expect(shop.locator("[data-bracelet-result]")).toHaveAttribute("data-bracelet-result", "matched");
      }
      if (category.id === "produce") {
        await expect(shop.locator("[data-produce-result]")).toHaveAttribute("data-produce-result", "2");
      }
    }
    const reloaded = await readProgress();
    expect(reloaded.walletBalanceMinorUnits).toBe(wallet);
    expect(reloaded.completedActivityIds).toEqual(initialProgress.completedActivityIds);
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

    const tryFreeButton = shop.getByRole("button", {name: tryFreeLabel});
    await expect(tryFreeButton).toBeVisible();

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
  // balance straight back to 0.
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

for (const locale of ["en", "ro"]) {
  test(`${locale}: Bakery reinvests profit once and preserves unrelated wallet coins`, async ({page}) => {
    await page.addInitScript(() => {
      if (!localStorage.getItem("moneyquest_local_progress_v1")) {
        localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify({ageBand:"explorer"}));
      }
    });
    await page.setViewportSize({width:320,height:760});
    await page.goto(`/${locale}/play/world/sky-exchange/lesson/explorer-digital_money-l1`);
    const terminal = page.locator("[data-crystal-shop]");
    for (const item of ["2","1"]) {
      await terminal.locator(`[data-product="${item}"]`).click();
      await terminal.locator('[data-method="card"]').click();
      await terminal.locator("[data-terminal]").click();
    }
    await expect(terminal).toHaveAttribute("data-crystal-shop","receipt");

    const readWallet = () => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_local_progress_v1")!));
    const earned = await readWallet();
    expect(earned.walletBalanceMinorUnits).toBe(500);
    await page.goto(`/${locale}/entrepreneur-quest/businesses`);
    const bakery = page.locator('[data-business-category="bakery"]');
    await bakery.click();
    const shop = page.locator('[data-explorer-business="bakery"]');
    await shop.locator("[data-business-add-product]").click();
    await shop.locator("[data-business-buy]").click();
    await shop.locator("[data-business-sell]").click();

    if (locale === "en" || locale === "ro") {
      expect((await readWallet()).lastActivityByBand.explorer.activityId).toBe("business:bakery");
      const savedShop = () => page.evaluate(() =>
        JSON.parse(localStorage.getItem("moneyquest_explorer_businesses_v1")!).byBand.explorer.businesses.bakery);
      const beforeResume = await savedShop();
      const exactHref = /\/entrepreneur-quest\/businesses\?shop=bakery$/;
      await page.goto(`/${locale}`);
      const resume = page.locator("[data-resume-prompt]").getByRole("link", {name:resumeCopy[locale].continueLabel, exact:true});
      await expect(resume).toHaveAttribute("href",exactHref);
      await resume.click();
      await expect(page).toHaveURL(exactHref);
      await expect(shop).toBeVisible();
      await page.goto(`/${locale}/my-learning-hub`);
      const hubResume = page.locator("[data-learning-hub]").getByRole("link", {name:learningHubCopy[locale].continueLabel, exact:true});
      await expect(hubResume).toHaveAttribute("href",exactHref);
      await hubResume.click();
      await expect(page).toHaveURL(exactHref);
      await expect(shop).toBeVisible();
      expect(await savedShop()).toEqual(beforeResume);
    }

    const grow = shop.locator("[data-business-reinvest]");
    const keep = shop.locator("[data-business-keep-profit]");
    await expect(grow).toBeEnabled();
    await keep.focus();
    await keep.press("Enter");
    await expect(shop.locator("[data-business-feedback]")).toContainText("👛");
    expect((await readWallet()).walletBalanceMinorUnits).toBe(700);

    await grow.click();
    await expect(grow).toBeDisabled();
    await grow.evaluate((button: HTMLButtonElement) => button.click());
    await page.reload();
    await bakery.click();
    await expect(grow).toBeDisabled();
    await expect(keep).toBeDisabled();
    const after = await readWallet();
    expect(after.walletBalanceMinorUnits).toBe(500);
    expect(after.completedActivityIds).toEqual(earned.completedActivityIds);
    expect(after.transactions.filter((entry: {descriptionKey: string}) =>
      entry.descriptionKey === "wallet.tx.businessReinvestment")).toHaveLength(1);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_explorer_businesses_v1")!));
    expect(saved.byBand.explorer.businesses.bakery.totalReinvestedMinorUnits).toBe(200);
    expect(saved.byBand.explorer.businesses.bakery.sales).toHaveLength(1);
  });
}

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
