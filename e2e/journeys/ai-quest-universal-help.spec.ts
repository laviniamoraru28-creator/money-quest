import { expect, test, type Page } from "@playwright/test";

async function seedAgeBand(page: Page, ageBand: "explorer" | "builder" | "strategist") {
  await page.addInitScript((ageBand) => {
    window.localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify({ ageBand }));
  }, ageBand);
}

test("the AI Quest hub has exactly one Help control showing \"AI Quest\"", async ({ page }) => {
  await seedAgeBand(page, "builder");
  await page.goto("/en/ai-quest");
  const help = page.locator("[data-universal-help]");
  await expect(help).toHaveCount(1);
  await help.getByRole("button", { name: "Help", exact: true }).click();
  await expect(help.getByText("Where am I?")).toBeVisible();
  await expect(help.getByText("AI Quest", { exact: false })).toBeVisible();
  await expect(help.getByRole("link", { name: /Take a break/ })).toBeVisible();
});

test("the AI Quest hub's Help control hides the unreviewed Builder-band AI-literacy mentor topic by default", async ({ page }) => {
  // Release-coordination finding (PR #192, issue #79): the mentor-KB pilot
  // is still reviewedAt: null, so the live, public-default Help control
  // must not surface its "Explore other topics" card or let it be answered.
  // See e2e/journeys/lesson-assistant-mentor-topics.spec.ts for the full
  // public-default coverage; this test just confirms AI Quest's own Help
  // wiring (added for this same PR) inherits the same safe default.
  await seedAgeBand(page, "builder");
  await page.goto("/en/ai-quest");
  const help = page.locator("[data-universal-help]");
  await help.getByRole("button", { name: "Help", exact: true }).click();
  const assistant = page.locator("[data-lesson-assistant]");
  await expect(assistant).toBeVisible();
  await expect(assistant.getByText("Explore other topics")).toHaveCount(0);
  await expect(assistant.getByRole("button", { name: "What is Artificial Intelligence (AI)?" })).toHaveCount(0);
});
