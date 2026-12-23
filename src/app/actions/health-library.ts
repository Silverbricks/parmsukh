"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getSession, requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { can } from "@/lib/rbac";
import { str } from "@/lib/format";
import { stepUpRefusal } from "@/lib/step-up";
import { getT } from "@/i18n/server";
import { ACCESS_LEVELS, GRANT_DAYS, expiryFrom, grantActive, isPremiumMode, renewalStart } from "@/lib/health-library";
import { PREMIUM_MODE_KEY } from "@/lib/health-library-data";
import { LIBRARY_PATH, conditionHref } from "@/lib/url-map";
import type { FormState } from "./auth";

/**
 * Natural Health & Treatment Library: premium access (owner decision 23 Dec 2026: granted by the Super Admin while
 * online payments are off), access requests, the premium setting, per-entry library settings and emergency withdrawal.
 * Every change is audited; grants are never deleted (revoked and expired grants are the unlock history).
 */

const reasonOf = (fd: FormData) => str(fd, "reason").slice(0, 500);
const refresh = (slug?: string) => {
  revalidatePath("/admin/health-library", "layout");
  revalidatePath(LIBRARY_PATH, "layout");
  if (slug) revalidatePath(conditionHref(slug));
  revalidatePath("/account/health-library");
};

/** A signed-in member asks for access ("Unlock complete guide" while payments are off). */
export async function requestLibraryAccess(_: FormState, fd: FormData): Promise<FormState> {
  const t = await getT();
  const s = await getSession();
  if (!s || s.role !== "PATIENT") return { error: t("healthLibrary.request.signIn") };
  const conditionId = str(fd, "conditionId") || null;
  if (conditionId && !(await db.healthCondition.count({ where: { id: conditionId, status: "PUBLISHED", access: "PREMIUM" } }))) return { error: t("healthLibrary.request.unknown") };
  if (await db.libraryAccessRequest.count({ where: { userId: s.uid, status: "OPEN" } })) return { message: t("healthLibrary.request.alreadyOpen") };
  const r = await db.libraryAccessRequest.create({ data: { userId: s.uid, conditionId, note: str(fd, "note").slice(0, 500) } });
  await audit(s, "LIBRARY_ACCESS_REQUESTED", "LibraryAccessRequest", r.id, { conditionId });
  refresh();
  return { message: t("healthLibrary.request.sent") };
}

/** Grant access to a member (all premium guides, or one), optionally from a request. */
export async function grantLibraryAccess(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("library:premium");
  const t = await getT();
  const e = (k: string) => ({ error: t(`healthLibrary.admin.${k}`) });
  const reason = reasonOf(fd);
  if (reason.length < 3) return e("reasonRequired");
  const requestId = str(fd, "requestId");
  const request = requestId ? await db.libraryAccessRequest.findUnique({ where: { id: requestId } }) : null;
  if (requestId && (!request || request.status !== "OPEN")) return e("requestHandled");
  const email = str(fd, "email").toLowerCase();
  const user = request ? await db.user.findUnique({ where: { id: request.userId } }) : email ? await db.user.findUnique({ where: { email } }) : null;
  if (!user || user.role !== "PATIENT" || !user.active) return e("noMember");
  const scope = str(fd, "scope") === "CONDITION" ? "CONDITION" : "ALL";
  const conditionId = scope === "CONDITION" ? str(fd, "conditionId") || request?.conditionId || "" : null;
  if (scope === "CONDITION" && !(await db.healthCondition.count({ where: { id: conditionId ?? "" } }))) return e("chooseCondition");
  const days = str(fd, "days");
  if (!(GRANT_DAYS as readonly string[]).includes(days)) return e("chooseLength");
  const now = new Date();
  const g = await db.libraryAccess.create({ data: { userId: user.id, scope, conditionId, source: request ? "REQUEST" : "ADMIN_GRANT", startsAt: now, expiresAt: expiryFrom(now, days), reason, grantedBy: s.uid } });
  if (request) await db.libraryAccessRequest.updateMany({ where: { id: request.id, status: "OPEN" }, data: { status: "GRANTED", handledBy: s.uid, handledAt: now, handlerNote: reason } });
  await audit(s, "LIBRARY_ACCESS_GRANTED", "LibraryAccess", g.id, { userId: user.id, scope, conditionId, days: days || "no end", reason, requestId: request?.id });
  refresh();
  return { message: t("healthLibrary.admin.granted", { name: user.name }) };
}

export async function revokeLibraryAccess(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("library:premium");
  const t = await getT();
  const reason = reasonOf(fd);
  if (reason.length < 3) return { error: t("healthLibrary.admin.reasonRequired") };
  const id = str(fd, "id");
  const res = await db.libraryAccess.updateMany({ where: { id, revokedAt: null }, data: { revokedAt: new Date(), revokedBy: s.uid, revokeReason: reason } });
  if (!res.count) return { error: t("healthLibrary.admin.alreadyRevoked") };
  await audit(s, "LIBRARY_ACCESS_REVOKED", "LibraryAccess", id, { reason });
  refresh();
  return { message: t("healthLibrary.admin.revoked") };
}

/** Renewal: a new grant that starts when the current one ends, so the history keeps both. */
export async function renewLibraryAccess(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("library:premium");
  const t = await getT();
  const reason = reasonOf(fd);
  if (reason.length < 3) return { error: t("healthLibrary.admin.reasonRequired") };
  const g = await db.libraryAccess.findUnique({ where: { id: str(fd, "id") } });
  if (!g || g.revokedAt) return { error: t("healthLibrary.admin.alreadyRevoked") };
  const days = str(fd, "days");
  if (!days || !(GRANT_DAYS as readonly string[]).includes(days)) return { error: t("healthLibrary.admin.chooseLength") };
  const start = renewalStart(g);
  const n = await db.libraryAccess.create({ data: { userId: g.userId, scope: g.scope, conditionId: g.conditionId, source: "ADMIN_GRANT", startsAt: start, expiresAt: expiryFrom(start, days), reason, grantedBy: s.uid, renewedFrom: g.id } });
  await audit(s, "LIBRARY_ACCESS_RENEWED", "LibraryAccess", n.id, { from: g.id, days, reason, active: grantActive(g) });
  refresh();
  return { message: t("healthLibrary.admin.renewed") };
}

