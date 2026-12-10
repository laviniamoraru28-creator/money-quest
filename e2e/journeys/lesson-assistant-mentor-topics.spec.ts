import { expect, test, type Page } from "@playwright/test";

const endpoint = "**/api/lesson-assistant";

async function seedAgeBand(page: Page, ageBand: "explorer" | "builder" | "strategist") {
  await page.addInitScript((ageBand) => {
    window.localStorage.setItem("moneyquest_local_progress_v1", JSON.stringify({ ageBand }));
  }, ageBand);
}

// Release-coordination finding (PR #192, issue #79): LessonAssistant must
// gate mentor-KB content with reviewedOnly: true, since every pilot entry
// is currently reviewedAt: null. These specs prove the public default: the
// Help control still works, but no unreviewed topic card or answer is ever
// reachable through it, in either pilot locale. The pilot mechanics
// themselves (that the library's retrieval/answer functions work at all
// with reviewedOnly left off) stay covered by the internal unit test,
// scripts/test-mentor-knowledge-base.ts - not by a public-facing e2e flow.
const copyByLocale = {
  en: { help: "Help", exploreHeading: "Explore other topics", topicTitle: "Why do prices go up over time?", understand: "Help me understand", localHintLabel: "Pre-written tip" },
  ro: { help: "Ajutor", exploreHeading: "Explorează alte subiecte", topicTitle: "De ce cresc prețurile în timp?", understand: "Ajută-mă să înțeleg", localHintLabel: "Sfat pregătit dinainte" },
} as const;

for (const locale of ["en", "ro"] as const) {
  const copy = copyByLocale[locale];
  test(`unreviewed mentor topics stay hidden by default (${locale})`, async ({ page }) => {
    await seedAgeBand(page, "builder");
    let requestCount = 0;
    await page.route(endpoint, (route) => {
      requestCount++;
      return route.fulfill({ json: { ready: false } });
    });
    await page.goto(`/${locale}/play/world/golden-vault/lesson/builder-saving-l1`);
    const help = page.locator("[data-universal-help]");
    await help.getByRole("button", { name: copy.help, exact: true }).click();
    const assistant = page.locator("[data-lesson-assistant]");
    await expect(assistant).toBeVisible();

    // The one pilot entry for this exact quest+band (finance-why-prices-rise)
    // is unreviewed, so the whole "Explore other topics" section - and the
    // specific topic button inside it - must not render at all.
    await expect(assistant.getByText(copy.exploreHeading)).toHaveCount(0);
    await expect(assistant.getByRole("button", { name: copy.topicTitle })).toHaveCount(0);

    // The existing local-hint pilot for this exact lesson is unaffected -
    // Help stays genuinely useful with live AI off and nothing reviewed.
    // One readiness-check request is expected on open; the local hint and
    // the (absent) mentor topics must add zero further requests.
    const requestsBeforeClick = requestCount;
    await assistant.getByRole("button", { name: copy.understand }).click();
    await expect(assistant.getByText(copy.localHintLabel)).toBeVisible();
    expect(requestCount).toBe(requestsBeforeClick);
  });
}

test("a band with no pilot entry for this quest shows no Explore section at all", async ({ page }) => {
  await seedAgeBand(page, "strategist");
  await page.route(endpoint, (route) => route.fulfill({ json: { ready: false } }));
  // Money Quest's pilot topics are explorer+builder only - no strategist entry yet.
  await page.goto("/en/play/world/golden-vault/lesson/strategist-saving-l1");
  const help = page.locator("[data-universal-help]");
  await help.getByRole("button", { name: "Help", exact: true }).click();
  const assistant = page.locator("[data-lesson-assistant]");
  await expect(assistant.getByText("Explore other topics")).toHaveCount(0);
});
