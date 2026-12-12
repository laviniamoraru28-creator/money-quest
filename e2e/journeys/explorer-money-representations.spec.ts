import { expect, test } from "@playwright/test";
import { LOCALES } from "../../src/i18n/config";
import { LESSON_STRUCTURES } from "../../src/content/curriculum/structures";
import { createDefaultState } from "../../src/lib/local-progress/state";

const representedTopics = new Set([
  "money_basics",
  "saving",
  "currencies",
  "scams",
  "long_term_thinking",
  "giving",
  "digital_money",
  "junior_isa",
]);

for (const locale of LOCALES) {
  test(`${locale}: Money Explorer metadata matches the practical cash and digital controls`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-chrome");
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 320, height: 760 });
    await page.addInitScript(progress => {
      Object.defineProperty(window, "speechSynthesis", { value: undefined });
      localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify(progress));
    }, { ...createDefaultState(), ageBand: "explorer" });

    const lessons = LESSON_STRUCTURES.filter(
      lesson => lesson.ageBand === "explorer" && representedTopics.has(lesson.topicId),
    );
    expect(lessons).toHaveLength(8);

    for (const lesson of lessons) {
      await page.goto(`/${locale}/play/world/${lesson.worldId}/lesson/${lesson.id}`);
      const scene = lesson.topicId === "digital_money"
        ? page.locator("[data-crystal-shop]")
        : page.locator("[data-explorer-interactive-lesson]");
      await expect(scene).toHaveAttribute(
        "data-money-representations",
        lesson.moneyRepresentations!.join(" "),
      );
      await expect(scene.locator("textarea, input[type=text], input:not([type])")).toHaveCount(0);
      await expect(scene.locator("button[aria-label]").first()).toBeVisible();

      switch (lesson.topicId) {
        case "money_basics":
          await expect(scene.locator('[data-match="coin"]')).toBeVisible();
          await expect(scene.locator('[data-match="card"]')).toBeVisible();
          break;
        case "saving":
          await expect(scene.locator("[data-explorer-saving-jar] button[draggable]").first()).toBeVisible();
          break;
        case "currencies":
          await expect(scene.locator("[data-travel-cash]").first()).toBeVisible();
          break;
        case "scams":
          await expect(scene.locator('[data-safety-object="cash"]')).toBeVisible();
          await expect(scene.locator('[data-safety-object="card"]')).toBeVisible();
          break;
        case "long_term_thinking":
          await expect(scene.locator("[data-digital-deposit]")).toBeVisible();
          await expect(scene).toContainText("📱");
          await expect(scene).toContainText("🏦");
          break;
        case "giving":
          await expect(scene.locator('[data-learning-cash="coin"]')).toHaveCount(5);
          await expect(scene).not.toContainText("📱");
          break;
        case "digital_money":
          await scene.locator('[data-product="2"]').click();
          await expect(scene.locator('[data-method="card"]')).toBeVisible();
          await expect(scene.locator('[data-method="phone"]')).toBeVisible();
          break;
        case "junior_isa":
          await expect(scene.locator("[data-guided-saving]")).toContainText("🏦");
          await scene.locator("[data-invite-adult]").click();
          await expect(scene.locator("[data-family-deposit]")).toBeVisible();
          break;
      }

      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });
}
