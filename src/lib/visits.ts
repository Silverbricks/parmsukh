import "server-only";
import { db } from "./db";
import { LIBRARY_PATH } from "./url-map";
import { PATHS_PER_DAY_MAX, UNCOUNTED_CONDITION_CATEGORIES, VISIT_KEEP_DAYS, countablePath, dailySeries, rangeStart, visitDay } from "./visit-rules";

/** A health library entry in a private category (sexual or men's health) is not counted. */
async function privateLibraryEntry(path: string): Promise<boolean> {
  if (!path.startsWith(`${LIBRARY_PATH}/`)) return false;
  const slug = path.slice(LIBRARY_PATH.length + 1).split("/")[0];
  const c = await db.healthCondition.findUnique({ where: { slug }, select: { category: true, linkTo: true } });
  return !!c && ((UNCOUNTED_CONDITION_CATEGORIES as readonly string[]).includes(c.category) || !!c.linkTo?.startsWith("/sexual-health"));
}

/** Adds one visit to today's total for a public page. Returns false when the address is not counted. */
export async function recordVisit(raw: string, now = new Date()): Promise<boolean> {
  const path = countablePath(raw);
  if (!path || (await privateLibraryEntry(path))) return false;
  const day = visitDay(now);
  const updated = await db.$executeRaw`UPDATE "PageVisit" SET "count" = "count" + 1 WHERE "day" = ${day} AND "path" = ${path}`;
  if (updated) return true;
  if ((await db.pageVisit.count({ where: { day } })) >= PATHS_PER_DAY_MAX) return false;
  await db.$executeRaw`INSERT INTO "PageVisit" ("day", "path", "count") VALUES (${day}, ${path}, 1) ON CONFLICT ("day", "path") DO UPDATE SET "count" = "count" + 1`;
  return true;
}

/** Totals for the last `days` days: per day (zero-filled) and the most visited pages. */
export async function visitReport(days: number, now = new Date()) {
  const from = rangeStart(days, now);
  const [perDay, top, prevTotal] = await Promise.all([
    db.pageVisit.groupBy({ by: ["day"], where: { day: { gte: from } }, _sum: { count: true } }),
    db.pageVisit.groupBy({ by: ["path"], where: { day: { gte: from } }, _sum: { count: true }, orderBy: { _sum: { count: "desc" } }, take: 25 }),
    db.pageVisit.aggregate({ where: { day: { gte: rangeStart(days * 2, now), lt: from } }, _sum: { count: true } }),
  ]);
  const series = dailySeries(perDay.map((r) => ({ day: r.day, count: r._sum.count ?? 0 })), days, now);
  return {
    series,
    total: series.reduce((n, d) => n + d.count, 0),
    previous: prevTotal._sum.count ?? 0,
    top: top.map((r) => ({ path: r.path, count: r._sum.count ?? 0 })),
  };
}

/** Deletes totals older than VISIT_KEEP_DAYS. */
export async function purgeOldVisits(now = new Date()): Promise<number> {
  const { count } = await db.pageVisit.deleteMany({ where: { day: { lt: rangeStart(VISIT_KEEP_DAYS, now) } } });
  return count;
}
