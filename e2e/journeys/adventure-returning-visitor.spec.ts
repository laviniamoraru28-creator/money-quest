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

test("a first-time visitor still goes through the full avatar, enter, map and intro ceremony, with no video ever forced to autoplay", async ({ page }) => {
  await page.goto("/en/adventure?band=explorer");
  await expect(page.getByRole("button", { name: "Avatar 1" })).toBeVisible();

  await page.getByRole("button", { name: "Avatar 1" }).click();
  // Owner escalation (chat, 2026-12-10): "never block access... including on
  // the first visit. Skipping videos only for returning visitors is
  // insufficient" - the entry/intro scene must never autoplay for anyone,
  // first visit included, so it can never seize attention on its own; the
  // Enter/World map/Start button beside it is reachable immediately either way.
  await page.getByRole("button", { name: "Enter the world", exact: true }).click();
  await expect(page.locator('main[aria-label="Enter the world"]')).toBeVisible();
  const enterVideo = page.locator('main[aria-label="Enter the world"] video');
  if (await enterVideo.count()) await expect(enterVideo).not.toHaveAttribute("autoplay");

  await page.getByRole("button", { name: "World map", exact: true }).click();
  await expect(page.locator('main[aria-label="World map"]')).toBeVisible();
  await expect(page.getByRole("button", { name: "Money Quest" })).toBeVisible();

  await page.getByRole("button", { name: "Money Quest" }).click();
  await expect(page.locator('main[aria-label="Money Quest"]')).toBeVisible();
  const introVideo = page.locator('main[aria-label="Money Quest"] video');
  if (await introVideo.count()) await expect(introVideo).not.toHaveAttribute("autoplay");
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

// Release-coordination acceptance (issue #79, comment 7594755525): a new
// (first-time) visitor must still reach their first meaningful action -
// here, the quest's own landing page - even when every cinematic video
// and poster fails to load. CinematicScene already falls back to a plain
// <picture><img poster></picture> on a video error, and none of Adventure's
// own buttons/links ever wait on video state - this proves it end to end,
// on mobile, in normal (non-reduced-motion) cinematic mode, EN and RO.
const ceremonyCopyByLocale = {
  en: { enter: "Enter the world", map: "World map", start: "Start adventure" },
  ro: { enter: "Intră în lume", map: "Harta lumii", start: "Începe aventura" },
} as const;

test.describe("a new visitor reaches their first meaningful action with cinematic media failing (mobile)", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  for (const locale of ["en", "ro"] as const) {
    const copy = ceremonyCopyByLocale[locale];
    test(`EN/RO: ${locale}`, async ({ page }) => {
      await page.route("**/cinematic/**/*.{mp4,webp}", (route) => route.abort());
      await page.goto(`/${locale}/adventure?band=explorer`);

      await page.getByRole("button", { name: "Avatar 1", exact: true }).click();
      await page.getByRole("button", { name: copy.enter, exact: true }).click();
      await page.getByRole("button", { name: copy.map, exact: true }).click();

      const map = page.getByRole("main", { name: copy.map });
      await map.getByRole("button", { name: "Money Quest", exact: true }).click();
      await page.getByRole("link", { name: copy.start, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`/${locale}/play$`));
    });
  }
});
