import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/auth";
import { can, canEditItem } from "@/lib/rbac";
import { ActionForm } from "@/components/action-form";
import { Badge, Notice, PageHeader } from "@/components/ui";
import { ContentHistory } from "@/components/content-history";
import { StepUpNotice } from "@/components/step-up-notice";
import { FormulaForm } from "@/components/health-library/formula-form";
import { FormulaDetails, FormulaSafety } from "@/components/health-library/formulas";
import { formulaTransition, setFormulaEnabled } from "@/app/actions/formulas";
import { FORMULA_ACTIONS, FORMULA_EDITABLE, FORMULA_NOTE_REQUIRED, FORMULA_STATUS_BADGE, FORMULA_STATUS_LABELS, approvalProblems, formulaProblems, needsSafetyChecks, type FormulaAction } from "@/lib/health-library";
import { translateProblem } from "@/lib/content-problems-i18n";
import { fmtDateTime } from "@/lib/format";
import { LOCALES } from "@/i18n/config";
import { getLocale, getT } from "@/i18n/server";

/** One formula: its review workflow (practitioner approval, never the author), switch on/off, history and preview. */
export default async function FormulaAdmin({ params }: { params: Promise<{ id: string }> }) {
  const s = await requireAnyPermission(["content:edit", "formulas:approve", "content:review"]);
  const [{ id }, t, locale] = await Promise.all([params, getT(), getLocale()]);
  const f = await db.healthFormula.findUnique({ where: { id } });
  if (!f) notFound();
  const [condition, people, conditions] = await Promise.all([
    db.healthCondition.findUnique({ where: { id: f.conditionId }, select: { id: true, name: true } }),
    db.user.findMany({ where: { id: { in: [f.authorId, f.approverId].filter((x): x is string => !!x) } }, select: { id: true, name: true } }),
    db.healthCondition.findMany({ where: { status: { not: "WITHDRAWN" } }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  const nameOf = (uid: string | null) => people.find((u) => u.id === uid)?.name ?? "—";
  const problems = f.status === "IN_REVIEW" ? approvalProblems(f) : formulaProblems(f);
  const allowed = (Object.keys(FORMULA_ACTIONS) as FormulaAction[]).filter((a) => FORMULA_ACTIONS[a].from.includes(f.status) && can(s.role, FORMULA_ACTIONS[a].perm) && !(a === "APPROVE" && f.authorId === s.uid));
  const editable = FORMULA_EDITABLE.includes(f.status) && can(s.role, "content:edit") && canEditItem(s.role, s.uid, f.authorId);
  const switcher = f.status === "APPROVED" && (can(s.role, "formulas:approve") || can(s.role, "content:publish"));
  const label = (st: string) => t.label("healthLibrary.formulaStatus", st, FORMULA_STATUS_LABELS[st] ?? st);
  return (
    <div className="space-y-6">
      <PageHeader title={`${f.code} · ${f.name}`} sub={t("healthLibrary.formulaAdmin.byline", { version: f.version, author: nameOf(f.authorId), approver: nameOf(f.approverId) })}
        actions={<Link href="/admin/health-library/formulas" className="btn-outline">{t("healthLibrary.formulaAdmin.all")}</Link>} />
      <StepUpNotice t={t} s={s} next={`/admin/health-library/formulas/${f.id}`} />
      <div className="card space-y-3" data-testid="formula-workflow">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="section-title">{t("adminContent.common.review")}</h2>
          <Badge s={FORMULA_STATUS_BADGE[f.status] ?? "PENDING"} text={label(f.status)} />
          {!f.enabled && <span className="text-sm font-medium text-red-700" data-testid="formula-off">{t("healthLibrary.admin.switchedOff")}</span>}
          {f.approvedAt && <span className="text-xs text-charcoal-500">{t("healthLibrary.formulaAdmin.approvedAt", { at: fmtDateTime(f.approvedAt, LOCALES[locale].intl) })}</span>}
          {condition && <Link className="text-sm underline" href={`/admin/conditions/${condition.id}`}>{condition.name}</Link>}
        </div>
        {needsSafetyChecks(f.ingredients) && <Notice tone="warn">{t("healthLibrary.formulaAdmin.mineralWarning")}</Notice>}
        {f.reviewNote && <p className="text-sm text-charcoal-700">{t("adminContent.common.reviewerNote", { note: f.reviewNote })}</p>}
        {problems.length > 0 && f.status !== "WITHDRAWN" && f.status !== "APPROVED" && <Notice tone="warn"><b>{t("adminContent.common.mustFix")}</b><ul className="mt-1 list-disc pl-5">{problems.map((x) => <li key={x}>{translateProblem(t, x)}</li>)}</ul></Notice>}
        {f.status === "IN_REVIEW" && f.authorId === s.uid && <p className="text-sm text-charcoal-500">{t("healthLibrary.formulaAdmin.ownFormula")}</p>}
        <div className="flex flex-wrap gap-4">
          {allowed.map((a) => (
            <ActionForm key={a} action={formulaTransition} submit={t(`healthLibrary.formulaAction.${a}`)} submitClass={FORMULA_NOTE_REQUIRED.includes(a) ? "btn-outline text-red-700" : "btn-primary"} className="space-y-2 rounded-lg border border-ivory-200 p-3" id={`formula-${a.toLowerCase()}`}>
              <input type="hidden" name="id" value={f.id} /><input type="hidden" name="action" value={a} />
              {a === "APPROVE" && f.potency && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="potencyVerified" /> {t("healthLibrary.formulaAdmin.potencyVerified", { potency: f.potency })}</label>}
              {(FORMULA_NOTE_REQUIRED.includes(a) || a === "APPROVE") && <textarea className="textarea text-sm" name="note" rows={2} required={FORMULA_NOTE_REQUIRED.includes(a)} minLength={FORMULA_NOTE_REQUIRED.includes(a) ? 3 : undefined} placeholder={FORMULA_NOTE_REQUIRED.includes(a) ? t("adminContent.common.reasonRequired") : t("adminContent.common.reviewNoteOptional")} />}
            </ActionForm>
          ))}
          {switcher && (
            <ActionForm action={setFormulaEnabled} submit={f.enabled ? t("healthLibrary.formulaAdmin.switchOff") : t("healthLibrary.formulaAdmin.switchOn")} submitClass={f.enabled ? "btn-outline text-red-700" : "btn-primary"} className="space-y-2 rounded-lg border border-ivory-200 p-3" id="formula-switch">
              <input type="hidden" name="id" value={f.id} /><input type="hidden" name="enabled" value={f.enabled ? "0" : "1"} />
              <textarea className="textarea text-sm" name="reason" rows={2} required minLength={3} placeholder={t("adminContent.common.reasonRequired")} />
            </ActionForm>
          )}
        </div>
      </div>
      {editable ? <div className="card"><FormulaForm f={f} conditions={conditions} /></div> : (
        <div className="card space-y-4" data-testid="formula-preview">
          <p className="text-sm text-charcoal-500">{t("healthLibrary.formulaAdmin.preview")}</p>
          <FormulaDetails formulas={[f]} />
          <FormulaSafety formulas={[f]} />
          {f.safetyChecks && <div className="text-sm"><b>{t("healthLibrary.formulaForm.safetyChecks")}</b><p className="whitespace-pre-line">{f.safetyChecks}</p></div>}
          {f.sources && <div className="text-xs text-charcoal-600"><b>{t("adminContent.common.sources")}</b><p className="whitespace-pre-line">{f.sources}</p></div>}
        </div>
      )}
      <ContentHistory entity="HealthFormula" id={f.id} show={can(s.role, "audit:view") || can(s.role, "content:review") || can(s.role, "formulas:approve")} />
    </div>
  );
}
