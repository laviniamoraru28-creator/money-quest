import { expect, test, type Page } from "@playwright/test";

// Owner-approved simplification (issue #79, comment 7582323696): remove
// mandatory level/quest entry video playback and blocking decorative
// transitions, while preserving the explicit optional replay (the no-band
// "watch the adventure intro again" link). These specs cover the new
// returning-visitor fast path in src/components/Adventure.tsx.

async function seed(page: Page, { avatar, entered, seenIntros }: { avatar?: number; entered?: boolean; seenIntros?: string[] }) {
  await page.addInitScript(({ avatar, entered, seenIntros }) => {
    if (avatar) window.localStorage.setItem("moneyquest_avatar_v1", String(avatar));
    if (entered) window.localStorage.setItem("moneyquest_adventure_entered_v1", "1");
    if (seenIntros) window.localStorage.setItem("moneyquest_adventure_seen_intros_v1", JSON.stringify(seenIntros));
  }, { avatar, entered, seenIntros });
}

test("a first-time visitor still goes through the full avatar, enter, map and intro ceremony", async ({ page }) => {
  await page.goto("/en/adventure?band=explorer");
  await expect(page.getByRole("button", { name: "Avatar 1" })).toBeVisible();

  await page.getByRole("button", { name: "Avatar 1" }).click();
  await page.getByRole("button", { name: "Enter the world", exact: true }).click();
  await expect(page.locator('main[aria-label="Enter the world"]')).toBeVisible();

  await page.getByRole("button", { name: "World map", exact: true }).click();
  await expect(page.locator('main[aria-label="World map"]')).toBeVisible();
  await expect(page.getByRole("button", { name: "Money Quest" })).toBeVisible();

  await page.getByRole("button", { name: "Money Quest" }).click();
  await expect(page.locator('main[aria-label="Money Quest"]')).toBeVisible();
  await expect(page.getByRole("link", { name: "Start adventure" })).toHaveAttribute("href", "/en/play");
});

test("a returning visitor (saved avatar) skips the avatar and enter screens entirely", async ({ page }) => {
  await seed(page, { avatar: 3, entered: true });
  await page.goto("/en/adventure?band=explorer");

  await expect(page.locator('main[aria-label="World map"]')).toBeVisible();
  await expect(page.getByRole("button", { name: "Avatar 3" })).toHaveCount(0);
  await expect(page.locator('main[aria-label="Enter the world"]')).toHaveCount(0);
});

test("a quest whose intro was already seen goes straight to it, no intro screen", async ({ page }) => {
  await seed(page, { avatar: 1, entered: true, seenIntros: ["money"] });
  await page.goto("/en/adventure?band=explorer");

  const map = page.getByRole("main", { name: "World map" });
  const moneyLink = map.getByRole("link", { name: "Money Quest" });
  await expect(moneyLink).toHaveAttribute("href", "/en/play");
  // A quest not yet seen is still a button that shows its own intro first.
  await expect(map.getByRole("button", { name: "Leadership Quest" })).toBeVisible();

  await moneyLink.click();
  await expect(page).toHaveURL(/\/play$/);
});

test("the explicit no-band replay link always shows the full ceremony, even for a returning visitor", async ({ page }) => {
  await seed(page, { avatar: 2, entered: true, seenIntros: ["money", "entrepreneur", "leadership", "ai"] });
  await page.goto("/en/adventure");

  await expect(page.getByRole("button", { name: "Avatar 2" })).toBeVisible();
  await expect(page.locator('main[aria-label="World map"]')).toHaveCount(0);
});
