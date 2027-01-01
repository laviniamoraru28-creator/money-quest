import { expect, test } from "@playwright/test";
import { LOCALES } from "../../src/i18n/config";

async function seedBand(page: import("@playwright/test").Page, band: "explorer" | "builder", wallet = 777) {
  await page.addInitScript(({ band, wallet }) => {
    localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify({
      ageBand: band,
      currencyCode: "GBP",
      xpTotal: 0,
      walletBalanceMinorUnits: wallet,
      completedActivityIds: [],
      goals: [],
      earnedBadgeIds: [],
    }));
  }, { band, wallet });
}

for (const locale of LOCALES) {
  test(`${locale}: Explorer team projects render at 320px without compulsory literacy`, async ({ page }) => {
    await seedBand(page, "explorer");
    await page.setViewportSize({ width: 320, height: 812 });
    await page.goto(`/${locale}/leadership-quest/projects`);

    await expect(page.locator("[data-project-picker]")).toHaveCount(3);
    await expect(page.locator("[data-project-role]")).toHaveCount(4);
    await expect(page.getByRole("textbox")).toHaveCount(0);
    await expect(page.locator("body")).not.toHaveCSS("overflow-x", "scroll");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);

    for (const role of await page.locator("[data-project-role]").all()) {
      const box = await role.boundingBox();
      expect(box, `${locale} role target has a box`).not.toBeNull();
      expect(box!.height, `${locale} role target is large`).toBeGreaterThanOrEqual(120);
    }
  });
}

test("project role, resources, assistance and switching persist without wallet mutation", async ({ page }) => {
  await seedBand(page, "explorer");
  await page.goto("/en/leadership-quest/projects");

  await page.locator('[data-project-role="organizer"]').click();
  await page.locator('[data-start-project="explorer-community-garden"]').click();
  const garden = page.locator('[data-active-project="explorer-community-garden"]');
  await expect(garden).toBeVisible();
  await expect(garden.locator("[data-team-role]")).toHaveCount(4);

  await garden.locator('[data-project-resource="materials"] button').click();
  await garden.locator('[data-project-resource="time"] button').click();
  await expect(garden.locator('[data-project-resource="materials"] [data-resource-amount]')).toHaveText("3");
  await garden.locator('[data-project-resource="materials"] button').first().click();
  await expect(garden.locator('[data-project-resource="materials"] [data-resource-amount]')).toHaveText("2");

  await garden.locator("[data-notice-difficulty]").click();
  await garden.locator("[data-give-assistance]").click();
  await garden.locator("[data-record-assistance]").click();
  await expect(garden.locator("[data-assistance-complete]")).toBeVisible();

  await page.locator('[data-project-picker="explorer-community-fair"]').click();
  await page.locator('[data-start-project="explorer-community-fair"]').click();
  await expect(page.locator('[data-active-project="explorer-community-fair"]')).toBeVisible();

  await page.locator('[data-project-picker="explorer-community-garden"]').click();
  await expect(page.locator('[data-active-project="explorer-community-garden"] [data-assistance-complete]')).toBeVisible();

  await page.reload();
  const restored = page.locator('[data-active-project="explorer-community-garden"]');
  await expect(restored.locator("[data-assistance-complete]")).toBeVisible();
  await expect(restored.locator('[data-project-resource="materials"] [data-resource-amount]')).toHaveText("2");
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("moneyquest_local_progress_v1")!).walletBalanceMinorUnits)).toBe(777);
});

test("project actions work by keyboard and Reduced Motion removes progress animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await seedBand(page, "explorer");
  await page.goto("/en/leadership-quest/projects");
  const role = page.locator('[data-project-role="communicator"]');
  await role.focus();
  await page.keyboard.press("Enter");
  await expect(role).toHaveAttribute("aria-pressed", "true");
  await page.locator('[data-start-project="explorer-community-garden"]').click();
  const progress = page.locator('[data-active-project="explorer-community-garden"] [role="progressbar"]');
  await expect(progress).toHaveCount(0);
  const bar = page.locator('[data-active-project="explorer-community-garden"] .motion-reduce\\:transition-none');
  await expect(bar).toHaveCSS("transition-property", "none");
});

test("Builder cannot open Explorer-only projects", async ({ page }) => {
  await seedBand(page, "builder");
  await page.goto("/en/leadership-quest/projects");
  await expect(page.locator("[data-project-picker]")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Leadership Quest" })).toBeVisible();
});

test("a project the first mission creates shows as already started on the Projects page, not a duplicate (id-consistency regression)", async ({ page }) => {
  await seedBand(page, "explorer");
  // The mission page auto-creates its project under the real,
  // prefixed id ("explorer-community-garden") the moment an Explorer
  // opens the first mission - no manual role pick needed there.
  await page.goto("/en/leadership-quest/missions/meet-your-team");
  await expect(page.locator("#main-content")).toBeVisible();

  await page.goto("/en/leadership-quest/projects");
  const garden = page.locator('[data-project-picker="explorer-community-garden"]');
  await expect(garden).toBeVisible();
  // Already-started marker, not the fresh "choose a role" prompt -
  // proves this page reads the mission's own project, not a second,
  // disconnected one under a mismatched id.
  await expect(garden.locator("text=✓")).toBeVisible();
  await expect(page.locator("[data-project-role]")).toHaveCount(0);
  await garden.click();
  await expect(page.locator('[data-active-project="explorer-community-garden"]')).toBeVisible();
});
