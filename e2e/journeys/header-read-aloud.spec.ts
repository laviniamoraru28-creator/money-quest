import { expect, test } from "@playwright/test";

test("the header Listen button is shown when speech is supported", async ({ page }) => {
  await page.goto("/en");
  await expect(page.locator('[aria-label="Page read-aloud"]').getByRole("button", { name: "Listen" })).toBeVisible();
});

// Per docs/audits/age-differentiation-audit-2026-11-28.md P1.4: the header
// button used to render disabled-and-greyed when speech is unsupported,
// unlike every in-lesson ReadAloudButton, which renders nothing at all in
// that case (see that component's own doc comment). A disabled button with
// no visible explanation (the title attribute is hover-only, useless on a
// touchscreen) looked broken rather than simply absent.
test("the header Listen button renders nothing at all, not disabled, when speech is unsupported", async ({ page }) => {
  await page.addInitScript(() => { delete (window as unknown as { speechSynthesis?: unknown }).speechSynthesis; });
  await page.goto("/en");
  await expect(page.locator('[aria-label="Page read-aloud"]').getByRole("button", { name: "Listen" })).toHaveCount(0);
});
