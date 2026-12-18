// Regenerates the matrix in ops/ROLES-AND-PERMISSIONS.md from src/lib/rbac.ts (the code is what runs).
// Usage: npx tsx ops/roles-matrix.mts
import fs from "node:fs";
import { ROLE_LABELS, ROLE_PERMISSIONS, isLockedPermission } from "../src/lib/rbac.ts";

const roles = Object.keys(ROLE_PERMISSIONS) as (keyof typeof ROLE_PERMISSIONS)[];
const perms = [...new Set(roles.flatMap((r) => ROLE_PERMISSIONS[r]))];
const lines = [
  `| Permission | ${roles.map((r) => ROLE_LABELS[r]).join(" | ")} |`,
  `|---|${roles.map(() => ":-:").join("|")}|`,
  ...perms.map((p) => `| \`${p}\`${isLockedPermission(p) ? " 🔒" : ""} | ${roles.map((r) => (ROLE_PERMISSIONS[r].includes(p) ? "✓" : "")).join(" | ")} |`),
];
const f = "ops/ROLES-AND-PERMISSIONS.md";
const doc = fs.readFileSync(f, "utf8");
const start = doc.indexOf("## Matrix"), end = doc.indexOf("\n## ", start + 5);
fs.writeFileSync(f, `${doc.slice(0, start)}## Matrix\n\nRegenerated ${new Date().toISOString().slice(0, 10)} with \`npx tsx ops/roles-matrix.mts\`.\n\n${lines.join("\n")}\n${doc.slice(end)}`);
console.log(`${roles.length} roles × ${perms.length} permissions`);
