import { expect, test, type Page } from "@playwright/test";

async function seedAgeBand(page: Page, ageBand: "builder" | "strategist") {
  await page.addInitScript((ageBand) => {
    window.localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify({ ageBand }));
  }, ageBand);
}

const pages: { name: string; url: string; ageBand: "builder" | "strategist" | null; quest: string }[] = [
  { name: "entrepreneur-quest/build", url: "/en/entrepreneur-quest/build", ageBand: "builder", quest: "Entrepreneur Quest" },
  { name: "entrepreneur-quest/run/pricing-experiment (strategist-gated)", url: "/en/entrepreneur-quest/run/pricing-experiment", ageBand: "strategist", quest: "Entrepreneur Quest" },
  { name: "entrepreneur-quest/rescue-grow/ethics (strategist-gated)", url: "/en/entrepreneur-quest/rescue-grow/ethics", ageBand: "strategist", quest: "Entrepreneur Quest" },
  { name: "leadership-quest/profile", url: "/en/leadership-quest/profile", ageBand: null, quest: "Leadership Quest" },
  { name: "leadership-quest/lab", url: "/en/leadership-quest/lab", ageBand: null, quest: "Leadership Quest" },
];

for (const { name, url, ageBand, quest } of pages) {
  test(`${name} has exactly one Help control showing "${quest}"`, async ({ page }) => {
    if (ageBand) await seedAgeBand(page, ageBand);
    await page.goto(url);
    const help = page.locator("[data-universal-help]");
    await expect(help).toHaveCount(1);
    await help.getByRole("button", { name: "Help", exact: true }).click();
    await expect(help.getByText("Where am I?")).toBeVisible();
    await expect(help.getByText(quest, { exact: false })).toBeVisible();
    await expect(help.getByRole("link", { name: /Take a break/ })).toBeVisible();
  });
}

test("the leadership mission page also has exactly one Help control", async ({ page }) => {
  await page.goto("/en/leadership-quest/missions/meet-your-team");
  const help = page.locator("[data-universal-help]");
  await expect(help).toHaveCount(1);
  await help.getByRole("button", { name: "Help", exact: true }).click();
  await expect(help.getByText("Leadership Quest", { exact: false })).toBeVisible();
});
