import assert from "node:assert/strict";
import { getLocalHint, hasAnyLocalHint } from "../src/lib/lesson-assistant/local-hints";

async function main() {
  // A piloted lesson, piloted locale: a real, non-empty hint for each action.
  for (const action of ["understand", "more", "challenge"] as const) {
    const hint = getLocalHint("builder-saving-l1", action, "en");
    assert.ok(hint && hint.trim().length > 0, action);
  }
  assert.equal(hasAnyLocalHint("builder-saving-l1", "en"), true);
  assert.equal(hasAnyLocalHint("builder-saving-l1", "ro"), true);

  // A piloted lesson, but a locale the pilot doesn't cover - no hint,
  // not an untranslated placeholder.
  assert.equal(getLocalHint("builder-saving-l1", "understand", "es"), null);
  assert.equal(hasAnyLocalHint("builder-saving-l1", "es"), false);

  // A lesson outside the pilot set entirely - no hint, in any locale.
  assert.equal(getLocalHint("strategist-money_basics-l1", "understand", "en"), null);
  assert.equal(hasAnyLocalHint("strategist-money_basics-l1", "en"), false);
  assert.equal(hasAnyLocalHint("not-a-real-lesson-id", "en"), false);

  console.log("PASS: getLocalHint/hasAnyLocalHint return real pilot hints for piloted lesson+locale pairs, and null/false for anything outside the pilot - never an empty placeholder.");
}

void main().catch((error) => { console.error(error); process.exitCode = 1; });
