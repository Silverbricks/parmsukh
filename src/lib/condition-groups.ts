import "server-only";
import { db } from "./db";
import { CONDITION_SUBGROUPS, type GroupRef } from "./conditions";
import en from "@/locales/en/conditions.json";
import hi from "@/locales/hi/conditions.json";
import pa from "@/locales/pa/conditions.json";

/**
 * Condition groups (owner decision 13 Dec 2026): configurable in /admin/conditions/groups without code changes.
 * The approved defaults (CONDITION_SUBGROUPS, labels from conditions.subgroup.*) are created the first time the table
 * is read empty, so a fresh or upgraded database keeps the same groups. Existing rows are never overwritten.
 */
export type ConditionGroupRow = { id: string; category: string; key: string; name: string; nameHi: string; namePa: string; sort: number; active: boolean };

const label = (bundle: { subgroup?: Record<string, string> }, key: string) => bundle.subgroup?.[key] ?? "";

export function defaultGroupRows() {
  return Object.entries(CONDITION_SUBGROUPS).flatMap(([category, keys]) =>
    (keys ?? []).map((key, i) => ({ category, key, name: label(en, key) || key, nameHi: label(hi, key), namePa: label(pa, key), sort: (i + 1) * 10 })));
}

let seeded = false;
async function ensureDefaults() {
  if (seeded) return;
  if ((await db.conditionGroup.count()) === 0) {
    for (const g of defaultGroupRows()) {
      // upsert keeps this safe if two requests seed at the same time
      await db.conditionGroup.upsert({ where: { category_key: { category: g.category, key: g.key } }, update: {}, create: g });
    }
  }
  seeded = true;
}

export async function conditionGroups(opts: { activeOnly?: boolean; category?: string } = {}): Promise<ConditionGroupRow[]> {
  await ensureDefaults();
  return db.conditionGroup.findMany({
    where: { ...(opts.activeOnly ? { active: true } : {}), ...(opts.category ? { category: opts.category } : {}) },
    orderBy: [{ category: "asc" }, { sort: "asc" }, { name: "asc" }],
  });
}

/** Refs for validation (pure isSubgroup / conditionProblems). Inactive groups still count for pages that already use them. */
export async function groupRefs(activeOnly = false): Promise<GroupRef[]> {
  return (await conditionGroups({ activeOnly })).map((g) => ({ category: g.category, key: g.key }));
}

export const groupName = (g: Pick<ConditionGroupRow, "name" | "nameHi" | "namePa">, locale: string) =>
  (locale === "hi" ? g.nameHi : locale === "pa" ? g.namePa : "") || g.name;
