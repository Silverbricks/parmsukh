// Creates an empty test database with the current schema (never touches dev or production data).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export function createTestDb(name) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "parmsukh-test-"));
  const file = path.join(dir, `${name}.db`).split(path.sep).join("/");
  const url = `file:${file}`;
  execFileSync(process.execPath, ["node_modules/prisma/build/index.js", "db", "push", "--skip-generate"], {
    env: { ...process.env, DATABASE_URL: url }, stdio: "pipe",
  });
  return { url, file, dir };
}