export async function declineLibraryRequest(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("library:premium");
  const t = await getT();
  const reason = reasonOf(fd);
  if (reason.length < 3) return { error: t("healthLibrary.admin.reasonRequired") };
  const id = str(fd, "id");
  const res = await db.libraryAccessRequest.updateMany({ where: { id, status: "OPEN" }, data: { status: "DECLINED", handledBy: s.uid, handledAt: new Date(), handlerNote: reason } });
  if (!res.count) return { error: t("healthLibrary.admin.requestHandled") };
  await audit(s, "LIBRARY_REQUEST_DECLINED", "LibraryAccessRequest", id, { reason });
  refresh();
  return { message: t("healthLibrary.admin.declined") };
}

/** The premium setting for the whole library (Super Admin control "enable or disable premium access"). */
export async function setPremiumMode(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("library:premium");
  const t = await getT();
  { const r = await stepUpRefusal(s); if (r) return r; }
  const mode = str(fd, "mode");
  const reason = reasonOf(fd);
  if (!isPremiumMode(mode)) return { error: t("healthLibrary.admin.chooseMode") };
  if (reason.length < 3) return { error: t("healthLibrary.admin.reasonRequired") };
  const before = (await db.clinicSetting.findUnique({ where: { key: PREMIUM_MODE_KEY } }))?.value ?? "ENTITLED";
  await db.clinicSetting.upsert({ where: { key: PREMIUM_MODE_KEY }, update: { value: mode }, create: { key: PREMIUM_MODE_KEY, value: mode } });
  await audit(s, "LIBRARY_PREMIUM_MODE", "ClinicSetting", PREMIUM_MODE_KEY, { before, after: mode, reason });
  if (before !== mode) await (await import("@/lib/security-alerts")).securityAlert("library premium setting changed", `${s.name} changed the library premium setting from ${before} to ${mode}. Reason: ${reason}`);
  refresh();
  return { message: t("healthLibrary.admin.modeSaved") };
}

/**
 * Library settings of one entry, which do not change its reviewed text: free or premium (library:premium), homepage
 * feature and "coming soon" (site:manage). A Coming soon flag shows the name only, never unpublished text.
 */
export async function saveEntrySettings(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("admin:access");
  const t = await getT();
  const c = await db.healthCondition.findUnique({ where: { id: str(fd, "id") } });
  if (!c) return { error: t("adminContent.conditions.notFound") };
  const data: { access?: string; featured?: boolean; comingSoon?: boolean } = {};
  if (can(s.role, "library:premium")) {
    const access = str(fd, "access");
    if (!(ACCESS_LEVELS as readonly string[]).includes(access)) return { error: t("healthLibrary.admin.chooseAccess") };
    data.access = access;
  }
  if (can(s.role, "site:manage")) { data.featured = fd.get("featured") === "on"; data.comingSoon = fd.get("comingSoon") === "on"; }
  if (!Object.keys(data).length) return { error: t("healthLibrary.admin.noPermission") };
  await db.healthCondition.update({ where: { id: c.id }, data });
  await audit(s, "CONDITION_LIBRARY_SETTINGS", "HealthCondition", c.id, { before: { access: c.access, featured: c.featured, comingSoon: c.comingSoon }, after: data });
  refresh(c.slug);
  revalidatePath(`/admin/conditions/${c.id}`);
  revalidatePath("/");
  return { message: t("healthLibrary.admin.settingsSaved") };
}

/**
 * Emergency withdrawal (owner request: "withdraw published content immediately if a safety concern arises"): the entry
 * leaves the website at once and every formula of it is switched off. A reason is required; a security alert is sent.
 * The text is kept (Archived) and can be revised as a new version through the normal review.
 */
export async function emergencyWithdraw(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("content:publish");
  const t = await getT();
  { const r = await stepUpRefusal(s); if (r) return r; }
  const reason = reasonOf(fd);
  if (reason.length < 3) return { error: t("healthLibrary.admin.reasonRequired") };
  const c = await db.healthCondition.findUnique({ where: { id: str(fd, "id") } });
  if (!c) return { error: t("adminContent.conditions.notFound") };
  if (c.status === "WITHDRAWN") return { error: t("healthLibrary.admin.alreadyWithdrawn") };
  const formulas = await db.healthFormula.findMany({ where: { conditionId: c.id, enabled: true }, select: { id: true } });
  await db.$transaction([
    db.healthCondition.update({ where: { id: c.id }, data: { status: "WITHDRAWN", reviewerId: s.uid, reviewNote: reason, featured: false } }),
    db.healthFormula.updateMany({ where: { conditionId: c.id }, data: { enabled: false } }),
  ]);
  await audit(s, "CONDITION_EMERGENCY_WITHDRAWN", "HealthCondition", c.id, { from: c.status, reason, formulasSwitchedOff: formulas.map((f) => f.id) });
  await (await import("@/lib/security-alerts")).securityAlert("library content withdrawn", `${s.name} withdrew "${c.name}" from the library (was ${c.status}). Reason: ${reason}`);
  refresh(c.slug);
  revalidatePath("/");
  return { message: t("healthLibrary.admin.withdrawn", { name: c.name }) };
}
