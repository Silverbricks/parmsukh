import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { verificationState } from "@/lib/practitioner-data";
import { ActionForm } from "@/components/action-form";
import { DocumentList, HoursForm, LocationForm, ProfileForm, StatusPanel } from "@/components/practitioner-forms";
import { Field, PageHeader, Select } from "@/components/ui";
import {
  adminAddLeave, adminRemoveLeave, adminSaveHours, adminSaveLocation, adminSaveProfile, adminUploadDocument, practitionerDecision, setPractitionerActive,
} from "@/app/actions/admin-practitioners";
import { DOCUMENT_KINDS, PRACTITIONER_ACTIONS, type PractitionerAction } from "@/lib/practitioners";
import { fmtDate } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export default async function ManagePractitioner({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requirePermission("doctors:manage");
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  if (!(await db.doctor.findUnique({ where: { id }, select: { id: true } }))) notFound();
  const { d, problems, status, typeLabel } = await verificationState(id);
  const hidden = { doctorId: d.id };
  const actions = (Object.keys(PRACTITIONER_ACTIONS) as PractitionerAction[]).filter((a) => PRACTITIONER_ACTIONS[a].by === "ADMIN" && PRACTITIONER_ACTIONS[a].from.includes(status));
  return (
    <div className="space-y-6">
      <PageHeader title={d.user.name} sub={`${d.code} · ${t.label("labels.practiceType", d.practiceType, typeLabel)} · ${d.user.email}${d.selfRegistered ? ` · ${t("admin.manage.selfRegistered")}` : ""}`} />
      <div className="card space-y-4" data-testid="practitioner-review">
        <StatusPanel status={status} note={d.statusNote} submittedAt={d.submittedAt} reviewedAt={d.reviewedAt} problems={status === "APPROVED" ? [] : problems} />
        <div className="text-sm"><b>{t("admin.manage.registrationToCheck")}</b> {t("admin.manage.registrationWith", { no: d.registrationNo ?? "—", body: d.registrationBody ?? "—" })} · <b>{t("admin.manage.qualifications")}</b> {d.qualifications || "—"}</div>
        <div className="flex flex-wrap gap-4">
          {actions.map((a) => (
            <ActionForm key={a} action={practitionerDecision} submit={t.label("admin.practitionerAction", a, PRACTITIONER_ACTIONS[a].label)} submitClass={a === "REJECT" || a === "SUSPEND" ? "btn-outline text-red-700" : "btn-primary"} className="space-y-2 rounded-lg border border-ivory-200 p-3">
              <input type="hidden" name="doctorId" value={d.id} /><input type="hidden" name="action" value={a} />
              <textarea className="textarea text-sm" name="note" rows={2} required={PRACTITIONER_ACTIONS[a].needsNote} placeholder={PRACTITIONER_ACTIONS[a].needsNote ? t("admin.manage.reasonSent") : t("admin.manage.noteOptional")} />
              {a === "APPROVE" && <label className="flex items-start gap-2 text-xs"><input type="checkbox" name="checked" required className="mt-0.5" /> {t("admin.manage.checkedDocs")}</label>}
            </ActionForm>
          ))}
          {!actions.length && <p className="text-sm text-charcoal-500">{status === "DRAFT" ? t("admin.manage.notSubmitted") : t("admin.manage.noDecision")}</p>}
        </div>
        <ActionForm action={setPractitionerActive} submit={t("admin.manage.saveStatus")} submitClass="btn-ghost btn-sm" className="flex items-center gap-3 text-sm">
          <input type="hidden" name="doctorId" value={d.id} />
          <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={d.active} /> {t("admin.manage.accountActive")}</label>
        </ActionForm>
      </div>

      <div className="card space-y-4">
        <h2 className="section-title">{t("admin.manage.documents")}</h2>
        <DocumentList docs={d.documents} />
        <ActionForm action={adminUploadDocument} submit={t("admin.manage.upload")} resetOnSuccess encType="multipart/form-data" className="grid gap-3 md:grid-cols-4 md:items-end">
          <input type="hidden" name="doctorId" value={d.id} />
          <Select label={t("admin.manage.docType")} name="kind" required options={Object.entries(DOCUMENT_KINDS).map(([k, v]) => [k, t.label("labels.documentKind", k, v)] as [string, string])} />
          <Field label={t("admin.manage.titleOptional")} name="title" />
          <label className="block"><span className="label">{t("admin.manage.file")}</span><input className="input" type="file" name="file" required accept="application/pdf,image/jpeg,image/png,image/webp" /></label>
        </ActionForm>
      </div>

      <div className="card"><h2 className="section-title mb-3">{t("admin.manage.profile")}</h2><ProfileForm d={d} name={d.user.name} action={adminSaveProfile} hidden={hidden} /></div>

      <div className="card space-y-3">
        <h2 className="section-title">{t("admin.manage.locations")}</h2>
        {d.locations.map((l) => <LocationForm key={l.id} l={l} action={adminSaveLocation} hidden={hidden} />)}
        <LocationForm action={adminSaveLocation} hidden={hidden} />
      </div>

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
    </div>
  );
}
