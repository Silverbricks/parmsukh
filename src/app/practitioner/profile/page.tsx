import { requireDoctor } from "@/lib/auth";
import { openHomeAddress, verificationState } from "@/lib/practitioner-data";
import { profileCompletion } from "@/lib/practitioner-rules";
import { deleteMyDocument, saveMyProfile, submitForVerification, uploadMyDocument } from "@/app/actions/practitioner";
import { ActionForm } from "@/components/action-form";
import { DocumentList, ProfileForm, StatusPanel } from "@/components/practitioner-forms";
import { Field, PageHeader, Select } from "@/components/ui";
import { LanguagePreference } from "@/components/language-preference";
import { DOCUMENT_KINDS } from "@/lib/practitioners";
import { getT } from "@/i18n/server";

export default async function PractitionerProfile() {
  const { doctor } = await requireDoctor();
  const v = await verificationState(doctor.id);
  const canSubmit = ["DRAFT", "REJECTED"].includes(v.status);
  const t = await getT();
  const home = await openHomeAddress(v.d.homeAddressEnc);
  const done = profileCompletion({ ...v.d, mobile: v.d.user.mobile }, v.d.documents, v.d.availability.length, v.d.locations.filter((l) => l.active).length);
  return (
    <div className="space-y-6">
      <PageHeader title={t("practitionerPortal.profile.title")} sub={`${t.label("labels.practiceType", v.d.practiceType, v.typeLabel)} · ${v.d.practitionerNo ?? v.d.code}`} />
      <div className="card space-y-4">
        <StatusPanel status={v.status} note={v.d.statusNote} submittedAt={v.d.submittedAt} reviewedAt={v.d.reviewedAt} problems={canSubmit ? v.problems : []} />
        {canSubmit && <ActionForm action={submitForVerification} submit={t("practitionerPortal.profile.submit")} className="space-y-2"><p className="text-xs text-charcoal-500">{t("practitionerPortal.profile.submitNote")}</p></ActionForm>}
      </div>
      <div className="card" data-testid="profile-completion">
        <div className="flex items-center justify-between"><h2 className="section-title">{t("practMgmt.completion.title")}</h2><b>{done.percent}%</b></div>
        <div className="mt-2 h-2 rounded bg-ivory-200"><div className="h-2 rounded bg-forest-600" style={{ width: `${done.percent}%` }} /></div>
        {done.missing.length > 0 && <p className="mt-2 text-sm text-charcoal-700">{t("practMgmt.completion.missing")} {done.missing.map((m) => t(`practMgmt.completion.item.${m}`)).join(", ")}</p>}
      </div>
      <LanguagePreference userId={v.d.userId} />
      <div className="card"><h2 className="section-title mb-3">{t("practitionerPortal.profile.yourProfile")}</h2><ProfileForm d={v.d} name={v.d.user.name} action={saveMyProfile} home={home} login={{ email: v.d.user.email, mobile: v.d.user.mobile, username: v.d.username }} /></div>
      <div className="card space-y-4">
        <h2 className="section-title">{t("practitionerPortal.profile.documents")}</h2>
        <DocumentList docs={v.d.documents} removeAction={canSubmit ? deleteMyDocument : undefined} />
        <ActionForm action={uploadMyDocument} submit={t("practitionerPortal.profile.upload")} resetOnSuccess encType="multipart/form-data" className="grid gap-3 md:grid-cols-4 md:items-end">
          <Select label={t("practitionerPortal.profile.documentType")} name="kind" required options={Object.entries(DOCUMENT_KINDS).map(([k, v]) => [k, t.label("labels.documentKind", k, v)] as [string, string])} />
          <Field label={t("practitionerPortal.profile.titleOptional")} name="title" />
          <label className="block"><span className="label">{t("practitionerPortal.profile.file")}</span><input className="input" type="file" name="file" required accept="application/pdf,image/jpeg,image/png,image/webp" /></label>
        </ActionForm>
        <p className="text-xs text-charcoal-500">{t("practitionerPortal.profile.private")}</p>
      </div>
    </div>
  );
}
