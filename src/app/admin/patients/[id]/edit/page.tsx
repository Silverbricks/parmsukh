import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { Field, PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/action-form";
import { adminUpdatePatient } from "@/app/actions/registry";
import { getT } from "@/i18n/server";
import { displayName } from "@/lib/registry-rules";
import { PatientFields } from "../../patient-fields";
import { RegistryNav } from "../registry-nav";

export default async function EditPatient({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requirePermission("patients:create");
  const t = await getT();
  const p = await db.patient.findUnique({ where: { id } });
  if (!p) notFound();
  return (
    <div className="space-y-6">
      <RegistryNav id={id} active="edit" t={t} canEdit />
      <PageHeader title={`${t("registry.action.edit")}: ${displayName(p, (c) => t(`registry.title.${c}`))}`} sub={t("registry.admin.editSub")} />
      <div className="card">
        <ActionForm action={adminUpdatePatient} submit={t("common.save")} className="space-y-6">
          <input type="hidden" name="id" value={p.id} />
          <PatientFields t={t} v={p} emailLocked={!!p.userId} />
          <Field label={t("registry.admin.reason")} name="reason" required maxLength={300} hint={t("registry.admin.reasonHint")} />
        </ActionForm>
      </div>
    </div>
  );
}
