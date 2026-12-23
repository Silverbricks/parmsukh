"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { can, canEditItem } from "@/lib/rbac";
import { istNow, str } from "@/lib/format";
import { reviewDueFrom } from "@/lib/library";
import { stepUpRefusal } from "@/lib/step-up";
import { getT } from "@/i18n/server";
import { translateProblem } from "@/lib/content-problems-i18n";
import { FORMULA_ACTIONS, FORMULA_EDITABLE, FORMULA_NOTE_REQUIRED, FORMULA_SYSTEMS, PREGNANCY_SAFETY, checkFormulaAction, formulaCode, formulaProblems, type FormulaAction } from "@/lib/health-library";
import { LIBRARY_PATH, conditionHref } from "@/lib/url-map";
import type { FormState } from "./auth";

/**
 * Library formulas (owner request 22 Dec 2026): written by content editors, approved by a practitioner with
 * formulas:approve who did not write them. Never deleted: withdrawn and revised as new versions. Nothing here makes a
 * prescription: doses are refused by the rules, potency is shown only when verified at approval.
 */

function formulaData(fd: FormData) {
  const t = (k: string, max: number) => str(fd, k).slice(0, max);
  return {
    name: t("name", 160), system: str(fd, "system") in FORMULA_SYSTEMS ? str(fd, "system") : "", conditionId: str(fd, "conditionId"),
    ingredients: t("ingredients", 3000), preparation: t("preparation", 2000), potency: t("potency", 300), traditionalUse: t("traditionalUse", 3000),
    evidenceLabel: str(fd, "evidenceLabel") || "TRADITIONAL", evidenceNote: t("evidenceNote", 2000), contraindications: t("contraindications", 3000),
    interactions: t("interactions", 3000), pregnancySafety: str(fd, "pregnancySafety") in PREGNANCY_SAFETY ? str(fd, "pregnancySafety") : "NOT_REVIEWED",
    pregnancyNote: t("pregnancyNote", 1000), safetyChecks: t("safetyChecks", 3000), sources: t("sources", 3000),
  };
}

const refresh = async (conditionId: string, id?: string) => {
  revalidatePath("/admin/health-library", "layout");
  if (id) revalidatePath(`/admin/health-library/formulas/${id}`);
  const c = await db.healthCondition.findUnique({ where: { id: conditionId }, select: { slug: true } });
  if (c) revalidatePath(conditionHref(c.slug));
  revalidatePath(LIBRARY_PATH, "layout");
};

export async function saveFormula(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("content:edit");
  const tr = await getT();
  const id = str(fd, "id");
  const data = formulaData(fd);
  if (data.name.trim().length < 3) return { error: tr("healthLibrary.formulaAdmin.nameRequired") };
  if (!data.system) return { error: tr("healthLibrary.formulaAdmin.chooseSystem") };
  if (!(await db.healthCondition.count({ where: { id: data.conditionId } }))) return { error: tr("healthLibrary.formulaAdmin.chooseCondition") };
  if (id) {
    const f = await db.healthFormula.findUnique({ where: { id } });
    if (!f) return { error: tr("healthLibrary.formulaAdmin.notFound") };
    if (!FORMULA_EDITABLE.includes(f.status)) return { error: tr("healthLibrary.formulaAdmin.onlyDrafts") };
    if (!canEditItem(s.role, s.uid, f.authorId)) return { error: tr("adminCms.notYours") };
    await db.healthFormula.update({ where: { id }, data });
    await audit(s, "FORMULA_UPDATED", "HealthFormula", id);
    await refresh(data.conditionId, id);
    const p = formulaProblems(data);
    return { message: p.length ? tr("adminContent.common.draftSavedBut", { problem: translateProblem(tr, p[0]) }) : tr("adminContent.common.draftSaved") };
  }
  const n = await db.counter.upsert({ where: { name: "formulaNo" }, create: { name: "formulaNo", value: 1 }, update: { value: { increment: 1 } } });
  const f = await db.healthFormula.create({ data: { ...data, code: formulaCode(n.value), authorId: s.uid } });
  await audit(s, "FORMULA_CREATED", "HealthFormula", f.id, { code: f.code });
  redirect(`/admin/health-library/formulas/${f.id}`);
}

