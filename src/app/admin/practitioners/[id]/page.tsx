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

export default async function ManagePractitioner({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requirePermission("doctors:manage");
  if (!(await db.doctor.findUnique({ where: { id }, select: { id: true } }))) notFound();
  const { d, problems, status, typeLabel } = await verificationState(id);
  const hidden = { doctorId: d.id };
  const actions = (Object.keys(PRACTITIONER_ACTIONS) as PractitionerAction[]).filter((a) => PRACTITIONER_ACTIONS[a].by === "ADMIN" && PRACTITIONER_ACTIONS[a].from.includes(status));
  return (
    <div className="space-y-6">
      <PageHeader title={d.user.name} sub={`${d.code} · ${typeLabel} · ${d.user.email}${d.selfRegistered ? " · self-registered" : ""}`} />
      <div className="card space-y-4" data-testid="practitioner-review">
        <StatusPanel status={status} note={d.statusNote} submittedAt={d.submittedAt} reviewedAt={d.reviewedAt} problems={status === "APPROVED" ? [] : problems} />
        <div className="text-sm"><b>Registration to check:</b> {d.registrationNo ?? "—"} with {d.registrationBody ?? "—"} · <b>Qualifications:</b> {d.qualifications || "—"}</div>
        <div className="flex flex-wrap gap-4">
          {actions.map((a) => (
            <ActionForm key={a} action={practitionerDecision} submit={PRACTITIONER_ACTIONS[a].label} submitClass={a === "REJECT" || a === "SUSPEND" ? "btn-outline text-red-700" : "btn-primary"} className="space-y-2 rounded-lg border border-ivory-200 p-3">
              <input type="hidden" name="doctorId" value={d.id} /><input type="hidden" name="action" value={a} />
              <textarea className="textarea text-sm" name="note" rows={2} required={PRACTITIONER_ACTIONS[a].needsNote} placeholder={PRACTITIONER_ACTIONS[a].needsNote ? "Reason (sent to the practitioner)" : "Note (optional)"} />
              {a === "APPROVE" && <label className="flex items-start gap-2 text-xs"><input type="checkbox" name="checked" required className="mt-0.5" /> I checked the documents and confirmed the registration with the issuing council.</label>}
            </ActionForm>
          ))}
          {!actions.length && <p className="text-sm text-charcoal-500">{status === "DRAFT" ? "The practitioner has not submitted their registration yet." : "No decision is needed at this stage."}</p>}
        </div>
        <ActionForm action={setPractitionerActive} submit="Save account status" submitClass="btn-ghost btn-sm" className="flex items-center gap-3 text-sm">
          <input type="hidden" name="doctorId" value={d.id} />
          <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={d.active} /> Account active (can sign in)</label>
        </ActionForm>
      </div>

      <div className="card space-y-4">
        <h2 className="section-title">Documents</h2>
        <DocumentList docs={d.documents} />
        <ActionForm action={adminUploadDocument} submit="Upload" resetOnSuccess encType="multipart/form-data" className="grid gap-3 md:grid-cols-4 md:items-end">
          <input type="hidden" name="doctorId" value={d.id} />
          <Select label="Document type" name="kind" required options={Object.entries(DOCUMENT_KINDS) as [string, string][]} />
          <Field label="Title (optional)" name="title" />
          <label className="block"><span className="label">File</span><input className="input" type="file" name="file" required accept="application/pdf,image/jpeg,image/png,image/webp" /></label>
        </ActionForm>
      </div>

      <div className="card"><h2 className="section-title mb-3">Profile</h2><ProfileForm d={d} name={d.user.name} action={adminSaveProfile} hidden={hidden} /></div>

      <div className="card space-y-3">
        <h2 className="section-title">Clinic locations</h2>
        {d.locations.map((l) => <LocationForm key={l.id} l={l} action={adminSaveLocation} hidden={hidden} />)}
        <LocationForm action={adminSaveLocation} hidden={hidden} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card"><h2 className="section-title mb-3">Weekly hours</h2><HoursForm availability={d.availability} action={adminSaveHours} hidden={hidden} /></div>
        <div className="card">
          <h2 className="section-title">Days off</h2>
          <form action={adminAddLeave} className="mt-3 flex flex-wrap gap-2">
            <input type="hidden" name="doctorId" value={d.id} />
            <input className="input w-44" type="date" name="date" required aria-label="Day off" />
            <input className="input flex-1" name="reason" placeholder="Reason (optional)" />
            <button className="btn-outline">Add day off</button>
          </form>
          <ul className="mt-3 space-y-1 text-sm">
            {d.leaves.map((l) => (
              <li key={l.id} className="flex justify-between"><span>{fmtDate(l.date)} {l.reason && <span className="text-charcoal-500">– {l.reason}</span>}</span>
                <form action={adminRemoveLeave}><input type="hidden" name="id" value={l.id} /><button className="text-xs text-red-700">Remove</button></form></li>
            ))}
            {!d.leaves.length && <li className="text-charcoal-500">No days off.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}
