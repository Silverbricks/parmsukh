import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { removeFamilyMember, saveFamilyMember } from "@/app/actions/family";
import { ActionForm } from "@/components/action-form";
import { Field, PageHeader, Select } from "@/components/ui";
import { ageOnDate, RELATIONSHIPS } from "@/lib/practitioners";
import { istNow } from "@/lib/format";
import { getT } from "@/i18n/server";

export default async function MyFamily() {
  const { patient } = await requirePatient();
  const t = await getT();
  const today = istNow().date;
  const members = await db.familyMember.findMany({ where: { patientId: patient.id, active: true }, orderBy: { createdAt: "asc" } });
  const rel = (Object.entries(RELATIONSHIPS) as [string, string][]).map(([k, v]) => [k, t.label("labels.relationship", k, v)] as [string, string]);
  return (
    <div className="space-y-6">
      <PageHeader title={t("dashboard.family.title")} sub={t("dashboard.family.sub")} />
      <div className="space-y-4" data-testid="family-list">
        {members.map((m) => (
          <div key={m.id} className="card space-y-3">
            <div className="text-sm text-charcoal-500">{t.label("labels.relationship", m.relationship, RELATIONSHIPS[m.relationship as keyof typeof RELATIONSHIPS] ?? m.relationship)} · {t("dashboard.family.age", { age: ageOnDate(m.dob, today) })}{ageOnDate(m.dob, today) < 18 ? t("dashboard.family.minor") : ""}</div>
            <ActionForm action={saveFamilyMember} submit={t("common.save")} className="grid gap-3 md:grid-cols-5 md:items-end">
              <input type="hidden" name="id" value={m.id} />
              <Field label={t("auth.form.firstName")} name="firstName" required defaultValue={m.firstName} />
              <Field label={t("auth.form.lastName")} name="lastName" defaultValue={m.lastName} />
              <Field label={t("auth.form.dob")} name="dob" type="date" required defaultValue={m.dob} max={today} />
              <Select label={t("dashboard.family.relationship")} name="relationship" required options={rel} defaultValue={m.relationship} />
            </ActionForm>
            <ActionForm action={removeFamilyMember} submit={t("dashboard.family.remove", { name: m.firstName })} submitClass="btn-ghost btn-sm text-red-700" className="flex items-center gap-2"><input type="hidden" name="id" value={m.id} /></ActionForm>
          </div>
        ))}
        {!members.length && <p className="text-sm text-charcoal-500">{t("dashboard.family.none")}</p>}
      </div>
      <div className="card">
        <h2 className="section-title mb-3">{t("dashboard.family.add")}</h2>
        <ActionForm action={saveFamilyMember} submit={t("dashboard.family.addButton")} resetOnSuccess className="grid gap-3 md:grid-cols-5 md:items-end">
          <Field label={t("auth.form.firstName")} name="firstName" required />
          <Field label={t("auth.form.lastName")} name="lastName" />
          <Field label={t("auth.form.dob")} name="dob" type="date" required max={today} />
          <Select label={t("dashboard.family.relationship")} name="relationship" required options={rel} />
        </ActionForm>
        <p className="mt-2 text-xs text-charcoal-500">{t("dashboard.family.confirm")}</p>
      </div>
    </div>
  );
}
