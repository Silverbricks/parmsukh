import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { openHomeAddress, verificationState } from "@/lib/practitioner-data";
import { ActionForm } from "@/components/action-form";
import { DocumentList, HoursForm, LocationForm, ProfileForm, StatusPanel } from "@/components/practitioner-forms";
import { Badge, Empty, Field, Notice, PageHeader, Select } from "@/components/ui";
import {
  adminAddLeave, adminRemoveLeave, adminSaveHours, adminSaveLocation, adminSaveProfile, adminUploadDocument, practitionerDecision,
  reviewPractitionerDocument, savePractitionerPermissions, setPractitionerActive,
} from "@/app/actions/admin-practitioners";
import { allowedDecision, DOCUMENT_KINDS, PRACTITIONER_ACTIONS, type PractitionerAction } from "@/lib/practitioners";
import {
  accountState, categoryAllows, categoryOf, CLINICAL_FUNCTIONS, CLINICAL_PERMISSIONS, defaultPermissions, functionCell, RECORD_PERMISSIONS, type ClinicalFunction, daysToExpiry, DOC_STATUSES, effectivePermissions, INVITE_EXPIRY_DAYS, profileCompletion, verificationStatus,
} from "@/lib/practitioner-rules";
import { treatingPatientIds } from "@/lib/clinical-access";
import { fmtDate, fmtDateTime, inr } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { LinkForm } from "./link-form";

const VERIFY_TABS = ["overview", "qualifications", "documents", "history"] as const;
const TABS = ["overview", "profile", "qualifications", "specialisations", "locations", "availability", "consultation", "appointments", "patients", "prescriptions", "caseHistory", "documents", "account", "activity"] as const;
type Tab = (typeof TABS)[number] | "history";

