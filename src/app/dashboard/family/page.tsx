import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { removeFamilyMember, saveFamilyMember } from "@/app/actions/family";
import { ActionForm } from "@/components/action-form";
import { Field, PageHeader, Select } from "@/components/ui";
import { ageOnDate, RELATIONSHIPS } from "@/lib/practitioners";
import { istNow } from "@/lib/format";

export default async function MyFamily() {
  const { patient } = await requirePatient();
  const today = istNow().date;
  const members = await db.familyMember.findMany({ where: { patientId: patient.id, active: true }, orderBy: { createdAt: "asc" } });
  const rel = Object.entries(RELATIONSHIPS) as [string, string][];
  return (
    <div className="space-y-6">
      <PageHeader title="My Family" sub="Add the people you book appointments for. We keep only their name, date of birth and relationship to you – never health details." />
      <div className="space-y-4" data-testid="family-list">
        {members.map((m) => (
          <div key={m.id} className="card space-y-3">
            <div className="text-sm text-charcoal-500">{RELATIONSHIPS[m.relationship as keyof typeof RELATIONSHIPS] ?? m.relationship} · age {ageOnDate(m.dob, today)}{ageOnDate(m.dob, today) < 18 ? " · you attend appointments with them" : ""}</div>
            <ActionForm action={saveFamilyMember} submit="Save" className="grid gap-3 md:grid-cols-5 md:items-end">
              <input type="hidden" name="id" value={m.id} />
              <Field label="First name" name="firstName" required defaultValue={m.firstName} />
              <Field label="Last name" name="lastName" defaultValue={m.lastName} />
              <Field label="Date of birth" name="dob" type="date" required defaultValue={m.dob} max={today} />
              <Select label="Relationship" name="relationship" required options={rel} defaultValue={m.relationship} />
            </ActionForm>
            <ActionForm action={removeFamilyMember} submit={`Remove ${m.firstName}`} submitClass="btn-ghost btn-sm text-red-700" className="flex items-center gap-2"><input type="hidden" name="id" value={m.id} /></ActionForm>
          </div>
        ))}
        {!members.length && <p className="text-sm text-charcoal-500">No family members yet.</p>}
      </div>
      <div className="card">
        <h2 className="section-title mb-3">Add a family member</h2>
        <ActionForm action={saveFamilyMember} submit="Add family member" resetOnSuccess className="grid gap-3 md:grid-cols-5 md:items-end">
          <Field label="First name" name="firstName" required />
          <Field label="Last name" name="lastName" />
          <Field label="Date of birth" name="dob" type="date" required max={today} />
          <Select label="Relationship" name="relationship" required options={rel} />
        </ActionForm>
        <p className="mt-2 text-xs text-charcoal-500">By adding someone you confirm you may arrange appointments for them: you are the parent or guardian of a child, or the adult has agreed.</p>
      </div>
    </div>
  );
}
