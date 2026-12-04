import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Field, PageHeader, Select } from "@/components/ui";
import { createPractitioner } from "@/app/actions/admin-practitioners";
import { PRACTICE_TYPES } from "@/lib/practitioners";

export default async function NewPractitioner() {
  await requirePermission("doctors:manage");
  return (
    <div className="max-w-3xl">
      <PageHeader title="Add practitioner" sub="Creates the practitioner's login. Complete the profile, locations, hours and documents on the next page, then verify. Practitioners can also register themselves." />
      <div className="card">
        <ActionForm action={createPractitioner} submit="Create practitioner">
          <div className="grid gap-4 md:grid-cols-2">
            <Select label="Category" name="practiceType" required options={Object.entries(PRACTICE_TYPES) as [string, string][]} />
            <Field label="Name shown to patients" name="name" required />
            <Field label="Login email" name="email" type="email" required />
            <Field label="Mobile" name="mobile" />
            <Field label="Initial password (min 10 chars)" name="password" type="password" required minLength={10} />
          </div>
        </ActionForm>
      </div>
    </div>
  );
}
