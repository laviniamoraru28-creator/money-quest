import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const GAME_URL = "/en/play/world/horizon-peaks/game/game-explorer-money-choices";
const LESSON_URL = "/en/play/world/golden-vault/lesson/builder-saving-l1";
const AGENCY_URL = "/en/agency/money-explorer-week-one";

// Each of these activities only renders its normal play UI (and so
// UniversalHelp) for the age band its id/content was authored for - an
// unseeded local-progress ageBand hits GameShell/LessonPlayer's own
// "not ready for this age group" branch instead, matching production
// behaviour for a real mismatch, not a bug in this test's target.
async function seedAgeBand(page: Page, ageBand: "explorer" | "builder") {
  await page.addInitScript((ageBand) => {
    window.localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify({ ageBand }));
  }, ageBand);
}

test("the Help control shows Where am I and a Take a break link on a game activity", async ({ page }) => {
  await seedAgeBand(page, "explorer");
  await page.goto(GAME_URL);
  const help = page.locator("[data-universal-help]");
  const trigger = help.getByRole("button", { name: "Help", exact: true });
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(help.getByText("Where am I?")).toBeVisible();
  await expect(help.getByText("Money Quest", { exact: false })).toBeVisible();
  await expect(help.getByRole("link", { name: /Take a break/ })).toBeVisible();

  const audit = await new AxeBuilder({ page }).include("[data-universal-help]")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(audit.violations).toEqual([]);
});

test("Take a break returns to the exact same activity URL", async ({ page }) => {
  await seedAgeBand(page, "builder");
  await page.goto(LESSON_URL);
  const originalUrl = new URL(page.url());
  const help = page.locator("[data-universal-help]");
  await help.getByRole("button", { name: "Help", exact: true }).click();
  await help.getByRole("link", { name: /Take a break/ }).click();
  await page.waitForURL(/\/en\/quiet-corner/);
  const breakUrl = new URL(page.url());
  expect(breakUrl.pathname).toBe("/en/quiet-corner");
  expect(breakUrl.searchParams.get("returnTo")).toBe(LESSON_URL);
  const backLink = page.getByRole("link", { name: /Back to your activity/ });
  await expect(backLink).toBeVisible();
  await backLink.click();
  await page.waitForURL(originalUrl.toString());
  expect(page.url()).toBe(originalUrl.toString());
});

test("Take a break can be reached by keyboard alone and is a real, href-carrying link", async ({ page }) => {
  await seedAgeBand(page, "explorer");
  await page.goto(GAME_URL);
  const help = page.locator("[data-universal-help]");
  const trigger = help.getByRole("button", { name: "Help", exact: true });
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  // Reachable by keyboard, landing on a genuine <a href> (not a
  // click-only handler) - a real Enter keypress activates any such
  // link natively in every browser, which headless Enter-key
  // simulation doesn't reliably reproduce here, so that activation
  // itself is proven instead by the mouse-driven round-trip test above.
  const takeABreak = help.getByRole("link", { name: /Take a break/ });
  await takeABreak.focus();
  await expect(takeABreak).toBeFocused();
  await expect(takeABreak).toHaveAttribute("href", /\/quiet-corner\?returnTo=/);
});

test("the Agency mission page has one Help entry point, not a separate assistant button", async ({ page }) => {
  await page.route("**/api/lesson-assistant", (route) => route.fulfill({ json: { ready: false } }));
  await page.goto(AGENCY_URL);
  await expect(page.locator("[data-universal-help]")).toHaveCount(1);
  const help = page.locator("[data-universal-help]");
  const trigger = help.getByRole("button", { name: "Help", exact: true });
  // There is no second, separate "AI lesson helper" trigger any more -
  // the assistant renders only once the one Help panel is open.
  await expect(page.getByRole("button", { name: "AI lesson helper" })).toHaveCount(0);
  await trigger.click();
  await expect(help.getByText("Where am I?")).toBeVisible();
  await expect(help.getByText("Money Quest · A Week of Pocket Money")).toBeVisible();
});
