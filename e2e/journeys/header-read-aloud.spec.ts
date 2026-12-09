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
//
// Simply hiding the button raised its own concern in review (an independent
// accessibility review of this change): a child on an unsupported browser
// would lose the control with no explanation at all. So the button itself
// is still absent (nothing to click - speech genuinely isn't available), but
// a quiet, always-visible status note replaces it, explaining why and
// reassuring that every page's text remains fully readable on screen - the
// one existing fallback that was always true but never stated.
test("the header Listen button is replaced by a quiet explanation, not just hidden, when speech is unsupported", async ({ page }) => {
  await page.addInitScript(() => { delete (window as unknown as { speechSynthesis?: unknown }).speechSynthesis; });
  await page.goto("/en");
  const toolbar = page.locator('[aria-label="Page read-aloud"]');
  await expect(toolbar.getByRole("button", { name: "Listen" })).toHaveCount(0);
  await expect(toolbar.getByRole("status")).toHaveText(/Listen isn.t available in this browser/);
  await expect(toolbar.getByRole("status")).toHaveText(/can still be read on screen/);
});