export async function formulaTransition(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("admin:access");
  const tr = await getT();
  const id = str(fd, "id"), action = str(fd, "action") as FormulaAction, note = str(fd, "note").slice(0, 1000);
  if (!(action in FORMULA_ACTIONS)) return { error: tr("adminContent.problem.unknownAction") };
  const f = await db.healthFormula.findUnique({ where: { id } });
  if (!f) return { error: tr("healthLibrary.formulaAdmin.notFound") };
  if (FORMULA_NOTE_REQUIRED.includes(action) && note.length < 3) return { error: tr("adminContent.common.giveReason") };
  if (action === "WITHDRAW") { const r = await stepUpRefusal(s); if (r) return r; }
  const err = checkFormulaAction(action, f, { id: s.uid, perms: (p) => can(s.role, p) });
  if (err) return { error: translateProblem(tr, err) };
  const to = FORMULA_ACTIONS[action].to;
  const res = await db.healthFormula.updateMany({
    where: { id, status: f.status },
    data: {
      status: to,
      ...(action === "SUBMIT" ? { submittedAt: new Date(), reviewNote: "" } : {}),
      // Potency is shown only when the approving practitioner verifies it.
      ...(action === "APPROVE" ? { approverId: s.uid, reviewNote: note, approvedAt: new Date(), reviewDue: reviewDueFrom(istNow().date), potencyVerified: fd.get("potencyVerified") === "on" && !!f.potency.trim() } : {}),
      ...(action === "REJECT" || action === "WITHDRAW" ? { approverId: s.uid, reviewNote: note } : {}),
      ...(action === "REVISE" ? { version: { increment: 1 }, approverId: null, approvedAt: null, potencyVerified: false, reviewDue: null } : {}),
    },
  });
  if (!res.count) return { error: tr("healthLibrary.formulaAdmin.changed") };
  await audit(s, `FORMULA_${action}`, "HealthFormula", id, { from: f.status, to, ...(note ? { note } : {}), ...(action === "APPROVE" ? { potencyVerified: fd.get("potencyVerified") === "on" } : {}) });
  if (action === "WITHDRAW" && f.status === "APPROVED") await (await import("@/lib/security-alerts")).securityAlert("library formula withdrawn", `${s.name} withdrew formula ${f.code} (${f.name}). Reason: ${note}`);
  await refresh(f.conditionId, id);
  return { message: tr("healthLibrary.formulaAdmin.done", { action: tr(`healthLibrary.formulaAction.${action}`) }) };
}

/** Switch an approved formula off (or back on) at once, with a reason. Approvers and publishers. */
export async function setFormulaEnabled(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("admin:access");
  const tr = await getT();
  if (!can(s.role, "formulas:approve") && !can(s.role, "content:publish")) return { error: tr("healthLibrary.admin.noPermission") };
  const reason = str(fd, "reason").slice(0, 500);
  if (reason.length < 3) return { error: tr("healthLibrary.admin.reasonRequired") };
  const f = await db.healthFormula.findUnique({ where: { id: str(fd, "id") } });
  if (!f) return { error: tr("healthLibrary.formulaAdmin.notFound") };
  const enabled = str(fd, "enabled") === "1";
  if (enabled && f.status !== "APPROVED") return { error: tr("healthLibrary.formulaAdmin.enableApprovedOnly") };
  await db.healthFormula.update({ where: { id: f.id }, data: { enabled } });
  await audit(s, enabled ? "FORMULA_ENABLED" : "FORMULA_DISABLED", "HealthFormula", f.id, { reason });
  await refresh(f.conditionId, f.id);
  return { message: tr(enabled ? "healthLibrary.formulaAdmin.enabled" : "healthLibrary.formulaAdmin.disabled") };
}
