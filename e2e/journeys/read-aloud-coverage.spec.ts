import { expect, test, type Page } from "@playwright/test";
import { GAME_STRUCTURES } from "../../src/game-engine/structures";
import { LESSON_STRUCTURES } from "../../src/content/curriculum/structures";
import { publicOriginalBooks } from "../../src/content/library-publication";

// Listen-coverage audit (issue #79): a game round's Listen control was
// gated to Explorer only, and ReadAloudButton rendered nothing at all -
// no explanation - when speech synthesis is unsupported, unlike the
// header's own already-fixed PageReadAloud. Both are fixed in GameShell.tsx
// and ReadAloudButton.tsx respectively; these specs lock both in.
//
// LessonAssistant and OriginalBookReader build their own custom Listen
// buttons instead of reusing ReadAloudButton, and had the same silent
// "renders nothing when unsupported" gap independently; covered below.

const game = GAME_STRUCTURES.find((g) => g.key === "needs-or-wants")!;
const builderHref = `/en/play/world/${game.worldId}/game/game-builder-${game.key}`;
const builderLesson = LESSON_STRUCTURES.find((item) => item.ageBand === "builder" && item.topicId === "money_basics")!;
const book = publicOriginalBooks[0]!;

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

test("LessonAssistant's own Listen control is replaced by a quiet explanation, not just hidden, when speech is unsupported", async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify({ ageBand: "builder" }));
    delete (window as unknown as { speechSynthesis?: unknown }).speechSynthesis;
  });
  await page.route("**/api/lesson-assistant", (route) => {
    if (route.request().method() === "GET") return route.fulfill({ json: { ready: true } });
    return route.fulfill({ json: { answer: { text: "mock answer", challenge: null }, followUp: "mock" } });
  });
  await page.goto(`/en/play/world/${builderLesson.worldId}/lesson/${builderLesson.id}`);
  const help = page.locator("[data-universal-help]");
  await help.getByRole("button", { name: "Help", exact: true }).click();
  const assistant = page.locator("[data-lesson-assistant]");
  await expect(assistant.getByRole("button", { name: "Listen", exact: true })).toHaveCount(0);
  await expect(assistant.getByRole("status").filter({ hasText: /Listen isn.t available in this browser/ })).toBeVisible();
});

test("OriginalBookReader reads the chapter question, choices and feedback aloud, and explains when it can't", async ({ page }) => {
  await page.addInitScript(() => {
    delete (window as unknown as { speechSynthesis?: unknown }).speechSynthesis;
  });
  await page.goto(`/en/library/${book.slug}`);
  await page.getByRole("button", { name: "Open book", exact: true }).click();
  // Scoped to the book content itself - the page also has its own
  // unrelated header-level Listen control, out of scope here.
  const content = page.getByRole("main");
  await expect(content.getByRole("button", { name: "Listen", exact: true })).toHaveCount(0);
  await expect(content.getByRole("status").filter({ hasText: /Listen isn.t available in this browser/ })).toBeVisible();

  const speechLog: string[] = [];
  await page.addInitScript(() => {
    const log: string[] = [];
    Object.defineProperty(window, "assistantTestSpeech", { value: log });
    Object.defineProperty(window, "SpeechSynthesisUtterance", { configurable: true, value: class { constructor(public text: string) {} } });
    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      value: { cancel() {}, getVoices: () => [], speak(utterance: { text: string; onstart?: () => void }) { log.push(utterance.text); utterance.onstart?.(); } },
    });
  });
  await page.reload();
  await page.getByRole("button", { name: "Open book", exact: true }).click();
  const group = content.locator("fieldset").first();
  const questionText = (await group.locator("legend").textContent())!.trim();
  await group.getByRole("button").first().click();
  await content.getByRole("button", { name: "Listen", exact: true }).click();
  const spoken = await page.evaluate(() => (window as unknown as { assistantTestSpeech: string[] }).assistantTestSpeech.at(-1));
  speechLog.push(spoken ?? "");
  expect(speechLog[0]).toContain(questionText);
});
