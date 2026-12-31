"use server";
import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { getT } from "@/i18n/server";
import type { FormState } from "./auth";

// Admin › Settings, stored files (PBS-SRS-REMEDIATION-001 Workstream 4). Super Admin only. Neither action removes a
// file that any record still uses; the orphan report removes nothing at all.
async function superAdmin() {
  const s = await requirePermission("clinic:manage");
  return s.role === "SUPER_ADMIN" ? s : null;
}

export async function retryFileRemovalsNow(_: FormState, __: FormData): Promise<FormState> {
  const t = await getT();
  const s = await superAdmin();
  if (!s) return { error: t("admin.settings.alertsSuperOnly") };
  const r = await (await import("@/lib/file-removal")).retryQueuedRemovals();
  await audit(s, "FILE_REMOVAL_RETRY", "StoredFile", "queue", r);
  revalidatePath("/admin/settings");
  return { message: t("admin.settings.filesRetried", { removed: r.removed, waiting: r.waiting }) };
}

export async function runOrphanReportNow(_: FormState, __: FormData): Promise<FormState> {
  const t = await getT();
  const s = await superAdmin();
  if (!s) return { error: t("admin.settings.alertsSuperOnly") };
  const r = await (await import("@/lib/file-removal")).runOrphanReport();
  await audit(s, "ORPHAN_REPORT_RUN", "StoredFile", "report", { files: r.files, orphans: r.orphanCount });
  revalidatePath("/admin/settings");
  return { message: t("admin.settings.filesReportDone", { files: r.files, orphans: r.orphanCount }) };
}