// One practitioner (Manage Practitioners SRS §4): tabs for each area. Administrators see clinical activity as counts only.
export default async function ManagePractitioner({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string; created?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const s = await requireAnyPermission(["doctors:manage", "practitioners:verify"]);
  // The verification team sees only what it needs to verify: the decision, qualifications and documents.
  const manage = can(s.role, "doctors:manage");
  const tabs = manage ? TABS : VERIFY_TABS;
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  if (!(await db.doctor.findUnique({ where: { id }, select: { id: true } }))) notFound();
  const { d, problems, status } = await verificationState(id);
  const tab: Tab = (tabs as readonly string[]).includes(sp.tab ?? "") ? (sp.tab as Tab) : "overview";
  const now = new Date(), today = now.toISOString().slice(0, 10);
  const invites = await db.practitionerInvite.findMany({ where: { doctorId: id }, orderBy: { createdAt: "desc" } });
  const account = accountState(d.user, d, invites, now);
  const verification = verificationStatus(d.documents, d.registrationExpiry, today);
  const completion = profileCompletion({ ...d, mobile: d.user.mobile }, d.documents, d.availability.length, d.locations.filter((l) => l.active).length);
  const cat = categoryOf(d);
  const hidden = { doctorId: d.id };
  const actions = (Object.keys(PRACTITIONER_ACTIONS) as PractitionerAction[]).filter((a) => PRACTITIONER_ACTIONS[a].by === "ADMIN" && PRACTITIONER_ACTIONS[a].from.includes(status) && allowedDecision(a, { manage }, d));
  const expiry = daysToExpiry(d.registrationExpiry, today);
  const tabLink = (k: Tab) => `/admin/practitioners/${id}?tab=${k}`;
  const docLabel = (k: string) => t.label("labels.documentKind", k, DOCUMENT_KINDS[k as keyof typeof DOCUMENT_KINDS] ?? k);

  return (
    <div className="space-y-6">
      <Link href="/admin/practitioners" className="btn-ghost">← {t("admin.nav.practitioners")}</Link>
      <PageHeader title={d.user.name} sub={`${d.practitionerNo ?? d.code} · ${t(`practMgmt.category.${cat}`)} · ${d.user.email ?? ""}${d.selfRegistered ? ` · ${t("admin.manage.selfRegistered")}` : ""}`} />
      {sp.created && <Notice tone="ok">{t("practMgmt.msg.created")}</Notice>}
      <nav className="flex flex-wrap gap-1 border-b border-ivory-200 pb-2 text-sm" aria-label={t("practMgmt.admin.tabs")} data-testid="practitioner-tabs">
        {tabs.map((k) => <Link key={k} href={tabLink(k)} className={k === tab ? "btn-primary btn-sm" : "btn-ghost btn-sm"} aria-current={k === tab ? "page" : undefined}>{t(`practMgmt.tab.${k}`)}</Link>)}
      </nav>

      {tab === "overview" && (
        <>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="card"><div className="text-xs uppercase text-charcoal-500">{t("practMgmt.admin.id")}</div><div className="font-mono">{d.practitionerNo ?? d.code}</div></div>
            <div className="card"><div className="text-xs uppercase text-charcoal-500">{t("practMgmt.admin.documents")}</div><div>{t(`practMgmt.verification.${verification}`)}</div></div>
            <div className="card"><div className="text-xs uppercase text-charcoal-500">{t("practMgmt.admin.account")}</div><div>{t(`practMgmt.account.${account}`)}</div></div>
            <div className="card" data-testid="completion"><div className="text-xs uppercase text-charcoal-500">{t("practMgmt.completion.title")}</div><div>{completion.percent}%</div></div>
          </div>
          {completion.missing.length > 0 && <Notice tone="info">{t("practMgmt.completion.missing")} {completion.missing.map((m) => t(`practMgmt.completion.item.${m}`)).join(", ")}</Notice>}
          <div className="card space-y-4" data-testid="practitioner-review">
            {d.verificationEscalated && <Notice tone="warn"><span data-testid="escalated">{t("practMgmt.admin.escalated")}</span></Notice>}
            <StatusPanel status={status} note={d.statusNote} submittedAt={d.submittedAt} reviewedAt={d.reviewedAt} problems={status === "APPROVED" ? [] : problems} />
            <div className="text-sm"><b>{t("admin.manage.registrationToCheck")}</b> {t("admin.manage.registrationWith", { no: d.registrationNo ?? "—", body: d.registrationBody ?? "—" })}{d.registrationExpiry && ` · ${t("practMgmt.form.registrationExpiry")}: ${fmtDate(d.registrationExpiry, intl)}`} · <b>{t("admin.manage.qualifications")}</b> {d.qualifications || "—"} · <b>{t("practMgmt.form.professionalStatus")}</b> {d.professionalStatus ? t(`practMgmt.proStatus.${d.professionalStatus}`) : "—"}</div>
            <p className="text-xs text-charcoal-500">{t("practMgmt.admin.approvalRule")}</p>
            <div className="flex flex-wrap gap-4">
              {actions.map((a) => (
                <ActionForm key={a} action={practitionerDecision} submit={t.label("admin.practitionerAction", a, PRACTITIONER_ACTIONS[a].label)} submitClass={a === "REJECT" || a === "SUSPEND" ? "btn-outline text-red-700" : a === "ESCALATE" ? "btn-outline" : "btn-primary"} className="space-y-2 rounded-lg border border-ivory-200 p-3">
                  <input type="hidden" name="doctorId" value={d.id} /><input type="hidden" name="action" value={a} />
                  <textarea className="textarea text-sm" name="note" rows={2} required={PRACTITIONER_ACTIONS[a].needsNote} placeholder={PRACTITIONER_ACTIONS[a].needsNote ? t("admin.manage.reasonSent") : t("admin.manage.noteOptional")} />
                  {a === "APPROVE" && <label className="flex items-start gap-2 text-xs"><input type="checkbox" name="checked" required className="mt-0.5" /> {t("admin.manage.checkedDocs")}</label>}
                </ActionForm>
              ))}
              {!actions.length && <p className="text-sm text-charcoal-500">{status === "DRAFT" ? t("admin.manage.notSubmitted") : t("admin.manage.noDecision")}</p>}
            </div>
          </div>
        </>
      )}

      {tab === "profile" && <div className="card"><h2 className="section-title mb-3">{t("admin.manage.profile")}</h2><ProfileForm d={d} name={d.user.name} action={adminSaveProfile} hidden={hidden} home={await openHomeAddress(d.homeAddressEnc)} login={{ email: d.user.email, mobile: d.user.mobile, username: d.username }} /></div>}

      {tab === "qualifications" && (
        <div className="card space-y-3">
          <h2 className="section-title">{t("practMgmt.tab.qualifications")}</h2>
          <table className="table"><tbody>
            <tr><th className="w-1/3 text-left">{t("practMgmt.form.qualification")}</th><td>{d.qualifications || "—"}</td></tr>
            <tr><th className="text-left">{t("practMgmt.form.professionalStatus")}</th><td>{d.professionalStatus ? t(`practMgmt.proStatus.${d.professionalStatus}`) : "—"}</td></tr>
            <tr><th className="text-left">{t("practMgmt.form.experience")}</th><td>{t("practMgmt.form.experienceValue", { years: d.experienceYears, months: d.experienceMonths })}</td></tr>
            <tr><th className="text-left">{t("practitioners.form.registrationNo")}</th><td>{d.registrationNo ?? "—"}</td></tr>
            <tr><th className="text-left">{t("practMgmt.form.registrationAuthority")}</th><td>{d.registrationBody ?? "—"}</td></tr>
            <tr><th className="text-left">{t("practMgmt.form.registrationExpiry")}</th><td>{d.registrationExpiry ? `${fmtDate(d.registrationExpiry, intl)}${expiry !== null && expiry < 0 ? ` – ${t("practMgmt.admin.expired")}` : ""}` : "—"}</td></tr>
            <tr><th className="text-left">{t("practMgmt.form.previousWorkplace")}</th><td>{d.previousWorkplace || "—"}</td></tr>
          </tbody></table>
          <p className="text-xs text-charcoal-500">{t("practMgmt.form.experienceNote")}</p>
          <h3 className="font-semibold">{t("practMgmt.admin.certificates")}</h3>
          <DocumentList docs={d.documents.filter((x) => ["QUALIFICATION", "REGISTRATION", "EXPERIENCE"].includes(x.kind))} />
          <Link href={tabLink("documents")} className="btn-outline btn-sm">{t("practMgmt.action.verify")}</Link>
        </div>
      )}

      {tab === "specialisations" && (
        <div className="card space-y-2">
          <h2 className="section-title">{t("practMgmt.tab.specialisations")}</h2>
          <ul className="list-disc pl-5 text-sm">{d.specialtyCodes.split(",").filter(Boolean).map((c) => <li key={c}>{t(`practMgmt.specialty.${c}`)}</li>)}{d.specialtyCustom && <li>{d.specialtyCustom}</li>}</ul>
          {!d.specialtyCodes && !d.specialtyCustom && <p className="text-sm text-charcoal-500">{d.specialisations || "—"}</p>}
          <Link href={tabLink("profile")} className="btn-outline btn-sm">{t("practMgmt.action.edit")}</Link>
        </div>
      )}

      {tab === "locations" && (
        <div className="card space-y-3">
          <h2 className="section-title">{t("admin.manage.locations")}</h2>
          {d.locations.map((l) => <LocationForm key={l.id} l={l} action={adminSaveLocation} hidden={hidden} />)}
          <LocationForm action={adminSaveLocation} hidden={hidden} />
        </div>
      )}

      {tab === "availability" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card"><h2 className="section-title mb-3">{t("admin.manage.hours")}</h2><HoursForm availability={d.availability} action={adminSaveHours} hidden={hidden} /></div>
          <div className="card">
            <h2 className="section-title">{t("admin.manage.daysOff")}</h2>
            <form action={adminAddLeave} className="mt-3 flex flex-wrap gap-2">
              <input type="hidden" name="doctorId" value={d.id} />
              <input className="input w-44" type="date" name="date" required aria-label={t("admin.manage.dayOff")} />
              <input className="input flex-1" name="reason" placeholder={t("admin.manage.reasonOptional")} />
              <button className="btn-outline">{t("admin.manage.addDayOff")}</button>
            </form>
            <ul className="mt-3 space-y-1 text-sm">
              {d.leaves.map((l) => (
                <li key={l.id} className="flex justify-between"><span>{fmtDate(l.date, intl)} {l.reason && <span className="text-charcoal-500">– {l.reason}</span>}</span>
                  <form action={adminRemoveLeave}><input type="hidden" name="id" value={l.id} /><button className="text-xs text-red-700">{t("admin.manage.remove")}</button></form></li>
              ))}
              {!d.leaves.length && <li className="text-charcoal-500">{t("admin.manage.noDaysOff")}</li>}
            </ul>
          </div>
        </div>
      )}

      {tab === "consultation" && (
        <div className="card space-y-2">
          <h2 className="section-title">{t("practMgmt.tab.consultation")}</h2>
          <table className="table"><tbody>
            <tr><th className="w-1/3 text-left">{t("practMgmt.form.consultationTypes")}</th><td>{[d.inPersonAvailable && t("practitioners.form.inPerson"), d.onlineAvailable && t("practitioners.form.video"), d.phoneAvailable && t("practitioners.form.phone")].filter(Boolean).join(", ") || "—"}</td></tr>
            <tr><th className="text-left">{t("practMgmt.form.feeInPerson")}</th><td>{inr(d.fee)}</td></tr>
            <tr><th className="text-left">{t("practMgmt.form.feeOnline")}</th><td>{inr(d.onlineFee || d.fee)}</td></tr>
            <tr><th className="text-left">{t("practitioners.form.followUpFee")}</th><td>{d.followUpFee ? inr(d.followUpFee) : "—"}</td></tr>
            <tr><th className="text-left">{t("practitioners.form.slotMinutes")}</th><td>{d.slotMinutes}</td></tr>
          </tbody></table>
          <Link href={tabLink("profile")} className="btn-outline btn-sm">{t("practMgmt.action.edit")}</Link>
        </div>
      )}

      {tab === "appointments" && <AppointmentsTab doctorId={d.id} intl={intl} />}
      {(tab === "patients" || tab === "prescriptions" || tab === "caseHistory") && <ClinicalCounts doctorId={d.id} tab={tab} />}

      {tab === "documents" && (
        <div className="card space-y-4" data-testid="documents-tab">
          <h2 className="section-title">{t("admin.manage.documents")}</h2>
          <p className="text-sm">{t("practMgmt.admin.documents")}: <b>{t(`practMgmt.verification.${verification}`)}</b></p>
          {d.documents.length ? d.documents.map((x) => (
            <div key={x.id} className="rounded-lg border border-ivory-200 p-3" data-testid={`doc-${x.kind}`}>
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span><a className="text-forest-700 underline" href={`/api/practitioner-documents/${x.id}`} target="_blank" rel="noreferrer">{x.title}</a> · {docLabel(x.kind)} · {fmtDate(x.createdAt, intl)}</span>
                <Badge s={x.status === "VERIFIED" ? "CONFIRMED" : x.status === "REJECTED" || x.status === "EXPIRED" ? "CANCELLED" : "PENDING"} text={t(`practMgmt.docStatus.${x.status}`)} />
              </div>
              {x.reviewNote && <p className="mt-1 text-xs text-charcoal-600">{t("practitioners.form.note", { note: x.reviewNote })}</p>}
              <ActionForm action={reviewPractitionerDocument} submit={t("practMgmt.admin.saveReview")} submitClass="btn-outline btn-sm" className="mt-2 grid gap-2 md:grid-cols-4 md:items-end">
                <input type="hidden" name="id" value={x.id} />
                <Select label={t("practMgmt.admin.reviewStatus")} name="status" defaultValue={x.status} options={DOC_STATUSES.map((c) => [c, t(`practMgmt.docStatus.${c}`)] as [string, string])} />
                <Field label={t("practMgmt.admin.reviewNote")} name="note" defaultValue={x.reviewNote} />
                <Field label={t("practMgmt.admin.docExpiry")} name="expiresAt" type="date" defaultValue={x.expiresAt} />
              </ActionForm>
            </div>
          )) : <Empty>{t("practitioners.form.noDocs")}</Empty>}
          {manage && <><h3 className="font-semibold">{t("admin.manage.upload")}</h3>
          <ActionForm action={adminUploadDocument} submit={t("admin.manage.upload")} resetOnSuccess encType="multipart/form-data" className="grid gap-3 md:grid-cols-4 md:items-end">
            <input type="hidden" name="doctorId" value={d.id} />
            <Select label={t("admin.manage.docType")} name="kind" required options={Object.keys(DOCUMENT_KINDS).map((k) => [k, docLabel(k)] as [string, string])} />
            <Field label={t("admin.manage.titleOptional")} name="title" />
            <label className="block"><span className="label">{t("admin.manage.file")}</span><input className="input" type="file" name="file" required accept="application/pdf,image/jpeg,image/png,image/webp" /></label>
          </ActionForm></>}
        </div>
      )}

      {tab === "account" && (
        <div className="space-y-6" data-testid="account-tab">
          <div className="card">
            <h2 className="section-title">{t("practMgmt.tab.account")}</h2>
            <table className="table mt-2"><tbody>
              <tr><th className="w-1/3 text-left">{t("practMgmt.form.username")}</th><td className="font-mono">{d.username ?? "—"}</td></tr>
              <tr><th className="text-left">{t("practMgmt.form.loginEmail")}</th><td>{d.user.email}</td></tr>
              <tr><th className="text-left">{t("practMgmt.admin.account")}</th><td data-testid="account-state">{t(`practMgmt.account.${account}`)}</td></tr>
              <tr><th className="text-left">{t("registry.account.lastLogin")}</th><td>{d.user.lastLoginAt ? fmtDateTime(d.user.lastLoginAt, intl) : "—"}</td></tr>
              <tr><th className="text-left">{t("registry.account.password")}</th><td>{t("practMgmt.account.passwordNever")}</td></tr>
            </tbody></table>
          </div>
          <div className="card space-y-3">
            <h2 className="section-title">{t("practMgmt.account.invitations")}</h2>
            <div className="grid gap-3 md:grid-cols-3">
              {!d.user.passwordHash && <LinkForm doctorId={d.id} op="invite" label={invites.some((i) => i.kind === "INVITE") ? t("practMgmt.account.resend") : t("practMgmt.account.send")} showCopy days={INVITE_EXPIRY_DAYS.map((n) => ({ value: n, label: n === 1 ? t("practMgmt.validHours", { hours: 24 }) : t("practMgmt.validDays", { days: n }) }))} />}
              {(invites.some((i) => !i.acceptedAt && !i.revokedAt) || (!d.user.passwordHash && invites.length > 0)) && <LinkForm doctorId={d.id} op="revoke" label={t("practMgmt.account.revoke")} danger />}
              {d.user.passwordHash && <LinkForm doctorId={d.id} op="reset" label={t("practMgmt.account.reset")} />}
            </div>
            {invites.length > 0 && (
              <table className="table text-sm" data-testid="invite-history">
                <thead><tr><th>{t("registry.preview.when")}</th><th>{t("practMgmt.account.type")}</th><th>{t("practMgmt.account.expires")}</th><th>{t("practMgmt.account.delivery")}</th><th>{t("registry.admin.status")}</th></tr></thead>
                <tbody>{invites.map((i) => (
                  <tr key={i.id}>
                    <td>{fmtDateTime(i.createdAt, intl)}</td><td>{t(`practMgmt.account.kind.${i.kind}`)}</td><td>{fmtDateTime(i.expiresAt, intl)}</td>
                    <td>{t(`practMgmt.account.send_${i.sendStatus}`)}</td>
                    <td>{i.acceptedAt ? t("practMgmt.account.accepted") : i.revokedAt ? t("practMgmt.account.revoked") : i.expiresAt < now ? t("practMgmt.account.expiredLink") : t("practMgmt.account.open")}</td>
                  </tr>
                ))}</tbody>
              </table>
            )}
          </div>
          <div className="card space-y-3" data-testid="permissions">
            <h2 className="section-title">{t("practMgmt.perm.title")}</h2>
            <p className="text-sm text-charcoal-700">{t("practMgmt.perm.help")}</p>
            <p className="text-sm">{t("practMgmt.perm.inForce")} <b>{effectivePermissions(d).map((p) => t(`practMgmt.perm.${p}`)).join(", ") || t("practMgmt.perm.none")}</b></p>
            {s.role === "SUPER_ADMIN" ? (
              <ActionForm action={savePractitionerPermissions} submit={t("practMgmt.perm.save")} className="space-y-2">
                <input type="hidden" name="doctorId" value={d.id} />
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="useDefaults" defaultChecked={d.clinicalPermissions === null} /> {t("practMgmt.perm.useDefaults")}</label>
                {([["functions", CLINICAL_FUNCTIONS], ["records", RECORD_PERMISSIONS]] as const).map(([group, list]) => (
                  <fieldset key={group} data-testid={`perm-${group}`}>
                    <legend className="label">{t(`practMgmt.perm.group.${group}`)}</legend>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {list.map((p) => {
                        const allowed = categoryAllows(cat).includes(p);
                        const on = (d.clinicalPermissions === null ? defaultPermissions(cat) : d.clinicalPermissions.split(",")).includes(p);
                        const cell = group === "functions" ? functionCell(cat, p as ClinicalFunction) : null;
                        return <label key={p} className={`flex items-center gap-2 text-sm ${allowed ? "" : "text-charcoal-400"}`}><input type="checkbox" name="perm" value={p} defaultChecked={on && allowed} disabled={!allowed} /> {t(`practMgmt.perm.${p}`)}{cell && <span className="text-xs text-charcoal-500"> ({t(`practMgmt.perm.cell.${cell === "-" ? "N" : cell}`)})</span>}{!cell && CLINICAL_PERMISSIONS.includes(p) && <span className="text-xs text-charcoal-500"> ({t("practMgmt.perm.clinical")})</span>}</label>;
                      })}
                    </div>
                  </fieldset>
                ))}
                <p className="text-xs text-charcoal-500">{t("practMgmt.perm.prescribeRule")}</p>
                <Field label={t("practMgmt.perm.reason")} name="reason" required minLength={3} maxLength={300} />
              </ActionForm>
            ) : <p className="text-xs text-charcoal-500">{t("practMgmt.err.superOnly")}</p>}
          </div>
          <div className="card">
            <h2 className="section-title">{t("practMgmt.account.access")}</h2>
            <ActionForm action={setPractitionerActive} submit={t("admin.manage.saveStatus")} submitClass="btn-ghost btn-sm" className="mt-2 flex items-center gap-3 text-sm">
              <input type="hidden" name="doctorId" value={d.id} />
              <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={d.active} /> {t("admin.manage.accountActive")}</label>
            </ActionForm>
            <p className="mt-2 text-xs text-charcoal-500">{t("practMgmt.account.suspendHint")}</p>
          </div>
        </div>
      )}

      {tab === "activity" && <ActivityTab doctorId={d.id} userId={d.userId} intl={intl} />}
      {tab === "history" && <VerificationHistory doctorId={d.id} intl={intl} />}
    </div>
  );
}

