// Redirect report for go-live: requests every example of the approved migration sheet (rows 1–89), the language
// versions and the 27 indexed articles against the built server, without following redirects. Each changed address
// must answer 301 straight to its new address, and that address must not redirect again. Kept addresses must not
// redirect at all. Writes tmp-e2e/redirect-report.csv for the migration report.
import { expect, test } from "@playwright/test";
import fs from "node:fs";
import { INDEXED_ARTICLES, LANGUAGE_EXAMPLES, MIGRATION_ROWS } from "../../src/lib/url-migration-rows";

const pathOf = (loc: string) => { const u = new URL(loc, "http://x"); return u.pathname + u.search; };
const csv = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;

test("every old address in the migration sheet redirects once, permanently, to its approved address", async ({ request }) => {
  test.setTimeout(300_000);
  const cases = [
    ...MIGRATION_ROWS.map((r) => ({ group: `Row ${r.row} – ${r.area}`, from: r.from, to: r.to })),
    ...LANGUAGE_EXAMPLES.map((r) => ({ group: "Row 87 – Language versions", from: r.from, to: r.to as string | null })),
    ...INDEXED_ARTICLES.map((r) => ({ group: "Indexed article", from: r.from, to: r.to as string | null })),
  ];
  const lines = [["Group", "Old address", "Expected", "First status", "Location", "Final status", "Result"].map(csv).join(",")];
  const problems: string[] = [];
  for (const c of cases) {
    const first = await request.get(c.from, { maxRedirects: 0 });
    const loc = first.headers()["location"] ? pathOf(first.headers()["location"]) : "";
    let finalStatus = first.status();
    let ok: boolean;
    if (c.to === null) {
      ok = first.status() !== 301 && first.status() !== 308; // kept as it is
    } else {
      const second = await request.get(loc || c.from, { maxRedirects: 0 });
      finalStatus = second.status();
      ok = first.status() === 301 && loc === c.to && finalStatus !== 301 && finalStatus !== 308;
    }
    if (!ok) problems.push(`${c.from}: ${first.status()} -> ${loc || "-"} (expected ${c.to ?? "no redirect"})`);
    lines.push([c.group, c.from, c.to ?? "(kept)", first.status(), loc, finalStatus, ok ? "PASS" : "FAIL"].map(csv).join(","));
  }
  fs.mkdirSync("tmp-e2e", { recursive: true });
  fs.writeFileSync("tmp-e2e/redirect-report.csv", lines.join("\n") + "\n");
  expect(problems, problems.join("\n")).toEqual([]);
});
