import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { Area, Badge, Empty, Field, Notice, SafetyAlerts, Select } from "@/components/ui";
import {
  addCaseEntry, addFollowUp, setTreatmentPlanStatus, moveConsultation, moveFollowUp, recommendationAction, saveConsultationNotes, saveRecommendation,
  saveTreatmentPlan, startConsultation,
} from "@/app/actions/clinical";
import {
  CASE_ENTRY_KINDS, CURRENT_PLAN_STATUSES, PLAN_STATUS_MOVES, IMPROVEMENT_LEVELS, RECOMMENDATION_KINDS, REMEDY_SYSTEMS, canMoveConsultation, canMoveFollowUp, consultationEditable, followUpOverdue,
} from "@/lib/clinical-rules";
import type { ClinicalRecord } from "@/lib/clinical-record";
import { SAFETY_RULES } from "@/lib/safety";
import { age, fmtDate, fmtDateTime } from "@/lib/format";
import type { T } from "@/i18n/format";
import { CareDocuments } from "@/components/care-documents";

export const CLINICAL_TABS = ["overview", "history", "consultations", "recommendations", "plans", "followUps", "documents", "timeline"] as const;
export type ClinicalTab = (typeof CLINICAL_TABS)[number];

type Props = {
  record: ClinicalRecord;
  tab: ClinicalTab;
  /** Link to this record with a tab selected. */
  href: (tab: ClinicalTab) => string;
  /** Permissions the viewer holds now (empty for break-glass: read-only). */
  perms: string[];
  /** The practitioner's systems (remedy prescriptions are limited to these). */
  systems: string[];
  writable: boolean;
  /** Break-glass: show every part read-only. */
  readAll?: boolean;
  appointments: { id: string; date: string; time: string }[];
  t: T; intl: string; today: string;
};