async function AppointmentsTab({ doctorId, intl }: { doctorId: string; intl: string }) {
  const t = await getT();
  const list = await db.appointment.findMany({ where: { doctorId }, orderBy: [{ date: "desc" }, { time: "desc" }], take: 50, select: { id: true, ref: true, date: true, time: true, status: true, mode: true } });
  return (
    <div className="card overflow-x-auto">
      <h2 className="section-title mb-2">{t("practMgmt.tab.appointments")}</h2>
      {list.length ? (
        <table className="table"><thead><tr><th>{t("practMgmt.admin.ref")}</th><th>{t("registry.preview.when")}</th><th>{t("practMgmt.admin.mode")}</th><th>{t("registry.admin.status")}</th></tr></thead>
          <tbody>{list.map((a) => <tr key={a.id}><td className="font-mono text-xs">{a.ref}</td><td>{fmtDate(a.date, intl)} {a.time}</td><td>{t.label("labels.mode", a.mode, a.mode)}</td><td><Badge s={a.status} /></td></tr>)}</tbody></table>
      ) : <Empty>{t("practMgmt.admin.noAppointments")}</Empty>}
    </div>
  );
}

/** Patients, prescriptions and case history: counts only. Clinical content is visible to treating practitioners alone. */
async function ClinicalCounts({ doctorId, tab }: { doctorId: string; tab: "patients" | "prescriptions" | "caseHistory" }) {
  const t = await getT();
  const [patients, rx, issued, cases, entries, consults] = await Promise.all([
    treatingPatientIds(doctorId), db.carePrescription.count({ where: { doctorId } }), db.carePrescription.count({ where: { doctorId, status: "ISSUED" } }),
    db.caseStudy.count({ where: { doctorId } }), db.caseEntry.count({ where: { doctorId } }), db.careConsultation.count({ where: { doctorId } }),
  ]);
  const rows: [string, number][] = tab === "patients" ? [[t("practMgmt.counts.patients"), patients.length], [t("practMgmt.counts.consultations"), consults]]
    : tab === "prescriptions" ? [[t("practMgmt.counts.prescriptions"), rx], [t("practMgmt.counts.issued"), issued]]
    : [[t("practMgmt.counts.caseStudies"), cases], [t("practMgmt.counts.entries"), entries]];
  return (
    <div className="card space-y-2" data-testid="clinical-counts">
      <h2 className="section-title">{t(`practMgmt.tab.${tab}`)}</h2>
      <table className="table"><tbody>{rows.map(([k, v]) => <tr key={k}><th className="w-1/2 text-left">{k}</th><td>{v}</td></tr>)}</tbody></table>
      <p className="text-xs text-charcoal-500">{t("practMgmt.counts.privacy")}</p>
    </div>
  );
}

