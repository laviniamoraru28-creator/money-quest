import { expect, test } from "@playwright/test";
import { LOCALES } from "../../src/i18n/config";
import { LESSON_STRUCTURES } from "../../src/content/curriculum/structures";
import { createDefaultState } from "../../src/lib/local-progress/state";
import { needsWantsLessonCopy } from "../../src/content/explorer-needs-wants-lesson";
import { givingLessonCopy } from "../../src/content/explorer-giving-lesson";

const auditedTopics = new Set([
  "money_basics",
  "needs_wants",
  "saving",
  "currencies",
  "scams",
  "long_term_thinking",
  "giving",
  "digital_money",
  "investing_basics",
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
      lesson => lesson.ageBand === "explorer" && auditedTopics.has(lesson.topicId),
    );
    expect(lessons).toHaveLength(10);

    for (const lesson of lessons) {
      await page.goto(`/${locale}/play/world/${lesson.worldId}/lesson/${lesson.id}`);
      const scene = lesson.topicId === "digital_money"
        ? page.locator("[data-crystal-shop]")
        : page.locator("[data-explorer-interactive-lesson]");
      if (lesson.moneyRepresentations?.length) {
        await expect(scene).toHaveAttribute(
          "data-money-representations",
          lesson.moneyRepresentations.join(" "),
        );
      } else {
        expect(await scene.getAttribute("data-money-representations")).toBeNull();
      }
      await expect(scene.locator("textarea, input[type=text], input:not([type])")).toHaveCount(0);
      // Picture buttons use their text content. Icon-only controls use aria-label.
      const firstAction = scene.getByRole("button").first();
      await expect(firstAction).toBeVisible();
      await expect(firstAction).toHaveAccessibleName(/\S/);

      switch (lesson.topicId) {
        case "money_basics":
          await expect(scene.locator('[data-match="coin"]')).toBeVisible();
          await expect(scene.locator('[data-match="card"]')).toBeVisible();
          break;
        case "needs_wants": {
          const copy = needsWantsLessonCopy[locale];
          const sort = scene.locator("[data-explorer-picture-sort]");
          for (const name of [copy.food, copy.water, copy.toyCar, copy.candy]) {
            await expect(sort.getByRole("button", { name, exact: true })).toBeVisible();
          }
          await expect(scene.locator("[data-learning-cash], [data-method], [data-digital-deposit]")).toHaveCount(0);
          break;
        }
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
          for (let week = 0; week < 4; week++) await scene.locator("[data-digital-deposit]").click();
          await expect(scene.locator("[data-week-goal]")).toBeVisible();
          await expect(scene).toHaveAttribute("data-money-representations", "digital");
          await scene.locator("[data-week-goal]").click();
          break;
        case "giving": {
          const copy = givingLessonCopy[locale];
          const sort = scene.locator("[data-explorer-picture-sort]");
          await expect(sort.getByRole("button", { name: copy.coinLabel, exact: true })).toHaveCount(5);
          await expect(sort.locator('[data-learning-cash="coin"]')).toHaveCount(5);
          for (let coin = 0; coin < 5; coin++) {
            await sort.locator("button[draggable]").first().click();
            const destination = coin === 0 ? copy.giveBox : copy.keepBox;
            await sort.getByText(destination, { exact: true }).locator("..").click();
          }
          await sort.getByRole("button", { name: copy.next, exact: true }).click();
          await scene.getByRole("button", { name: copy.cause1, exact: true }).click();
          await expect(scene).toHaveAttribute("data-money-representations", "cash");
          await expect(scene).not.toContainText("📱");
          await scene.getByRole("button", { name: copy.sendChoice, exact: true }).click();
          await expect(scene).not.toContainText("📱");
          break;
        }
        case "digital_money":
          await scene.locator('[data-product="2"]').click();
          await expect(scene.locator('[data-method="card"]')).toBeVisible();
          await expect(scene.locator('[data-method="phone"]')).toBeVisible();
          await scene.locator('[data-method="card"]').click();
          await scene.locator("[data-terminal]").click();
          await scene.locator('[data-product="1"]').click();
          await scene.locator('[data-method="phone"]').click();
          await scene.locator("[data-terminal]").click();
          await expect(scene).toHaveAttribute("data-crystal-shop", "receipt");
          await expect(scene).toHaveAttribute("data-money-representations", "digital");
          break;
        case "investing_basics":
          await expect(scene.locator("[data-investment-practice]")).toBeVisible();
          await expect(scene.locator("[data-method], [data-digital-deposit]")).toHaveCount(0);
          break;
        case "junior_isa":
          await expect(scene.locator("[data-guided-saving]")).toContainText("🏦");
          await scene.locator("[data-invite-adult]").click();
          await expect(scene.locator("[data-family-deposit]")).toBeVisible();
          await scene.locator("[data-family-deposit]").click();
          await expect(scene).toHaveAttribute("data-money-representations", "digital");
          break;
      }

      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });
}
