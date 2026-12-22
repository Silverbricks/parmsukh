"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { str } from "@/lib/format";
import { stepUpRefusal } from "@/lib/step-up";
import { getT } from "@/i18n/server";
import { clearFeatureCache, featureState } from "@/lib/features";
import { FEATURE_AUDIENCES, FEATURE_STATUSES, featureKey, moduleByKey, switchable, type FeatureAudience, type FeatureState, type FeatureStatus } from "@/lib/modules";
import type { FormState } from "./auth";

/** A datetime-local value entered in India time (UTC+05:30), as an ISO time; null when empty or invalid. */
function indiaTime(v: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) return null;
  const ms = Date.parse(`${v}:00+05:30`);
  return Number.isNaN(ms) ? null : new Date(ms).toISOString();
}

/**
 * Feature Control Centre (Master CMS V2 phase 2): change one module's status, audience, launch time, announcement and
 * feedback request. Super Admin only (features:manage is locked to that role), a fresh email code in email sign-in mode,
 * a reason is required, and the change is audited with the before and after values and reported by a security alert.
 * Core parts, credential-only parts and parts not built yet are refused here even from a changed form.
 */
export async function saveFeature(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("features:manage");
  const t = await getT();
  const e = (k: string) => ({ error: t(`adminCms.features.${k}`) });
  { const r = await stepUpRefusal(s); if (r) return r; }
  const m = moduleByKey(str(fd, "key"));
  if (!m || !switchable(m)) return e("errFixed");
  const status = str(fd, "status"), audience = str(fd, "audience");
  if (!(FEATURE_STATUSES as readonly string[]).includes(status) || !(FEATURE_AUDIENCES as readonly string[]).includes(audience)) return e("errStatus");
  const reason = str(fd, "reason").replace(/\s+/g, " ").slice(0, 500);
  if (reason.length < 3) return e("errReason");
  const launchAt = indiaTime(str(fd, "launchAt"));
  if (status === "COMING_SOON" && launchAt && Date.parse(launchAt) <= Date.now()) return e("errLaunch");

  const before = await featureState(m.key);
  const next: FeatureState = {
    status: status as FeatureStatus,
    audience: audience as FeatureAudience,
    launchAt: status === "COMING_SOON" ? launchAt : null,
    announcement: str(fd, "announcement").replace(/\r\n/g, "\n").slice(0, 500).trim(),
    feedback: fd.get("feedback") === "on",
    reason,
    updatedAt: new Date().toISOString(),
    updatedBy: s.name,
  };
  await db.clinicSetting.upsert({ where: { key: featureKey(m.key) }, update: { value: JSON.stringify(next) }, create: { key: featureKey(m.key), value: JSON.stringify(next) } });
  clearFeatureCache();
  const pick = (x: FeatureState) => ({ status: x.status, audience: x.audience, launchAt: x.launchAt, announcement: x.announcement, feedback: x.feedback });
  await audit(s, "FEATURE_CHANGED", "Feature", m.key, { before: pick(before), after: pick(next), reason });
  if (before.status !== next.status || before.audience !== next.audience) {
    await (await import("@/lib/security-alerts")).securityAlert("feature changed", `${s.name} set ${m.name} to ${next.status} (${next.audience}). Reason: ${reason}`);
  }
  revalidatePath("/admin/cms");
  revalidatePath(`/admin/cms/features/${m.key}`);
  return { ok: true, message: t("adminCms.features.saved") };
}