async function ActivityTab({ doctorId, userId, intl }: { doctorId: string; userId: string; intl: string }) {
  const t = await getT();
  const logs = await db.auditLog.findMany({
    where: { OR: [{ entity: "Doctor", entityId: doctorId }, { entity: "User", entityId: userId }, { userId, action: { in: ["LOGIN", "LOGOUT", "LOGIN_CODE_SENT", "LOGIN_CODE_FAILED"] } }] },
    include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 200,
  });
  return (
    <div className="card overflow-x-auto">
      <h2 className="section-title mb-2">{t("practMgmt.tab.activity")}</h2>
      {logs.length ? (
        <table className="table" data-testid="activity-table"><thead><tr><th>{t("registry.preview.when")}</th><th>{t("registry.history.action")}</th><th>{t("registry.preview.by")}</th><th>{t("registry.history.role")}</th></tr></thead>
          <tbody>{logs.map((l) => <tr key={l.id}><td>{fmtDateTime(l.createdAt, intl)}</td><td>{t.label("practMgmt.auditAction", l.action, l.action)}</td><td>{l.user?.name ?? "—"}</td><td>{l.role ?? "—"}</td></tr>)}</tbody></table>
      ) : <Empty>{t("registry.history.none")}</Empty>}
    </div>
  );
}

/** Verification history (Verification Team): decisions and document reviews on this practitioner, without sign-in activity. */
async function VerificationHistory({ doctorId, intl }: { doctorId: string; intl: string }) {
  const t = await getT();
  const logs = await db.auditLog.findMany({
    where: { entity: "Doctor", entityId: doctorId, action: { startsWith: "PRACTITIONER_" } },
    include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 200,
  });
  return (
    <div className="card overflow-x-auto">
      <h2 className="section-title mb-2">{t("practMgmt.tab.history")}</h2>
      {logs.length ? (
        <table className="table" data-testid="verification-history"><thead><tr><th>{t("registry.preview.when")}</th><th>{t("registry.history.action")}</th><th>{t("registry.preview.by")}</th></tr></thead>
          <tbody>{logs.map((l) => <tr key={l.id}><td>{fmtDateTime(l.createdAt, intl)}</td><td>{t.label("practMgmt.auditAction", l.action, l.action)}</td><td>{l.user?.name ?? "—"}</td></tr>)}</tbody></table>
      ) : <Empty>{t("registry.history.none")}</Empty>}
    </div>
  );
}
