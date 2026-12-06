import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { ConditionForm } from "@/components/condition-form";

export default async function NewCondition() {
  await requirePermission("content:edit");
  return (
    <div className="space-y-6">
      <PageHeader title="New condition page" sub="Saved as a draft. Submit it when complete; another reviewer must approve it before it is published." />
      <div className="card"><ConditionForm /></div>
    </div>
  );
}
