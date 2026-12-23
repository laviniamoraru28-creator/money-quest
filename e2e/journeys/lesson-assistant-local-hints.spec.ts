import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const endpoint = "**/api/lesson-assistant";
const LESSON_URL = "/en/play/world/golden-vault/lesson/builder-saving-l1";

async function seedAgeBand(page: Page, ageBand: "builder" | "strategist") {
  await page.addInitScript((ageBand) => {
    window.localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify({ ageBand }));
  }, ageBand);
}

test("a reviewed local hint stands in for the live API, with zero network calls to produce it", async ({ page }) => {
  await seedAgeBand(page, "builder");
  let requestCount = 0;
  await page.route(endpoint, (route) => {
    requestCount++;
    // Matches today's real production config: the live API is never ready.
    return route.fulfill({ json: { ready: false } });
  });
  await page.goto(LESSON_URL);
  const help = page.locator("[data-universal-help]");
  await help.getByRole("button", { name: "Help", exact: true }).click();
  const assistant = page.locator("[data-lesson-assistant]");

  // Truthful copy for this mode - never the live-API privacy sentence,
  // which would be false here since nothing is sent to anyone.
  await expect(assistant.getByText("These are short, ready-made tips written in advance. Nothing you do here is sent anywhere.")).toBeVisible();

  const requestsBeforeClick = requestCount;
  await assistant.getByRole("button", { name: "Help me understand" }).click();
  await expect(assistant.getByText("Every coin you save today is a coin you chose not to spend today.", { exact: false })).toBeVisible();
  await expect(assistant.getByText("Pre-written tip")).toBeVisible();
  expect(requestCount).toBe(requestsBeforeClick);

  // Two more presets, still zero further requests.
  await assistant.getByRole("button", { name: "I want to learn more" }).click();
  await assistant.getByRole("button", { name: "Give me a challenge" }).click();
  expect(requestCount).toBe(requestsBeforeClick);

  const audit = await new AxeBuilder({ page }).include("[data-universal-help]")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(audit.violations).toEqual([]);
});

test("a lesson outside the pilot still shows the plain disabled message, unchanged", async ({ page }) => {
  await seedAgeBand(page, "strategist");
  await page.route(endpoint, (route) => route.fulfill({ json: { ready: false } }));
  await page.goto("/en/play/world/golden-vault/lesson/strategist-saving-l1");
  const help = page.locator("[data-universal-help]");
  await help.getByRole("button", { name: "Help", exact: true }).click();
  const assistant = page.locator("[data-lesson-assistant]");
  await expect(assistant.getByRole("status")).toHaveText("The AI helper is off. You can keep going with the lesson.");
  await expect(assistant.getByRole("button")).toHaveCount(0);
});
