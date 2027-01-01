import { expect, test } from "@playwright/test";
import { LOCALES } from "../../src/i18n/config";

const LAB_IDS = [
  "lab-rejected-idea",
  "lab-quiet-teammate",
  "lab-hide-or-tell",
  "lab-doesnt-agree",
  "lab-credit-for-idea",
  "lab-tired-teammate",
  "lab-new-member",
  "lab-mixed-feedback",
] as const;

async function seedExplorer(page: import("@playwright/test").Page) {
  await page.addInitScript(() => {
    localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify({
      ageBand: "explorer",
      currencyCode: "GBP",
      xpTotal: 0,
      walletBalanceMinorUnits: 0,
      completedActivityIds: [],
      goals: [],
      earnedBadgeIds: [],
    }));
  });
}

for (const locale of LOCALES) {
  test(`${locale}: Explorer Leadership Lab uses visual teammate actions`, async ({ page }) => {
    await seedExplorer(page);
    await page.goto(`/${locale}/leadership-quest/lab`);

    const scenarios = page.locator("[data-lab-scenario]");
    await expect(scenarios).toHaveCount(8);
    const tired = page.locator('[data-lab-scenario="lab-tired-teammate"]');
    await tired.locator("button").first().click();

    const visual = tired.locator("[data-explorer-leadership-lab]");
    await expect(visual).toBeVisible();
    await expect(visual.locator("[data-teammate-reaction]")).toBeVisible();
    await expect(visual.locator("[data-explorer-action]")).toHaveCount(3);
    await expect(visual.getByRole("textbox")).toHaveCount(0);
    for (const action of await visual.locator("[data-explorer-action]").all()) {
      await expect(action.locator(".sr-only")).toHaveCount(1);
      await expect(action.locator("[data-lab-action-icon]")).toBeVisible();
    }

    for (const action of await visual.locator("[data-explorer-action]").all()) {
      const box = await action.boundingBox();
      expect(box, `${locale} Explorer action has a box`).not.toBeNull();
      expect(box!.height, `${locale} Explorer action is large`).toBeGreaterThanOrEqual(120);
    }

    await visual.locator('[data-explorer-action="take-something-off-their-plate"]').click();
    await expect(visual.locator("[data-visible-consequence]")).toBeVisible();
    await expect(visual.locator("[data-teammate-reaction]")).toContainText("🙂");
    const readProgress = () => page.evaluate(() => ({
      quest: localStorage.getItem("moneyquest_leadership_quest_v1"),
      rewards: localStorage.getItem("moneyquest_local_progress_v1"),
    }));
    const saved = await readProgress();
    await visual.locator("[data-lab-replay]").press("Enter");
    await expect(visual.locator("[data-explorer-action]").first()).toBeFocused();
    await visual.locator('[data-explorer-action="check-in-again-later"]').click();
    await expect(visual.locator("[data-visible-consequence]")).toBeVisible();
    expect(await readProgress()).toEqual(saved);
  });
}

test("all eight Explorer Lab scenes expose pictorial keyboard actions", async ({ page }) => {
  await seedExplorer(page);
  await page.goto("/en/leadership-quest/lab");

  for (const id of LAB_IDS) {
    const card = page.locator(`[data-lab-scenario="${id}"]`);
    await card.locator("button").first().click();
    const firstAction = card.locator("[data-explorer-action]").first();
    const icons = await card.locator("[data-lab-action-icon]").allTextContents();
    expect(new Set(icons).size).toBe(3);
    await firstAction.focus();
    await page.keyboard.press("Enter");
    await expect(card.locator("[data-visible-consequence]")).toBeVisible();
  }
});

test("Reduced Motion keeps the Explorer teammate reaction static", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await seedExplorer(page);
  await page.goto("/en/leadership-quest/lab");
  const tired = page.locator('[data-lab-scenario="lab-tired-teammate"]');
  await tired.locator("button").first().click();
  await expect(tired.locator("[data-teammate-reaction]")).toHaveCSS("animation-name", "none");
});

test("Builder retains the reflective Lab mechanic without the Explorer scene", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify({
      ageBand: "builder",
      currencyCode: "GBP",
      completedActivityIds: [],
      goals: [],
      earnedBadgeIds: [],
    }));
  });
  await page.goto("/en/leadership-quest/lab");
  const tired = page.locator('[data-lab-scenario="lab-tired-teammate"]');
  await tired.locator("button").first().click();
  await expect(tired.locator("[data-explorer-leadership-lab]")).toHaveCount(0);
  await expect(tired.getByText("A teammate looks tired and says they're fine. What do you do?")).toBeVisible();
});
