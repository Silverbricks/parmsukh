import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Field, PageHeader, Select } from "@/components/ui";
import { createPractitioner } from "@/app/actions/admin-practitioners";
import { PRACTICE_TYPES } from "@/lib/practitioners";
import { getT } from "@/i18n/server";

export default async function NewPractitioner() {
  await requirePermission("doctors:manage");
  const t = await getT();
  return (
    <div className="max-w-3xl">
      <PageHeader title={t("admin.practitioners.add")} sub={t("admin.newPractitioner.sub")} />
      <div className="card">
        <ActionForm action={createPractitioner} submit={t("admin.newPractitioner.create")}>
          <div className="grid gap-4 md:grid-cols-2">
            <Select label={t("admin.newPractitioner.category")} name="practiceType" required options={Object.entries(PRACTICE_TYPES).map(([k, v]) => [k, t.label("labels.practiceType", k, v)] as [string, string])} />
            <Field label={t("admin.newPractitioner.nameShown")} name="name" required />
            <Field label={t("admin.newPractitioner.loginEmail")} name="email" type="email" required />
            <Field label={t("admin.newPractitioner.mobile")} name="mobile" />
            <Field label={t("admin.newPractitioner.initialPassword")} name="password" type="password" required minLength={8} />
          </div>
        </ActionForm>
      </div>
    </div>
  );
}
