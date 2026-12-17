import "server-only";
import { db } from "./db";

/**
 * Store policies (Commercial Launch SRS): Refund & returns, Shipping & delivery, Cancellation. The wording is the
 * owner's (or their legal adviser's) – PARMSUKH never writes it. Text lives in ClinicSetting (no new table) and is edited
 * in Admin › Store policies. A policy page exists only once published: until then /policies/<slug> is 404 and nothing
 * links to it, so no placeholder text is ever public. The last 10 saved versions are kept with who saved them and when.
 */
export const POLICY_SLUGS = ["refunds", "shipping", "cancellation"] as const;
export type PolicySlug = (typeof POLICY_SLUGS)[number];
export const POLICY_MAX = 30_000;
const HISTORY = 10;

const key = (slug: PolicySlug, part: "text" | "published" | "updatedAt" | "updatedBy" | "history") => `policy.${slug}.${part}`;
export const isPolicySlug = (s: string): s is PolicySlug => (POLICY_SLUGS as readonly string[]).includes(s);

export type Policy = { slug: PolicySlug; text: string; published: boolean; updatedAt: string | null; updatedBy: string };
export type PolicyVersion = { at: string; by: string; published: boolean; text: string };

async function settings(keys: string[]) {
  const rows = await db.clinicSetting.findMany({ where: { key: { in: keys } } });
  return new Map(rows.map((r) => [r.key, r.value]));
}

export async function getPolicies(): Promise<Policy[]> {
  const s = await settings(POLICY_SLUGS.flatMap((p) => [key(p, "text"), key(p, "published"), key(p, "updatedAt"), key(p, "updatedBy")]));
  return POLICY_SLUGS.map((slug) => ({
    slug, text: s.get(key(slug, "text")) ?? "", published: s.get(key(slug, "published")) === "1" && !!s.get(key(slug, "text"))?.trim(),
    updatedAt: s.get(key(slug, "updatedAt")) ?? null, updatedBy: s.get(key(slug, "updatedBy")) ?? "",
  }));
}

export async function getPolicy(slug: PolicySlug) {
  return (await getPolicies()).find((p) => p.slug === slug)!;
}

/** Slugs of the published policies (footer, checkout, sitemap). */
export async function publishedPolicies() {
  return (await getPolicies()).filter((p) => p.published).map((p) => p.slug);
}

export async function policyHistory(slug: PolicySlug): Promise<PolicyVersion[]> {
  const raw = (await settings([key(slug, "history")])).get(key(slug, "history"));
  try { return raw ? (JSON.parse(raw) as PolicyVersion[]) : []; } catch { return []; }
}

export type PolicySaveProblem = "tooLong" | "emptyPublish";

/** Saves the text; the version it replaces goes into the history. Publishing needs some text. */
export async function savePolicyText(slug: PolicySlug, text: string, published: boolean, by: string): Promise<{ ok: true; changed: boolean } | { ok: false; problem: PolicySaveProblem }> {
  const clean = text.replace(/\r\n/g, "\n").trim();
  if (clean.length > POLICY_MAX) return { ok: false, problem: "tooLong" };
  if (published && !clean) return { ok: false, problem: "emptyPublish" };
  const current = await getPolicy(slug);
  if (current.text === clean && current.published === published) return { ok: true, changed: false };
  const now = new Date().toISOString();
  const history = await policyHistory(slug);
  if (current.text || current.published) history.unshift({ at: current.updatedAt ?? now, by: current.updatedBy, published: current.published, text: current.text });
  const kept = history.slice(0, HISTORY);
  const put = (k: string, value: string) => db.clinicSetting.upsert({ where: { key: k }, create: { key: k, value }, update: { value } });
  await db.$transaction([
    put(key(slug, "text"), clean), put(key(slug, "published"), published ? "1" : "0"), put(key(slug, "updatedAt"), now),
    put(key(slug, "history"), JSON.stringify(kept)), put(key(slug, "updatedBy"), by),
  ]);
  return { ok: true, changed: true };
}

/** Paragraphs from the stored text: blank lines separate paragraphs, a line starting with "## " is a heading. */
export function policyBlocks(text: string): { type: "h" | "p"; text: string }[] {
  return text.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean)
    .map((b) => (b.startsWith("## ") ? { type: "h" as const, text: b.slice(3).trim() } : { type: "p" as const, text: b }));
}
