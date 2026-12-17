// Staging safety (17 Dec 2026): the TEST-data seed refuses to run outside staging, and the staging stack can only
// reach the local sandbox (no real email or SMS provider) and listens on localhost only.
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";

const run = (env: Record<string, string>) =>
  spawnSync(process.execPath, ["--import", "tsx", "prisma/seed-staging.ts"], { env: { PATH: process.env.PATH ?? "", ...env }, encoding: "utf8" });

describe("staging", () => {
  test("the TEST-data seed refuses to run unless PARMSUKH_ENV=staging", () => {
    const r = run({ DATABASE_URL: "file:./never-created.db", STAGING_TEST_PASSWORD: "x".repeat(20) });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /refused/);
    const p = run({ PARMSUKH_ENV: "production", DATABASE_URL: "file:./never-created.db", STAGING_TEST_PASSWORD: "x".repeat(20) });
    assert.equal(p.status, 1);
    assert.ok(!fs.existsSync("never-created.db") && !fs.existsSync("prisma/never-created.db"));
  });

  test("the TEST-data seed needs its own password", () => {
    const r = run({ PARMSUKH_ENV: "staging", DATABASE_URL: "file:./never-created.db" });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /STAGING_TEST_PASSWORD/);
  });

  test("staging listens on localhost only and sends email and SMS to the sandbox", () => {
    const y = fs.readFileSync("ops/staging/docker-compose.staging.yml", "utf8");
    assert.match(y, /ports: \["127\.0\.0\.1:3160:3000"\]/);
    assert.ok(!/0\.0\.0\.0:\d+:/.test(y), "no public port");
    assert.match(y, /RESEND_API_BASE: http:\/\/sandbox:2632/);
    assert.match(y, /TWILIO_API_BASE: http:\/\/sandbox:2632/);
    assert.ok(!/MSG91_AUTHKEY|api\.resend\.com|api\.twilio\.com/.test(y));
    assert.match(y, /PARMSUKH_ENV: staging/);
  });
});
