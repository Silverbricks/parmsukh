// Monitoring (roadmap item 3): /api/health tells an uptime monitor whether the app, database and storage respond,
// without revealing any data, settings or secrets.
import { expect, test } from "@playwright/test";

test("health check: 200 with ok status, no data or secrets, never cached or indexed", async ({ request }) => {
  const res = await request.get("/api/health");
  expect(res.status()).toBe(200);
  expect(res.headers()["cache-control"]).toBe("no-store");
  expect(res.headers()["x-robots-tag"]).toContain("noindex"); // "noindex, nofollow" since P1 (all of /api)
  const body = await res.json();
  expect(body).toMatchObject({ status: "ok", database: "ok", storage: "ok", mail: "ok" });
  // "mail" since 29 Dec 2026: whether email sending works (tests/e2e/email-health.spec.ts).
  expect(Object.keys(body).sort()).toEqual(["database", "mail", "status", "storage", "time", "uptimeSeconds"]);
  const text = JSON.stringify(body).toLowerCase();
  for (const word of ["key", "secret", "password", "email", "@", "file:", "/data"]) expect(text).not.toContain(word);
  expect((await request.head("/api/health")).status()).toBe(200);
});
