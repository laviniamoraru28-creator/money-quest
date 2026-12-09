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

test("the AI Quest hub's Help control offers the Builder-band AI-literacy mentor topic", async ({ page }) => {
  await seedAgeBand(page, "builder");
  await page.goto("/en/ai-quest");
  const help = page.locator("[data-universal-help]");
  await help.getByRole("button", { name: "Help", exact: true }).click();
  const assistant = page.locator("[data-lesson-assistant]");
  await expect(assistant.getByText("Explore other topics")).toBeVisible();
  await assistant.getByRole("button", { name: "What is Artificial Intelligence (AI)?" }).click();
  await expect(assistant.getByText("Artificial Intelligence, or AI, is technology", { exact: false })).toBeVisible();
  const sourceLink = assistant.getByRole("link", { name: "UNESCO - AI competency framework for students" });
  await expect(sourceLink).toBeVisible();
  await expect(sourceLink).toHaveAttribute("href", "https://www.unesco.org/en/articles/ai-competency-framework-students");
});
