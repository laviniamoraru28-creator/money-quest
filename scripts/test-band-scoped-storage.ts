/**
 * Run with: npx tsx scripts/test-band-scoped-storage.ts
 *
 * band-scoped-storage.ts is the shared migration/isolation logic
 * behind Entrepreneur Quest's and Leadership Quest's own storage
 * hooks (see use-entrepreneur-quest.ts / use-leadership-quest.ts),
 * fixing issue #86's core bug: a flat state object shared across all
 * three age bands, so finishing a quest under one band silently
 * finished it under the other two as well. This is the same kind of
 * fixture test local-progress's own migration already has
 * (test-local-progress-migration.ts) - representative RAW shapes a
 * real family's storage has actually been in, proven to migrate
 * safely - but exercising the shared pure functions directly instead
 * of a particular quest's hook, since band-scoped-storage.ts itself
 * never touches localStorage (pure logic, deliberately, per its own
 * header comment) and both EQ and LQ already build on the exact same
 * two functions this tests.
 */
import { readBandScopedSlice, toBandScopedPayload } from "../src/lib/band-scoped-storage";

let failures = 0;
function check(label: string, condition: boolean) {
  console.log(`${condition ? "✅" : "❌"} ${label}`);
  if (!condition) failures++;
}

type Slice = { stage: string; progress: number };
const createDefault = (): Slice => ({ stage: "start", progress: 0 });
const merge = (defaults: Slice, raw: unknown): Slice => {
  const value = raw && typeof raw === "object" ? (raw as Partial<Slice>) : {};
  return {
    stage: typeof value.stage === "string" ? value.stage : defaults.stage,
    progress: typeof value.progress === "number" && Number.isFinite(value.progress) ? value.progress : defaults.progress,
  };
};

// --- Fixture 1: a genuinely pre-migration flat save (the exact bug issue #86 reported) ---
// A real family's save before this envelope existed: one flat object,
// no `byBand` at all. Must be attributed to the band it's read under,
// not silently shared with the other two.
{
  const legacyFlatSave = { stage: "stage-5", progress: 60 };
  const explorerSlice = readBandScopedSlice(legacyFlatSave, "explorer", createDefault, merge);
  check("Fixture 1 (legacy flat save): read under Explorer gets the legacy progress", explorerSlice.stage === "stage-5" && explorerSlice.progress === 60);

  // The actual fix: re-saving it attributes that value ONLY to the band it
  // was read under - not to builder/strategist, which never touched it.
  const migrated = toBandScopedPayload(legacyFlatSave, "explorer", explorerSlice);
  check("Fixture 1: after migrating, Builder does NOT inherit Explorer's legacy progress", readBandScopedSlice(migrated, "builder", createDefault, merge).stage === "start");
  check("Fixture 1: after migrating, Strategist does NOT inherit it either", readBandScopedSlice(migrated, "strategist", createDefault, merge).progress === 0);
  check("Fixture 1: Explorer's own migrated slice still reads back correctly", readBandScopedSlice(migrated, "explorer", createDefault, merge).stage === "stage-5");
}

// --- Fixture 2: an already-migrated multi-band save, each band genuinely different ---
{
  const threeBandSave = { byBand: { explorer: { stage: "done", progress: 100 }, builder: { stage: "stage-2", progress: 20 } } };
  check("Fixture 2: Explorer's own slice is isolated", readBandScopedSlice(threeBandSave, "explorer", createDefault, merge).progress === 100);
  check("Fixture 2: Builder's own slice is isolated and different", readBandScopedSlice(threeBandSave, "builder", createDefault, merge).progress === 20);
  check("Fixture 2: Strategist, never saved under this key, gets fresh defaults - not Builder's or Explorer's data", readBandScopedSlice(threeBandSave, "strategist", createDefault, merge).stage === "start");

  // Writing Strategist's own first save must not disturb the other two.
  const afterStrategistWrite = toBandScopedPayload(threeBandSave, "strategist", { stage: "stage-1", progress: 5 });
  check("Fixture 2: writing a new band leaves Explorer's slice untouched", readBandScopedSlice(afterStrategistWrite, "explorer", createDefault, merge).progress === 100);
  check("Fixture 2: writing a new band leaves Builder's slice untouched", readBandScopedSlice(afterStrategistWrite, "builder", createDefault, merge).progress === 20);
  check("Fixture 2: Strategist's own new slice is there", readBandScopedSlice(afterStrategistWrite, "strategist", createDefault, merge).progress === 5);
}

// --- Fixture 3: no save at all yet (brand-new child) ---
{
  const fresh = readBandScopedSlice(null, "explorer", createDefault, merge);
  check("Fixture 3 (no save yet): reads back exactly the documented default shape", JSON.stringify(fresh) === JSON.stringify(createDefault()));
  check("Fixture 3: no currently-selected band (null) also defaults safely, not a crash", JSON.stringify(readBandScopedSlice(null, null, createDefault, merge)) === JSON.stringify(createDefault()));
}

// --- Fixture 4: corrupted/garbage data (defensive handling must hold) ---
{
  check("Fixture 4a: a bare string instead of an object defaults safely", readBandScopedSlice("not-an-object", "builder", createDefault, merge).stage === "start");
  check("Fixture 4b: a byBand envelope whose value is itself garbage merges to defaults, not a crash", readBandScopedSlice({ byBand: { builder: "garbage" } }, "builder", createDefault, merge).stage === "start");
  check("Fixture 4c: a byBand envelope missing the requested band entirely defaults safely", readBandScopedSlice({ byBand: { builder: { stage: "x", progress: 1 } } }, "strategist", createDefault, merge).stage === "start");
  check("Fixture 4d: an array (not an object) is not mistaken for a byBand envelope", readBandScopedSlice([1, 2, 3], "explorer", createDefault, merge).stage === "start");
}

// --- Fixture 5: a legacy flat save with wrong-typed fields (clamping via merge) ---
{
  const corruptLegacy = { stage: 12345, progress: "not-a-number" };
  const slice = readBandScopedSlice(corruptLegacy, "builder", createDefault, merge);
  check("Fixture 5: a wrong-typed legacy field falls back to the default, not a crash or garbage value", slice.stage === "start" && slice.progress === 0);
}

console.log(failures === 0 ? "\n✅ All band-scoped-storage migration/isolation checks passed." : `\n❌ ${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
