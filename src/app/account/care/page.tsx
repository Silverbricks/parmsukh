import Link from "next/link";
import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { unseal } from "@/lib/clinical-access";
import { CLOSED_PLAN_STATUSES, CURRENT_PLAN_STATUSES, improvementSummary, followUpOverdue, planChain, type RecommendationBody } from "@/lib/clinical-rules";
import type { EntryBody, PlanBody } from "@/lib/clinical-record";
import { healthDataReady, openText } from "@/lib/secure-data";
import { Badge, Empty, Notice, PageHeader } from "@/components/ui";
import { CareDocuments } from "@/components/care-documents";
import { fmtDate, fmtDateTime, istNow } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export const dynamic = "force-dynamic";

/**
 * The patient's own care record: practitioners, consultation history (no clinical notes), recommendations the
 * practitioner chose to share, the active treatment plan, follow-ups, improvement, documents, and who opened the record.
 */
export default async function MyCare() {
  const { session, patient } = await requirePatient();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const today = istNow().date;
  const pid = patient.id;
  const [assignments, bookings, consultations, recs, plans, followUps, entries, docs, access] = await Promise.all([
    db.patientCareAssignment.findMany({ where: { patientId: pid, active: true }, select: { doctorId: true } }),
    db.appointment.findMany({ where: { patientId: pid, status: { not: "CANCELLED" } }, select: { doctorId: true }, distinct: ["doctorId"] }),
    db.careConsultation.findMany({ where: { patientId: pid, status: { in: ["SCHEDULED", "IN_PROGRESS", "COMPLETED"] } }, orderBy: [{ date: "desc" }], select: { id: true, number: true, date: true, mode: true, status: true, doctorId: true } }),
    db.carePrescription.findMany({ where: { patientId: pid, status: "ISSUED", shared: true }, orderBy: [{ issuedAt: "desc" }] }),
    db.treatmentPlan.findMany({ where: { patientId: pid }, orderBy: { createdAt: "desc" } }),
    db.careFollowUp.findMany({ where: { patientId: pid, status: { not: "CANCELLED" } }, orderBy: { dueDate: "desc" }, take: 30 }),
    db.caseEntry.findMany({ where: { patientId: pid, kind: "IMPROVEMENT" }, select: { bodyEnc: true, createdAt: true } }),
    db.careDocument.findMany({ where: { patientId: pid }, orderBy: { createdAt: "desc" } }),
    db.auditLog.findMany({ where: { entity: "Patient", entityId: pid, action: { in: ["CLINICAL_VIEW", "CLINICAL_DOCUMENT_VIEW", "CLINICAL_BREAK_GLASS"] } }, include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 50 }),
  ]);
  const doctorIds = [...new Set([...assignments.map((a) => a.doctorId), ...bookings.map((b) => b.doctorId), ...consultations.map((c) => c.doctorId), ...recs.map((r) => r.doctorId), ...plans.map((p) => p.doctorId)])];
  const doctors = await db.doctor.findMany({ where: { id: { in: doctorIds } }, select: { id: true, slug: true, category: true, user: { select: { name: true } } } });
  const name = new Map(doctors.map((d) => [d.id, d.user.name]));
  const ready = healthDataReady();
  const improvement = ready ? improvementSummary(entries.map((e) => ({ level: unseal<EntryBody>(e.bodyEnc)?.level ?? "", at: e.createdAt }))) : null;
  await audit(session, "PATIENT_CARE_VIEW", "Patient", pid);
  const L = (prefix: string, code: string) => t.label(prefix, code, code);
  // Treatment plans (owner decision 13 Dec 2026): the current plan with its history of changes, then earlier plans.
  // Read-only here: only the treating practitioner can change a plan, and every change is audited.
  const current = plans.filter((p) => CURRENT_PLAN_STATUSES.includes(p.status));
  const previous = plans.filter((p) => CLOSED_PLAN_STATUSES.includes(p.status));
  const open = (enc: string) => (enc && ready ? openText(enc) ?? "" : "");
  const planCard = (p: (typeof plans)[number], kind: "current" | "previous") => {
    const b = ready ? unseal<PlanBody>(p.bodyEnc) : null;
    const chain = planChain(p, plans);
    const started = chain[chain.length - 1].createdAt;
    const changes = chain.filter((v) => v.changeReasonEnc).map((v) => ({ id: v.id, version: v.version, at: v.createdAt, reason: open(v.changeReasonEnc) }));
    return (
      <div key={p.id} className="mt-2 space-y-1 rounded-lg border border-ivory-200 p-3 text-sm" data-testid={kind === "current" ? "plan-current" : "plan-previous"}>
        <div className="flex flex-wrap items-center gap-2">
          <Badge s={p.status === "ACTIVE" ? "CONFIRMED" : p.status === "PAUSED" ? "PENDING" : "CANCELLED"} text={L("clinical.plan.status", p.status)} />
          <span className="text-xs text-charcoal-500">{t("clinical.portal.planBy", { name: name.get(p.doctorId) ?? "—" })} · {t("clinical.portal.planStarted", { date: fmtDate(started, intl) })} · {t("clinical.record.version", { n: String(p.version) })} · {t("clinical.portal.planUpdated", { date: fmtDate(p.statusChangedAt ?? p.createdAt, intl) })}</span>
        </div>
        {b?.reviewDate && <p data-testid="plan-review-date"><span className="label">{t("clinical.plan.reviewDate")}</span>{fmtDate(b.reviewDate, intl)}</p>}
        {kind === "current" && b && (["goals", "therapies", "diet", "lifestyle"] as const).filter((k) => b[k]).map((k) => <p key={k} className="whitespace-pre-line"><span className="label">{t(`clinical.plan.${k}`)}</span>{b[k]}</p>)}
        {kind === "previous" && b?.goals && <p className="whitespace-pre-line"><span className="label">{t("clinical.plan.goals")}</span>{b.goals}</p>}
        {p.statusReasonEnc && <p className="text-xs text-charcoal-600">{t("clinical.plan.statusChange", { status: L("clinical.plan.status", p.status) })}: {open(p.statusReasonEnc)}</p>}
        {changes.length > 0 && (
          <details className="text-xs" data-testid="plan-changes"><summary className="cursor-pointer">{t("clinical.portal.planChanges", { n: String(changes.length) })}</summary>
            <ul className="mt-1 space-y-1">{changes.map((c) => <li key={c.id}>{fmtDate(c.at, intl)} · {t("clinical.record.version", { n: String(c.version) })}: {c.reason}</li>)}</ul>
          </details>
        )}
      </div>
    );
  };
  return (
    <div className="space-y-6">
      <PageHeader title={t("clinical.portal.title")} sub={t("clinical.portal.sub")} actions={<Link href="/account/privacy" className="btn-outline">{t("clinical.portal.consentLink")}</Link>} />
      <Notice>{t("clinical.portal.disclaimer")}</Notice>

      <div className="card" data-testid="care-team">
        <h2 className="section-title">{t("clinical.portal.team")}</h2>
        {doctors.length ? (
          <ul className="mt-2 flex flex-wrap gap-3 text-sm">{doctors.map((d) => <li key={d.id}><Link className="text-forest-700 underline" href={`/practitioners/${d.slug}`}>{d.user.name}</Link>{assignments.some((a) => a.doctorId === d.id) && <Badge s="ACTIVE" text={t("clinical.record.careWith")} />}</li>)}</ul>
        ) : <p className="mt-2 text-sm text-charcoal-600">{t("clinical.portal.noTeam")} <Link className="text-forest-700 underline" href="/find-care/practitioners">{t("clinical.portal.findOne")}</Link></p>}
      </div>

      <div className="card space-y-3" data-testid="shared-recommendations">
        <h2 className="section-title">{t("clinical.portal.recommendations")}</h2>
        {recs.length && ready ? recs.map((r) => {
          const b = unseal<RecommendationBody>(r.bodyEnc);
          return (
            <div key={r.id} className="rounded-lg border border-ivory-200 p-3 text-sm">
              <div className="flex flex-wrap items-center gap-2"><b>{L("clinical.rec.kind", r.kind)}</b>{r.system && <span>({L("clinical.rec.systemName", r.system)})</span>}<span className="text-xs text-charcoal-500">{r.number} v{r.version} · {name.get(r.doctorId)} · {fmtDate(r.issuedAt ?? r.createdAt, intl)}</span></div>
              {b?.items.length ? <ul className="mt-1 list-disc pl-5">{b.items.map((i, n) => <li key={n}>{[i.name, i.potency, i.dose, i.frequency, i.duration].filter(Boolean).join(" · ")}</li>)}</ul> : null}
              {b?.instructions && <p className="mt-1 whitespace-pre-line"><span className="label">{t("clinical.rec.instructions")}</span>{b.instructions}</p>}
              {b?.precautions && <p className="mt-1 whitespace-pre-line"><span className="label">{t("clinical.rec.precautions")}</span>{b.precautions}</p>}
              {b?.reviewDate && <p className="mt-1 text-xs text-charcoal-500">{t("clinical.rec.reviewDate")}: {fmtDate(b.reviewDate, intl)}</p>}
            </div>
          );
        }) : <Empty>{t("clinical.portal.noRecommendations")}</Empty>}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="card" data-testid="my-plan">
          <h2 className="section-title">{t("clinical.portal.plan")}</h2>
          {current.length && ready ? current.map((p) => planCard(p, "current")) : <p className="mt-2 text-sm text-charcoal-500">{t("clinical.record.none")}</p>}
          <p className="mt-2 text-xs text-charcoal-500">{t("clinical.portal.planReadOnly")}</p>
          {previous.length > 0 && ready && (
            <details className="mt-3" data-testid="plan-history"><summary className="cursor-pointer text-sm font-medium">{t("clinical.portal.previousPlans", { n: String(previous.length) })}</summary>
              {previous.map((p) => planCard(p, "previous"))}
            </details>
          )}
          {improvement && <p className="mt-3 text-sm" data-testid="my-improvement">{t("clinical.improvement.compare", { first: L("clinical.entry.level", improvement.first), latest: L("clinical.entry.level", improvement.latest), count: String(improvement.count) })}</p>}
        </div>
        <div className="card" data-testid="my-followups">
          <h2 className="section-title">{t("clinical.portal.followUps")}</h2>
          {followUps.length ? <ul className="mt-2 space-y-1 text-sm">{followUps.map((f) => (
            <li key={f.id}>{fmtDate(f.dueDate, intl)} · {L("clinical.fu.status", f.status)}{followUpOverdue(f, today) ? ` · ${t("clinical.fu.overdue")}` : ""}{f.purposeEnc && ready ? ` · ${openText(f.purposeEnc) ?? ""}` : ""}</li>
          ))}</ul> : <p className="mt-2 text-sm text-charcoal-500">{t("clinical.record.none")}</p>}
        </div>
      </div>

      <div className="card overflow-x-auto" data-testid="my-consultations">
        <h2 className="section-title">{t("clinical.portal.consultations")}</h2>
        {consultations.length ? (
          <table className="table mt-2"><tbody>{consultations.map((c) => (
            <tr key={c.id}><td>{fmtDate(c.date, intl)}</td><td>{c.number}</td><td>{name.get(c.doctorId)}</td><td>{L("clinical.consult.mode", c.mode)}</td><td><Badge s={c.status} text={L("clinical.consult.status", c.status)} /></td></tr>
          ))}</tbody></table>
        ) : <p className="mt-2 text-sm text-charcoal-500">{t("clinical.record.none")}</p>}
      </div>

      <section className="space-y-2" data-testid="my-documents">
        <h2 className="section-title">{t("clinical.portal.documents")}</h2>
        <CareDocuments t={t} intl={intl} upload={ready} docs={docs.map((d) => ({ id: d.id, category: d.category, title: (ready && openText(d.titleEnc)) || "—", version: d.version, replaced: d.replaced, createdAt: d.createdAt, byPatient: !d.doctorId, by: d.doctorId ? name.get(d.doctorId) ?? "" : "", sizeBytes: d.sizeBytes }))} />
      </section>

      <div className="card overflow-x-auto" data-testid="record-access">
        <h2 className="section-title">{t("clinical.portal.access")}</h2>
        <p className="mt-1 text-xs text-charcoal-500">{t("clinical.portal.accessNote")}</p>
        {access.length ? (
          <table className="table mt-2"><tbody>{access.map((a) => (
            <tr key={a.id}><td>{fmtDateTime(a.createdAt, intl)}</td><td>{a.user?.name ?? "—"}</td><td>{t.label("registry.auditAction", a.action, a.action)}</td></tr>
          ))}</tbody></table>
        ) : <p className="mt-2 text-sm text-charcoal-500">{t("clinical.portal.noAccess")}</p>}
      </div>
    </div>
  );
}
