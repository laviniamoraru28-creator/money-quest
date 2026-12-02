import { existsSync, readFileSync, writeFileSync } from "node:fs";

/**
 * Combines N Playwright JSON-reporter outputs (one per
 * `--shard=i/N` slice of the same test run) into a single report
 * with the same top-level shape report.mjs already expects
 * (`{config, suites, errors, stats}`) — so report.mjs itself needs
 * no changes to consume a sharded run exactly as it consumed one
 * unsharded `chromium.json` before. Every shard tests a disjoint
 * slice of the suite, so suites/errors are concatenated (never
 * deduplicated) and the four stats counters are summed.
 */
export function mergeShardReports(reports) {
  if (!reports.length) throw new Error("mergeShardReports: at least one shard report is required");
  const stats = { expected: 0, unexpected: 0, skipped: 0, flaky: 0 };
  const suites = [];
  const errors = [];
  for (const report of reports) {
    for (const key of Object.keys(stats)) stats[key] += report.stats?.[key] ?? 0;
    suites.push(...(report.suites ?? []));
    errors.push(...(report.errors ?? []));
  }
  const duration = reports.reduce((sum, report) => sum + (report.stats?.duration ?? 0), 0);
  const startTime = reports.map((report) => report.stats?.startTime).filter(Boolean).sort()[0];
  return { config: reports[0].config, suites, errors, stats: { ...stats, startTime, duration } };
}

const isMain = process.argv[1] && import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  const outputPath = process.argv[2];
  const shardPaths = process.argv.slice(3);
  if (!outputPath || !shardPaths.length) {
    console.error("Usage: node merge-shard-reports.mjs <output.json> <shard1.json> [shard2.json ...]");
    process.exit(1);
  }
  const missing = shardPaths.filter((path) => !existsSync(path));
  if (missing.length) {
    // A missing shard report means that shard's job never got to write
    // one (it crashed, timed out before the JSON reporter flushed, or
    // never ran) - merging only the shards that DID report would shrink
    // the apparent suite size instead of surfacing the loss, exactly the
    // "sharding hides a failure" outcome this must never produce. The
    // workflow's own stage-status table also marks this a failure via
    // the chromium-shard job's aggregate result, but this check makes
    // the merge step itself fail loudly too, rather than relying on that
    // alone.
    console.error(`${missing.length}/${shardPaths.length} expected shard report(s) are missing: ${missing.join(", ")}`);
    process.exit(1);
  }
  const reports = shardPaths.map((path) => JSON.parse(readFileSync(path, "utf8")));
  const merged = mergeShardReports(reports);
  writeFileSync(outputPath, JSON.stringify(merged));
  console.log(`Merged ${reports.length} shard report(s) into ${outputPath}: ${merged.stats.expected} passed, ${merged.stats.unexpected} failed, ${merged.stats.skipped} skipped, ${merged.stats.flaky} flaky.`);
}
