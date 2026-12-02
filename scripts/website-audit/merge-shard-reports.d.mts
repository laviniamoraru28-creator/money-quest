export interface PlaywrightJsonReport {
  config: unknown;
  suites: { title: string; [key: string]: unknown }[];
  errors: { message?: string; [key: string]: unknown }[];
  stats: {
    expected: number;
    unexpected: number;
    skipped: number;
    flaky: number;
    startTime?: string;
    duration: number;
  };
}

export function mergeShardReports(reports: PlaywrightJsonReport[]): PlaywrightJsonReport;
