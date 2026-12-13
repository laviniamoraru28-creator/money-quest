import { expect, test } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { LESSON_STRUCTURES } from "../../src/content/curriculum/structures";
import { LOCALES } from "../../src/i18n/config";

const TOPICS = [
  "money_basics",
  "needs_wants",
  "saving",
  "currencies",
  "scams",
  "giving",
  "digital_money",
  "investing_basics",
  "junior_isa",
  "long_term_thinking",
] as const;

const messagesByLocale = Object.fromEntries(
  LOCALES.map((locale) => [locale, JSON.parse(readFileSync(`messages/${locale}.json`, "utf8"))]),
);

function progress() {
  return {
    ageBand: "builder",
    currencyCode: "GBP",
    xpTotal: 0,
    walletBalanceMinorUnits: 0,
    completedActivityIds: [],
    goals: [],
    earnedBadgeIds: [],
  };
}

test("all 40 owner-supplied Builder scenes exist at their runtime paths", () => {
  const missing: string[] = [];
  for (const topic of TOPICS) {
    for (let scene = 1; scene <= 4; scene += 1) {
      const asset = path.join("public", "images", "builder", "money", `${topic}-0${scene}.webp`);
      if (!existsSync(asset)) missing.push(asset);
    }
  }
  expect(missing).toEqual([]);
});

for (const locale of LOCALES) {
  test(`${locale}/builder: cinematic comic uses localized live text and keeps the decision`, async ({ page }) => {
    const lesson = LESSON_STRUCTURES.find(
      (item) => item.ageBand === "builder" && item.topicId === "money_basics",
    )!;
    const messages = messagesByLocale[locale];
    const localized = messages.curriculum[lesson.id];

    await page.addInitScript((state) => {
      localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(state));
    }, progress());
    await page.goto(`/${locale}/play/world/${lesson.worldId}/lesson/${lesson.id}`);

    const comic = page.locator('[data-builder-comic-lesson="money_basics"]');
    await expect(comic).toBeVisible();
    await expect(page.locator('[data-lesson-illustration="money_basics"]')).toHaveCount(0);
    await expect(comic.locator("[data-builder-comic-scene]")).toHaveCount(1);
    await expect(comic.locator("figcaption")).toContainText(localized.shortIntroduction);
    await expect(comic.locator("img")).toHaveAttribute(
      "src",
      "/images/builder/money/money_basics-01.webp",
    );

    const continueButton = comic.getByRole("button", {
      name: messages.entrepreneurQuest.continueButton,
      exact: true,
    });
    for (let scene = 2; scene <= 4; scene += 1) {
      await continueButton.click();
      await expect(comic.locator("img")).toHaveAttribute(
        "src",
        `/images/builder/money/money_basics-0${scene}.webp`,
      );
    }

    await expect(comic.locator("figcaption")).toContainText(localized.story);
    await expect(page.getByText(localized.quiz.question, { exact: true })).toBeVisible();
    await expect(page.getByRole("radio", { name: localized.quiz.correctAnswer, exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  });
}

test("Builder Reduced Motion presents all four scenes as a static comic", async ({ page }) => {
  const lesson = LESSON_STRUCTURES.find(
    (item) => item.ageBand === "builder" && item.topicId === "saving",
  )!;
  await page.addInitScript((state) => {
    localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(state.progress));
    localStorage.setItem(
      "moneyquest_accessibility_prefs_v1",
      JSON.stringify({
        presentation: "calm",
        reducedMotion: true,
        focusMode: false,
        nightView: false,
        imageSize: "full",
        textSize: "normal",
        highContrast: false,
      }),
    );
  }, { progress: progress() });
  await page.goto(`/en/play/world/${lesson.worldId}/lesson/${lesson.id}`);

  const comic = page.locator('[data-builder-comic-lesson="saving"]');
  await expect(comic.locator("[data-builder-comic-scene]")).toHaveCount(4);
  await expect(comic.getByRole("button", { name: "Continue", exact: true })).toHaveCount(0);
  for (let scene = 1; scene <= 4; scene += 1) {
    await expect(comic.locator("img").nth(scene - 1)).toHaveAttribute(
      "src",
      `/images/builder/money/saving-0${scene}.webp`,
    );
  }
});
