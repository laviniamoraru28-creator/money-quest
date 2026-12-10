import { expect, test, type Page } from "@playwright/test";
import { GAME_STRUCTURES } from "../../src/game-engine/structures";

// Listen-coverage audit (issue #79): a game round's Listen control was
// gated to Explorer only, and ReadAloudButton rendered nothing at all -
// no explanation - when speech synthesis is unsupported, unlike the
// header's own already-fixed PageReadAloud. Both are fixed in GameShell.tsx
// and ReadAloudButton.tsx respectively; these specs lock both in.

const game = GAME_STRUCTURES.find((g) => g.key === "needs-or-wants")!;
const builderHref = `/en/play/world/${game.worldId}/game/game-builder-${game.key}`;

async function seedBuilderBand(page: Page) {
  await page.addInitScript(() => {
    window.localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify({ ageBand: "builder" }));
  });
}

async function supportSpeech(page: Page) {
  await page.addInitScript(() => {
    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      value: { cancel() {}, getVoices() { return []; }, speak(utterance: { onstart?: () => void }) { utterance.onstart?.(); } },
    });
  });
}

test("a Builder-band game round offers Listen, not just Explorer", async ({ page }) => {
  await seedBuilderBand(page);
  await supportSpeech(page);
  await page.goto(builderHref);
  // Scoped to the game content itself - the page also has its own
  // unrelated header-level Listen control, out of scope here. The
  // mission-instructions hint has always had its own Listen button;
  // the fix adds a second one for the round prompt itself, so a
  // Builder-band round now offers two, not one.
  const content = page.getByRole("main");
  const listenButtons = content.getByRole("button", { name: "Listen", exact: true });
  await expect(listenButtons.first()).toBeVisible();
  await expect(listenButtons).toHaveCount(2);
});

test("ReadAloudButton is replaced by a quiet explanation, not just hidden, when speech is unsupported", async ({ page }) => {
  await seedBuilderBand(page);
  await page.addInitScript(() => { delete (window as unknown as { speechSynthesis?: unknown }).speechSynthesis; });
  await page.goto(builderHref);
  const content = page.getByRole("main");
  await expect(content.getByRole("button", { name: "Listen", exact: true })).toHaveCount(0);
  const unsupportedNotices = content.getByRole("status").filter({ hasText: /Listen isn.t available in this browser/ });
  // Both the hint's and the round prompt's ReadAloudButton now show the
  // explanation instead of rendering nothing.
  await expect(unsupportedNotices).toHaveCount(2);
  await expect(unsupportedNotices.first()).toContainText("text can still be read on screen");
});
