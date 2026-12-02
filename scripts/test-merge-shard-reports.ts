import assert from "node:assert/strict";
import { mergeShardReports } from "./website-audit/merge-shard-reports.mjs";
import type { PlaywrightJsonReport } from "./website-audit/merge-shard-reports.mjs";

/**
 * This exercises the one property report.mjs actually depends on:
 * a merged multi-shard report must be indistinguishable, in shape and
 * in totals, from a single unsharded report covering the same tests.
 * See CI capacity work tracked as QA-15 in IMPLEMENTATION-TRACKER.md.
 */

function shard(
  overrides: Partial<{ expected: number; unexpected: number; skipped: number; flaky: number }>,
  suiteTitle: string
): PlaywrightJsonReport {
  return {
    config: { shard: overrides },
    suites: [{ title: suiteTitle, specs: [] }],
    errors: [],
    stats: { expected: 0, unexpected: 0, skipped: 0, flaky: 0, startTime: "2026-12-02T00:00:00.000Z", duration: 1000, ...overrides },
  };
}

// Three disjoint shards, each with its own test counts — sums must add
// up exactly, suites/errors must all survive (concatenated, not
// deduplicated or dropped), and no shard's failures can disappear.
{
  const merged = mergeShardReports([
    shard({ expected: 400, unexpected: 1, skipped: 10, flaky: 2 }, "shard-1"),
    shard({ expected: 420, unexpected: 0, skipped: 5, flaky: 0 }, "shard-2"),
    shard({ expected: 410, unexpected: 2, skipped: 8, flaky: 1 }, "shard-3"),
  ]);
  assert.equal(merged.stats.expected, 1230);
  assert.equal(merged.stats.unexpected, 3, "a failure in any shard must survive the merge — sharding must never hide a failed test");
  assert.equal(merged.stats.skipped, 23);
  assert.equal(merged.stats.flaky, 3);
  assert.equal(merged.suites.length, 3, "every shard's suites must be present, not just one");
  assert.deepEqual(merged.suites.map((s) => s.title), ["shard-1", "shard-2", "shard-3"]);
  assert.equal(merged.stats.duration, 3000);
  assert.equal((merged.config as { shard: { expected: number } }).shard.expected, 400, "config is representative (same playwright.config.ts for every shard), not merged field-by-field");
}

// A single shard's own errors (e.g. a crashed worker that stopped a
// shard early) must not be swallowed just because other shards
// finished cleanly.
{
  const crashed = shard({ expected: 50, unexpected: 0, skipped: 0, flaky: 0 }, "shard-1");
  crashed.errors = [{ message: "Worker process exited unexpectedly" }];
  const merged = mergeShardReports([crashed, shard({ expected: 100, unexpected: 0, skipped: 0, flaky: 0 }, "shard-2")]);
  assert.equal(merged.errors.length, 1);
  assert.equal(merged.errors.at(0)?.message, "Worker process exited unexpectedly");
}

// A single shard (e.g. only one shard ran, or the rest produced no
// file and were filtered out upstream) must merge to itself unchanged
// — merging must be the identity operation for N=1, never a no-op
// that drops the one real report.
{
  const only = shard({ expected: 77, unexpected: 3, skipped: 1, flaky: 0 }, "shard-1");
  const merged = mergeShardReports([only]);
  assert.equal(merged.stats.expected, 77);
  assert.equal(merged.stats.unexpected, 3);
  assert.equal(merged.suites.length, 1);
}

// Zero reports is a caller bug (every expected shard missing), not a
// silently-empty "everything passed" report — that would hide a total
// CI capacity failure as a green run.
{
  assert.throws(() => mergeShardReports([]));
}

console.log("merge-shard-reports: all assertions passed.");
