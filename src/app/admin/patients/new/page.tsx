import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { PageHeader, Select } from "@/components/ui";
import { ActionForm } from "@/components/action-form";
import { adminCreatePatient } from "@/app/actions/registry";
import { getT } from "@/i18n/server";
import { ConcernFields, PatientFields } from "../patient-fields";

export default async function AddPatient() {
  await requirePermission("patients:create");
  const t = await getT();
  return (
    <div className="space-y-6">
      <Link href="/admin/patients" className="btn-ghost">← {t("admin.nav.patients")}</Link>
      <PageHeader title={t("registry.admin.add")} sub={t("registry.admin.addSub")} />
      <div className="card">
        <ActionForm action={adminCreatePatient} submit={t("registry.admin.create")} className="space-y-6">
          <PatientFields t={t} />
          <ConcernFields t={t} />
          <fieldset className="grid gap-4 md:grid-cols-2">
            <legend className="mb-2 font-semibold">{t("registry.admin.identityTitle")}</legend>
            <Select label={t("registry.preview.method")} name="method" options={[["ADMIN", t("registry.method.ADMIN")], ["GUEST", t("registry.method.GUEST")]]} />
            <Select label={t("registry.admin.identityMethod")} name="identityMethod" options={["IN_PERSON", "PHONE", "DOCUMENT"].map((c) => [c, t(`registry.identity.${c}`)] as [string, string])} />
            <label className="flex items-start gap-2 text-sm md:col-span-2"><input type="checkbox" name="identityChecked" required className="mt-1" /> {t("admin.patients.identityChecked")}</label>
          </fieldset>
        </ActionForm>
      </div>
    </div>
  );
}
