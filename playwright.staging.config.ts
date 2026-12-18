import { defineConfig } from "@playwright/test";

// Operational acceptance on STAGING through an SSH tunnel (never production): STAGING_BASE=http://localhost:3160.
// Needs STAGING_TEST_PASSWORD (staging-only TEST accounts) and STAGING_SSH_HOST / STAGING_SSH_KEY to read the staging
// mail sandbox for sign-in codes. See tests/staging/p5-journey.spec.ts.
export default defineConfig({
  testDir: "tests/staging",
  workers: 1,
  fullyParallel: false,
  timeout: 300_000,
  reporter: [["list"]],
  use: { baseURL: process.env.STAGING_BASE ?? "http://localhost:3160", channel: "msedge", headless: true, trace: "retain-on-failure" },
});
