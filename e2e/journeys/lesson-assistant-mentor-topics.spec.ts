import { expect, test, type Page } from "@playwright/test";

const endpoint = "**/api/lesson-assistant";

async function seedAgeBand(page: Page, ageBand: "explorer" | "builder" | "strategist") {
  await page.addInitScript((ageBand) => {
    window.localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify({ ageBand }));
  }, ageBand);
}

test("the mentor knowledge base offers a Builder-band finance topic with zero further requests", async ({ page }) => {
  await seedAgeBand(page, "builder");
  let requestCount = 0;
  await page.route(endpoint, (route) => {
    requestCount++;
    return route.fulfill({ json: { ready: false } });
  });
  await page.goto("/en/play/world/golden-vault/lesson/builder-saving-l1");
  const help = page.locator("[data-universal-help]");
  await help.getByRole("button", { name: "Help", exact: true }).click();
  const assistant = page.locator("[data-lesson-assistant]");

  await expect(assistant.getByText("Explore other topics")).toBeVisible();
  const requestsBeforeClick = requestCount;
  await assistant.getByRole("button", { name: "Why do prices go up over time?" }).click();
  await expect(assistant.getByText("Inflation means that, on average, things cost more money", { exact: false })).toBeVisible();
  await expect(assistant.getByText("From our topic library")).toBeVisible();
  const sourceLink = assistant.getByRole("link", { name: "Bank of England - What is inflation?" });
  await expect(sourceLink).toBeVisible();
  await expect(sourceLink).toHaveAttribute("href", "https://www.bankofengland.co.uk/explainers/what-is-inflation");
  expect(requestCount).toBe(requestsBeforeClick);

  // The existing local-hint pilot for this exact lesson still works alongside it.
  await assistant.getByRole("button", { name: "Help me understand" }).click();
  await expect(assistant.getByText("Pre-written tip")).toBeVisible();
  expect(requestCount).toBe(requestsBeforeClick);
});

test("a band with no pilot entry for this quest shows no Explore section at all", async ({ page }) => {
  await seedAgeBand(page, "strategist");
  await page.route(endpoint, (route) => route.fulfill({ json: { ready: false } }));
  // Money Quest's pilot topics are explorer+builder only - no strategist entry yet.
  await page.goto("/en/play/world/golden-vault/lesson/strategist-saving-l1");
  const help = page.locator("[data-universal-help]");
  await help.getByRole("button", { name: "Help", exact: true }).click();
  const assistant = page.locator("[data-lesson-assistant]");
  await expect(assistant.getByText("Explore other topics")).toHaveCount(0);
});
