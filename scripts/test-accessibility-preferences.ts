import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DEFAULT_PREFS, validateAccessibilityPrefs } from "../src/lib/accessibility/use-accessibility-preferences";

/**
 * Regression coverage for the shared accessibility-preference contract
 * (Inclusive Learning & Neurodiversity Standard, INC-09: "reuse
 * existing accessibility state... safe defaults"). Until this file,
 * use-accessibility-preferences.ts had zero tests - this locks in the
 * exact validation behaviour every consumer (AccessibilityMenu,
 * GlobalSettings, CinematicScene, reward-effect components) already
 * depends on, so a future change can't silently widen what a
 * corrupted or hand-edited localStorage blob is allowed to produce.
 */

// Missing/empty input is exactly DEFAULT_PREFS, never a partial object.
{
  assert.deepEqual(validateAccessibilityPrefs(undefined), DEFAULT_PREFS);
  assert.deepEqual(validateAccessibilityPrefs(null), DEFAULT_PREFS);
  assert.deepEqual(validateAccessibilityPrefs({}), DEFAULT_PREFS);
}

// A fully valid, fully non-default blob round-trips untouched.
{
  const full = {
    presentation: "calm", reducedMotion: true, focusMode: true, nightView: true,
    imageSize: "minimal", textSize: "extra", highContrast: true,
  };
  assert.deepEqual(validateAccessibilityPrefs(full), full);
}

// Every enum field falls back to its documented safe default on an
// unrecognised value - this is what protects against an older app
// version's shape, a hand-edited value, or storage corruption.
{
  const result = validateAccessibilityPrefs({ presentation: "chaotic", imageSize: "huge", textSize: "tiny" });
  assert.equal(result.presentation, "balanced", "unknown presentation falls back to balanced, not left as-is");
  assert.equal(result.imageSize, "full", "unknown imageSize falls back to full (the least-restrictive, most-visible default)");
  assert.equal(result.textSize, "normal", "unknown textSize falls back to normal");
}

// Boolean fields coerce truthy/falsy values rather than only accepting
// real booleans - a persisted "true"/1/0 from some other code path
// must not crash or silently become `undefined`.
{
  const truthy = validateAccessibilityPrefs({ reducedMotion: "yes", focusMode: 1, nightView: {}, highContrast: "false" });
  assert.equal(truthy.reducedMotion, true);
  assert.equal(truthy.focusMode, true);
  assert.equal(truthy.nightView, true);
  assert.equal(truthy.highContrast, true, "Boolean('false') is true - a non-empty string is always truthy, matching the existing Boolean() coercion exactly");

  const falsy = validateAccessibilityPrefs({ reducedMotion: 0, focusMode: "", nightView: null, highContrast: undefined });
  assert.equal(falsy.reducedMotion, false);
  assert.equal(falsy.focusMode, false);
  assert.equal(falsy.nightView, false);
  assert.equal(falsy.highContrast, false);
}

// Extra/unknown keys on the parsed object are dropped, not carried
// through - the validated result is always exactly the 7 known
// fields, never a superset.
{
  const result = validateAccessibilityPrefs({ reducedMotion: true, somethingNew: "value", presentation: "calm" });
  assert.deepEqual(Object.keys(result).sort(), Object.keys(DEFAULT_PREFS).sort());
}

// Inclusive Learning & Neurodiversity Standard (INC-01/04/07): requesting
// help, repeating instructions, taking a break or changing any
// accessibility preference must never reset progress, duplicate rewards
// or affect certificate eligibility. The storage-key separation already
// makes this true at runtime (accessibility prefs live in their own
// localStorage key, never touched by progress/wallet/certificate code),
// but that separation is only as safe as nobody ever adding a shared
// import between the two sides - this locks the current, correct
// boundary in place so a future accidental import fails CI immediately
// rather than silently coupling the two systems.
{
  const source = readFileSync(new URL("../src/lib/accessibility/use-accessibility-preferences.ts", import.meta.url), "utf8");
  const importLines = source.split("\n").filter((line) => /^\s*import\b/.test(line)).join("\n");
  const forbidden = ["local-progress", "entrepreneur-quest", "leadership-quest", "certificate", "wallet"];
  for (const name of forbidden) {
    assert.ok(!importLines.includes(name), `use-accessibility-preferences.ts must never import from "${name}" - accessibility prefs and progress/reward/certificate state must stay fully independent (prose mentioning it, e.g. in a doc comment explaining the storage-key separation, is fine; an actual import is not)`);
  }
}

console.log("accessibility-preferences: all assertions passed.");