/** One patient's clinical record. Server component: everything shown was already filtered by loadClinicalRecord. */
export function ClinicalRecordView({ record: r, tab, href, perms, systems, writable, readAll = false, appointments, t, intl, today }: Props) {
  const has = (p: string) => perms.includes(p);
  const hiddenCount = Object.values(r.hidden).reduce((a, b) => a + b, 0);
  const care = r.assignments.find((a) => a.active);
  const pid = r.patient.id;
  const hiddenId = <input type="hidden" name="patientId" value={pid} />;
  const L = (prefix: string, code: string) => t.label(prefix, code, code);
  return (
    <div className="space-y-6">
      <div className="card flex flex-wrap items-center justify-between gap-3" data-testid="clinical-patient">
        <div>
          <h1 className="font-serif text-2xl text-forest-800">{`${r.patient.firstName} ${r.patient.lastName}`.trim()}</h1>
          <p className="text-sm text-charcoal-600">
            {r.patient.patientCode}
            {r.patient.dob ? ` · ${t("clinical.record.age")} ${age(r.patient.dob)}` : ""}
            {` · ${t("clinical.record.careWith")}: ${care ? care.doctor : t("clinical.record.notAssigned")}`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs" data-testid="consent-badges">
          <Badge s={r.consents.treatment.current ? "ACTIVE" : "DISABLED"} text={`${t("clinical.list.consent")}: ${r.consents.treatment.current ? t("clinical.admin.status.yes") : t("clinical.admin.status.no")}`} />
          <Badge s={r.consents.sharing.granted ? "ACTIVE" : "GUEST"} text={`${t("clinical.consent.RECORD_SHARING.title")}: ${r.consents.sharing.granted ? t("clinical.admin.status.yes") : t("clinical.admin.status.no")}`} />
        </div>
      </div>
      {!r.consents.treatment.current && <Notice tone="warn"><span data-testid="consent-missing">{t("clinical.record.consentMissing")}</span></Notice>}
      {hiddenCount > 0 && <Notice><span data-testid="sharing-hidden">{t("clinical.record.sharingOff", { count: String(hiddenCount) })}</span></Notice>}

      <nav className="flex flex-wrap gap-2 border-b border-ivory-200 pb-3 text-sm" aria-label={t("clinical.timeline.title")}>
        {CLINICAL_TABS.map((k) => <Link key={k} href={href(k)} className={k === tab ? "btn-primary" : "btn-outline"} aria-current={k === tab ? "page" : undefined}>{t(`clinical.tab.${k}`)}</Link>)}
      </nav>

      {tab === "overview" && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="card" data-testid="improvement">
            <h2 className="section-title">{t("clinical.improvement.title")}</h2>
            {r.improvement
              ? <p className="mt-2 text-sm">{t("clinical.improvement.compare", { first: L("clinical.entry.level", r.improvement.first), latest: L("clinical.entry.level", r.improvement.latest), count: String(r.improvement.count) })}</p>
              : <p className="mt-2 text-sm text-charcoal-500">{t("clinical.improvement.none")}</p>}
            <p className="mt-2 text-xs text-charcoal-500">{t("clinical.improvement.note")}</p>
          </div>
          <div className="card">
            <h2 className="section-title">{t("clinical.plan.title")}</h2>
            {(() => {
              const p = r.plans.find((x) => CURRENT_PLAN_STATUSES.includes(x.status));
              return p?.body ? <p className="mt-2 whitespace-pre-line text-sm">{p.body.goals}</p> : <p className="mt-2 text-sm text-charcoal-500">{t("clinical.record.none")}</p>;
            })()}
          </div>
          <div className="card">
            <h2 className="section-title">{t("clinical.tab.followUps")}</h2>
            <ul className="mt-2 space-y-1 text-sm">
              {r.followUps.filter((f) => f.status === "DUE" || f.status === "BOOKED").slice(0, 5).map((f) => (
                <li key={f.id}>{fmtDate(f.dueDate, intl)} · {L("clinical.fu.status", f.status)}{followUpOverdue(f, today) ? ` · ${t("clinical.fu.overdue")}` : ""}</li>
              ))}
            </ul>
          </div>
          <div className="card">
            <h2 className="section-title">{t("clinical.tab.consultations")}</h2>
            <ul className="mt-2 space-y-1 text-sm">
              {r.consultations.slice(0, 5).map((c) => <li key={c.id}>{fmtDate(c.date, intl)} · {c.number} · {L("clinical.consult.status", c.status)}</li>)}
            </ul>
          </div>
        </div>
      )}

      {tab === "history" && (
        <div className="space-y-4">
          {writable && has("CASE_HISTORY") && (
            <div className="card" data-testid="add-entry">
              <h2 className="section-title">{t("clinical.entry.add")}</h2>
              <ActionForm action={addCaseEntry} submit={t("clinical.entry.add")} resetOnSuccess>
                {hiddenId}
                <div className="grid gap-3 md:grid-cols-2">
                  <Select label={t("clinical.entry.type")} name="kind" required options={CASE_ENTRY_KINDS.map((k) => [k, L("clinical.entry.kind", k)] as [string, string])} defaultValue="NOTE" />
                  <Select label={t("clinical.entry.levelLabel")} name="level" options={IMPROVEMENT_LEVELS.map((k) => [k, L("clinical.entry.level", k)] as [string, string])} />
                </div>
                <Area label={t("clinical.entry.text")} name="text" rows={4} />
                <Select label={t("clinical.entry.chooseCorrect")} name="supersedesId" options={r.caseEntries.filter((e) => e.doctorId === r.me).map((e) => [e.id, `${fmtDateTime(e.createdAt, intl)} · ${(e.body?.text ?? "").slice(0, 40)}`] as [string, string])} />
              </ActionForm>
            </div>
          )}
          {r.caseEntries.length ? (
            <ul className="space-y-3" data-testid="case-entries">
              {r.caseEntries.map((e) => {
                const corrected = r.caseEntries.some((x) => x.supersedesId === e.id);
                return (
                  <li key={e.id} className={`card ${corrected ? "opacity-60" : ""}`}>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-charcoal-500">
                      <Badge s={e.kind} text={L("clinical.entry.kind", e.kind)} /> {fmtDateTime(e.createdAt, intl)} · {t("clinical.record.by", { name: e.by })}
                      {corrected && <span>· {t("clinical.entry.superseded")}</span>}
                    </div>
                    {e.body?.level && <p className="mt-1 text-sm font-medium">{L("clinical.entry.level", e.body.level)}</p>}
                    {e.body?.text && <p className="mt-1 whitespace-pre-line text-sm">{e.body.text}</p>}
                  </li>
                );
              })}
            </ul>
          ) : <Empty>{t("clinical.record.none")}</Empty>}
        </div>
      )}

      {tab === "consultations" && (
        <div className="space-y-4">
          {writable && has("CONSULTATION_NOTES") && (
            <div className="card" data-testid="start-consultation">
              <h2 className="section-title">{t("clinical.consult.start")}</h2>
              <ActionForm action={startConsultation} submit={t("clinical.consult.start")}>
                {hiddenId}
                <div className="grid gap-3 md:grid-cols-4">
                  <Field label={t("clinical.consult.date")} name="date" type="date" defaultValue={today} />
                  <Field label={t("clinical.consult.time")} name="time" type="time" />
                  <Select label={t("clinical.consult.modeLabel")} name="mode" required defaultValue="IN_PERSON" options={["IN_PERSON", "ONLINE", "PHONE"].map((m) => [m, L("clinical.consult.mode", m)] as [string, string])} />
                  <Select label={t("clinical.consult.appointment")} name="appointmentId" options={appointments.map((a) => [a.id, `${fmtDate(a.date, intl)} ${a.time}`] as [string, string])} />
                </div>
              </ActionForm>
            </div>
          )}
          {r.consultations.length ? r.consultations.map((c) => {
            const mine = c.doctorId === r.me;
            const open = writable && mine && has("CONSULTATION_NOTES");
            return (
              <div key={c.id} className="card space-y-3" data-testid={`consultation-${c.number}`}>
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <b>{c.number}</b> · {fmtDate(c.date, intl)} {c.time} · {L("clinical.consult.mode", c.mode)} · <Badge s={c.status} text={L("clinical.consult.status", c.status)} /> · <span className="text-xs text-charcoal-500">{t("clinical.record.by", { name: c.by })}</span>
                </div>
                {c.flags.length > 0 && (<div data-testid="consultation-flags"><p className="text-sm font-semibold text-red-800">{t("clinical.consult.flagsTitle")}</p><SafetyAlerts rules={c.flags} audience="doctor" t={t} /></div>)}
                {open && consultationEditable(c.status) ? (
                  <ActionForm action={saveConsultationNotes} submit={t("clinical.consult.save")}>
                    {hiddenId}<input type="hidden" name="id" value={c.id} />
                    <Area label={t("clinical.consult.complaint")} name="complaint" defaultValue={c.notes?.complaint} rows={2} />
                    <Area label={t("clinical.consult.subjective")} name="subjective" defaultValue={c.notes?.subjective} />
                    <Area label={t("clinical.consult.objective")} name="objective" defaultValue={c.notes?.objective} />
                    <Area label={t("clinical.consult.assessment")} name="assessment" defaultValue={c.notes?.assessment} />
                    <Area label={t("clinical.consult.plan")} name="plan" defaultValue={c.notes?.plan} />
                    <details className="rounded-lg border border-ivory-200 p-3 text-sm">
                      <summary className="cursor-pointer font-medium">{t("clinical.consult.flagChecks")}</summary>
                      <div className="mt-2 grid gap-1 md:grid-cols-2">
                        {SAFETY_RULES.map((rule) => <label key={rule.id} className="flex items-start gap-2"><input type="checkbox" name="flag" value={rule.id} defaultChecked={c.flags.includes(rule.id)} className="mt-1" /> {t.label("guidance", `rule.${rule.id}.title`, rule.title)}</label>)}
                      </div>
                    </details>
                  </ActionForm>
                ) : c.notes && (
                  <dl className="grid gap-2 text-sm md:grid-cols-2">
                    {(["complaint", "subjective", "objective", "assessment", "plan"] as const).filter((k) => c.notes![k]).map((k) => (
                      <div key={k}><dt className="label">{t(`clinical.consult.${k}`)}</dt><dd className="whitespace-pre-line">{c.notes![k]}</dd></div>
                    ))}
                  </dl>
                )}
                {open && (["IN_PROGRESS", "COMPLETED", "NO_SHOW", "CANCELLED"] as const).some((to) => canMoveConsultation(c.status, to)) && (
                  <ActionForm action={moveConsultation} submit={t("clinical.consult.update")} className="flex flex-wrap items-end gap-3" submitClass="btn-outline">
                    {hiddenId}<input type="hidden" name="id" value={c.id} />
                    <Select label={t("clinical.fu.to")} name="to" required options={(["IN_PROGRESS", "COMPLETED", "NO_SHOW", "CANCELLED"] as const).filter((to) => canMoveConsultation(c.status, to)).map((to) => [to, L("clinical.consult.move", to)] as [string, string])} />
                  </ActionForm>
                )}
              </div>
            );
          }) : <Empty>{t("clinical.record.none")}</Empty>}
        </div>
      )}

      {tab === "recommendations" && (
        <div className="space-y-4">
          {writable && (() => {
            const kinds = Object.keys(RECOMMENDATION_KINDS).filter((k) => has(RECOMMENDATION_KINDS[k]));
            if (!kinds.length) return <Notice>{t("clinical.rec.notAllowed")}</Notice>;
            const remedySystems = REMEDY_SYSTEMS.filter((s) => systems.includes(s));
            return (
              <div className="card" data-testid="new-recommendation">
                <h2 className="section-title">{t("clinical.rec.new")}</h2>
                <ActionForm action={saveRecommendation} submit={t("clinical.rec.saveDraft")} resetOnSuccess>
                  {hiddenId}
                  <div className="grid gap-3 md:grid-cols-3">
                    <Select label={t("clinical.rec.kindLabel")} name="kind" required options={kinds.map((k) => [k, L("clinical.rec.kind", k)] as [string, string])} />
                    {kinds.includes("REMEDY_PRESCRIPTION") && <Select label={t("clinical.rec.system")} name="system" options={remedySystems.map((s) => [s, L("clinical.rec.systemName", s)] as [string, string])} />}
                    <Select label={t("clinical.tab.consultations")} name="consultationId" options={r.consultations.filter((c) => c.doctorId === r.me).map((c) => [c.id, `${c.number} · ${fmtDate(c.date, intl)}`] as [string, string])} />
                  </div>
                  {[1, 2, 3].map((n) => (
                    <fieldset key={n} className="grid gap-2 md:grid-cols-5">
                      <legend className="sr-only">{t("clinical.rec.item", { n: String(n) })}</legend>
                      <Field label={`${t("clinical.rec.itemName")} ${n}`} name="itemName" />
                      <Field label={t("clinical.rec.potency")} name="itemPotency" />
                      <Field label={t("clinical.rec.dose")} name="itemDose" />
                      <Field label={t("clinical.rec.frequency")} name="itemFrequency" />
                      <Field label={t("clinical.rec.duration")} name="itemDuration" />
                    </fieldset>
                  ))}
                  <Area label={t("clinical.rec.instructions")} name="instructions" />
                  <Area label={t("clinical.rec.precautions")} name="precautions" rows={2} />
                  <Field label={t("clinical.rec.reviewDate")} name="reviewDate" type="date" className="max-w-xs" />
                </ActionForm>
              </div>
            );
          })()}
          {r.recommendations.length ? r.recommendations.map((x) => {
            const mine = writable && x.doctorId === r.me && has(RECOMMENDATION_KINDS[x.kind] ?? "");
            return (
              <div key={x.id} className="card space-y-2" data-testid={`rec-${x.number}-v${x.version}`}>
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <b>{x.number}</b> · {t("clinical.record.version", { n: String(x.version) })} · {L("clinical.rec.kind", x.kind)}{x.system ? ` (${L("clinical.rec.systemName", x.system)})` : ""} · <Badge s={x.status} text={L("clinical.rec.status", x.status)} />
                  {x.shared && <span className="text-xs text-forest-700">· {t("clinical.rec.shared")}</span>}
                  <span className="text-xs text-charcoal-500">· {t("clinical.record.by", { name: x.by })} · {fmtDateTime(x.createdAt, intl)}</span>
                </div>
                {x.body && (
                  <>
                    {x.body.items.length > 0 && <ul className="list-disc pl-5 text-sm">{x.body.items.map((i, n) => <li key={n}>{[i.name, i.potency, i.dose, i.frequency, i.duration].filter(Boolean).join(" · ")}</li>)}</ul>}
                    {x.body.instructions && <p className="whitespace-pre-line text-sm"><span className="label">{t("clinical.rec.instructions")}</span>{x.body.instructions}</p>}
                    {x.body.precautions && <p className="whitespace-pre-line text-sm"><span className="label">{t("clinical.rec.precautions")}</span>{x.body.precautions}</p>}
                    {x.body.reviewDate && <p className="text-xs text-charcoal-500">{t("clinical.rec.reviewDate")}: {fmtDate(x.body.reviewDate, intl)}</p>}
                  </>
                )}
                {x.amendReason && <p className="text-xs text-charcoal-600">{t("clinical.record.reason")}: {x.amendReason}</p>}
                {mine && x.status === "DRAFT" && (
                  <ActionForm action={recommendationAction} submit={t("clinical.rec.issue")} className="flex flex-wrap items-center gap-3">
                    {hiddenId}<input type="hidden" name="id" value={x.id} /><input type="hidden" name="action" value="ISSUE" />
                    <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="share" /> {t("clinical.rec.share")}</label>
                  </ActionForm>
                )}
                {mine && x.status === "ISSUED" && (
                  <div className="grid gap-3 md:grid-cols-2">
                    <details className="rounded-lg border border-ivory-200 p-3">
                      <summary className="cursor-pointer text-sm font-medium">{t("clinical.rec.amend")}</summary>
                      <ActionForm action={saveRecommendation} submit={t("clinical.rec.amend")} className="mt-2 space-y-3">
                        {hiddenId}<input type="hidden" name="amendOf" value={x.id} /><input type="hidden" name="kind" value={x.kind} /><input type="hidden" name="system" value={x.system} />
                        {[...(x.body?.items ?? []), { name: "", potency: "", dose: "", frequency: "", duration: "" }].map((i, n) => (
                          <fieldset key={n} className="grid gap-2 md:grid-cols-5">
                            <Field label={`${t("clinical.rec.itemName")} ${n + 1}`} name="itemName" defaultValue={i.name} />
                            <Field label={t("clinical.rec.potency")} name="itemPotency" defaultValue={i.potency} />
                            <Field label={t("clinical.rec.dose")} name="itemDose" defaultValue={i.dose} />
                            <Field label={t("clinical.rec.frequency")} name="itemFrequency" defaultValue={i.frequency} />
                            <Field label={t("clinical.rec.duration")} name="itemDuration" defaultValue={i.duration} />
                          </fieldset>
                        ))}
                        <Area label={t("clinical.rec.instructions")} name="instructions" defaultValue={x.body?.instructions} />
                        <Area label={t("clinical.rec.precautions")} name="precautions" defaultValue={x.body?.precautions} rows={2} />
                        <Field label={t("clinical.rec.reviewDate")} name="reviewDate" type="date" defaultValue={x.body?.reviewDate} />
                        <Field label={t("clinical.rec.amendReason")} name="reason" required />
                      </ActionForm>
                    </details>
                    <details className="rounded-lg border border-ivory-200 p-3">
                      <summary className="cursor-pointer text-sm font-medium">{t("clinical.rec.cancel")}</summary>
                      <ActionForm action={recommendationAction} submit={t("clinical.rec.cancel")} submitClass="btn-outline" className="mt-2 space-y-3">
                        {hiddenId}<input type="hidden" name="id" value={x.id} /><input type="hidden" name="action" value="CANCEL" />
                        <Field label={t("clinical.rec.cancelReason")} name="reason" required />
                      </ActionForm>
                    </details>
                  </div>
                )}
              </div>
            );
          }) : <Empty>{t("clinical.record.none")}</Empty>}
        </div>
      )}

      {tab === "plans" && (
        <div className="space-y-4">
          {writable && has("TREATMENT_PLAN") && (() => {
            const active = r.plans.find((p) => CURRENT_PLAN_STATUSES.includes(p.status) && p.doctorId === r.me);
            return (
              <div className="card" data-testid="plan-form">
                <h2 className="section-title">{t("clinical.plan.title")}</h2>
                <ActionForm action={saveTreatmentPlan} submit={t("clinical.plan.save")}>
                  {hiddenId}
                  <Area label={t("clinical.plan.goals")} name="goals" defaultValue={active?.body?.goals} />
                  <div className="grid gap-3 md:grid-cols-3">
                    <Area label={t("clinical.plan.therapies")} name="therapies" defaultValue={active?.body?.therapies} />
                    <Area label={t("clinical.plan.diet")} name="diet" defaultValue={active?.body?.diet} />
                    <Area label={t("clinical.plan.lifestyle")} name="lifestyle" defaultValue={active?.body?.lifestyle} />
                  </div>
                  <Field label={t("clinical.plan.reviewDate")} name="reviewDate" type="date" defaultValue={active?.body?.reviewDate} className="max-w-xs" />
                  {active && <Field label={t("clinical.plan.reason")} name="reason" />}
                </ActionForm>
                {active && (
                  <details className="mt-4 rounded-lg border border-ivory-200 p-3" data-testid="plan-status-form">
                    <summary className="cursor-pointer text-sm font-medium">{t("clinical.plan.changeStatus")}</summary>
                    <ActionForm action={setTreatmentPlanStatus} submit={t("clinical.plan.changeStatus")} submitClass="btn-outline" className="mt-2 grid gap-3 md:grid-cols-3 md:items-end">
                      {hiddenId}<input type="hidden" name="id" value={active.id} />
                      <Select label={t("clinical.plan.newStatus")} name="to" required options={(PLAN_STATUS_MOVES[active.status] ?? []).map((k) => [k, L("clinical.plan.status", k)] as [string, string])} />
                      <Field label={t("clinical.plan.statusReason")} name="reason" className="md:col-span-2" />
                    </ActionForm>
                  </details>
                )}
              </div>
            );
          })()}
          {r.plans.length ? r.plans.map((p) => (
            <div key={p.id} className="card text-sm" data-testid={`plan-v${p.version}`}>
              <div className="flex flex-wrap items-center gap-2"><b>{t("clinical.record.version", { n: String(p.version) })}</b> <Badge s={p.status} text={L("clinical.plan.status", p.status)} /> <span className="text-xs text-charcoal-500">{t("clinical.record.by", { name: p.by })} · {fmtDateTime(p.createdAt, intl)}</span></div>
              {p.body && (["goals", "therapies", "diet", "lifestyle"] as const).filter((k) => p.body![k]).map((k) => <p key={k} className="mt-1 whitespace-pre-line"><span className="label">{t(`clinical.plan.${k}`)}</span>{p.body![k]}</p>)}
              {p.reason && <p className="mt-1 text-xs text-charcoal-600">{t("clinical.record.reason")}: {p.reason}</p>}
              {p.statusReason && <p className="mt-1 text-xs text-charcoal-600">{t("clinical.plan.statusChange", { status: L("clinical.plan.status", p.status) })}: {p.statusReason}{p.statusChangedAt ? ` · ${fmtDateTime(p.statusChangedAt, intl)}` : ""}</p>}
            </div>
          )) : <Empty>{t("clinical.record.none")}</Empty>}
        </div>
      )}

      {tab === "followUps" && (
        <div className="space-y-4">
          {writable && has("CASE_HISTORY") && (
            <div className="card" data-testid="add-followup">
              <h2 className="section-title">{t("clinical.fu.add")}</h2>
              <ActionForm action={addFollowUp} submit={t("clinical.fu.add")} resetOnSuccess className="grid gap-3 md:grid-cols-3 md:items-end">
                {hiddenId}
                <Field label={t("clinical.fu.dueDate")} name="dueDate" type="date" required min={today} />
                <Field label={t("clinical.fu.purpose")} name="purpose" className="md:col-span-2" />
              </ActionForm>
            </div>
          )}
          {r.followUps.length ? (
            <div className="card overflow-x-auto">
              <table className="table" data-testid="followups">
                <thead><tr><th>{t("clinical.fu.dueDate")}</th><th>{t("clinical.fu.purpose")}</th><th>{t("clinical.fu.outcome")}</th><th /></tr></thead>
                <tbody>{r.followUps.map((f) => (
                  <tr key={f.id}>
                    <td>{fmtDate(f.dueDate, intl)} <Badge s={f.status} text={L("clinical.fu.status", f.status)} />{followUpOverdue(f, today) && <span className="ml-1 text-xs text-red-700">{t("clinical.fu.overdue")}</span>}</td>
                    <td className="whitespace-pre-line">{f.purpose}</td>
                    <td className="whitespace-pre-line">{f.outcome}</td>
                    <td>
                      {writable && f.doctorId === r.me && has("CASE_HISTORY") && (["BOOKED", "DONE", "MISSED", "CANCELLED"] as const).some((to) => canMoveFollowUp(f.status, to)) && (
                        <ActionForm action={moveFollowUp} submit={t("clinical.fu.update")} submitClass="btn-outline" className="space-y-2">
                          {hiddenId}<input type="hidden" name="id" value={f.id} />
                          <Select label={t("clinical.fu.to")} name="to" required options={(["BOOKED", "DONE", "MISSED", "CANCELLED"] as const).filter((to) => canMoveFollowUp(f.status, to)).map((to) => [to, L("clinical.fu.status", to)] as [string, string])} />
                          <Field label={t("clinical.fu.outcome")} name="outcome" />
                        </ActionForm>
                      )}
                    </td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          ) : <Empty>{t("clinical.record.none")}</Empty>}
        </div>
      )}

      {tab === "documents" && (has("PATIENT_DOCUMENTS") || readAll
        ? <CareDocuments docs={r.documents} t={t} intl={intl} upload={writable && has("PATIENT_DOCUMENTS")} patientId={pid} />
        : <Notice>{t("clinical.record.noAccess")}</Notice>)}
      {tab === "timeline" && <Timeline r={r} t={t} intl={intl} />}
    </div>
  );
}

function Timeline({ r, t, intl }: { r: ClinicalRecord; t: T; intl: string }) {
  const L = (prefix: string, code: string) => t.label(prefix, code, code);
  const items = [
    ...r.caseEntries.map((e) => ({ at: e.createdAt, kind: "entry", text: `${L("clinical.entry.kind", e.kind)}${e.body?.level ? `: ${L("clinical.entry.level", e.body.level)}` : ""}`, by: e.by })),
    ...r.consultations.map((c) => ({ at: new Date(`${c.date}T${c.time || "00:00"}:00`), kind: "consultation", text: `${c.number} · ${L("clinical.consult.status", c.status)}`, by: c.by })),
    ...r.recommendations.map((x) => ({ at: x.issuedAt ?? x.createdAt, kind: "recommendation", text: `${x.number} v${x.version} · ${L("clinical.rec.kind", x.kind)} · ${L("clinical.rec.status", x.status)}`, by: x.by })),
    ...r.plans.map((p) => ({ at: p.createdAt, kind: "plan", text: `${t("clinical.record.version", { n: String(p.version) })} · ${L("clinical.plan.status", p.status)}`, by: p.by })),
    ...r.followUps.map((f) => ({ at: new Date(`${f.dueDate}T00:00:00`), kind: "followUp", text: L("clinical.fu.status", f.status), by: f.by })),
    ...r.assignments.map((a) => ({ at: a.createdAt, kind: "assignment", text: a.doctor, by: "" })),
  ].sort((a, b) => b.at.getTime() - a.at.getTime());
  if (!items.length) return <Empty>{t("clinical.record.none")}</Empty>;
  return (
    <ol className="card space-y-2 text-sm" data-testid="timeline">
      {items.map((i, n) => (
        <li key={n} className="flex flex-wrap gap-2 border-b border-ivory-100 pb-2 last:border-0">
          <span className="w-40 shrink-0 text-xs text-charcoal-500">{fmtDateTime(i.at, intl)}</span>
          <Badge s={i.kind.toUpperCase()} text={t(`clinical.timeline.kind.${i.kind}`)} />
          <span>{i.text}</span>
          {i.by && <span className="text-xs text-charcoal-500">· {i.by}</span>}
        </li>
      ))}
    </ol>
  );
}
