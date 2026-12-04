import { requireDoctor } from "@/lib/auth";
import { verificationState } from "@/lib/practitioner-data";
import { deleteMyDocument, saveMyProfile, submitForVerification, uploadMyDocument } from "@/app/actions/practitioner";
import { ActionForm } from "@/components/action-form";
import { DocumentList, ProfileForm, StatusPanel } from "@/components/practitioner-forms";
import { Field, PageHeader, Select } from "@/components/ui";
import { DOCUMENT_KINDS } from "@/lib/practitioners";

export default async function PractitionerProfile() {
  const { doctor } = await requireDoctor();
  const v = await verificationState(doctor.id);
  const canSubmit = ["DRAFT", "REJECTED"].includes(v.status);
  return (
    <div className="space-y-6">
      <PageHeader title="Profile & verification" sub={`${v.typeLabel} · ${v.d.code}`} />
      <div className="card space-y-4">
        <StatusPanel status={v.status} note={v.d.statusNote} submittedAt={v.d.submittedAt} reviewedAt={v.d.reviewedAt} problems={canSubmit ? v.problems : []} />
        {canSubmit && <ActionForm action={submitForVerification} submit="Submit for verification" className="space-y-2"><p className="text-xs text-charcoal-500">An administrator checks your documents and your registration with the issuing council before patients can book you.</p></ActionForm>}
      </div>
      <div className="card"><h2 className="section-title mb-3">Your profile</h2><ProfileForm d={v.d} name={v.d.user.name} action={saveMyProfile} /></div>
      <div className="card space-y-4">
        <h2 className="section-title">Verification documents</h2>
        <DocumentList docs={v.d.documents} removeAction={canSubmit ? deleteMyDocument : undefined} />
        <ActionForm action={uploadMyDocument} submit="Upload" resetOnSuccess encType="multipart/form-data" className="grid gap-3 md:grid-cols-4 md:items-end">
          <Select label="Document type" name="kind" required options={Object.entries(DOCUMENT_KINDS) as [string, string][]} />
          <Field label="Title (optional)" name="title" />
          <label className="block"><span className="label">File (PDF, JPG, PNG, max 10 MB)</span><input className="input" type="file" name="file" required accept="application/pdf,image/jpeg,image/png,image/webp" /></label>
        </ActionForm>
        <p className="text-xs text-charcoal-500">Documents are stored privately and seen only by you and the PARMSUKH staff who verify practitioners.</p>
      </div>
    </div>
  );
}
