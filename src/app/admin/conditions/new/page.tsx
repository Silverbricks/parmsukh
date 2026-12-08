import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { ConditionForm } from "@/components/condition-form";
import { getT } from "@/i18n/server";

export default async function NewCondition() {
  await requirePermission("content:edit");
  const t = await getT();
  return (
    <div className="space-y-6">
      <PageHeader title={t("adminContent.conditions.newTitle")} sub={t("adminContent.common.newSub")} />
      <div className="card"><ConditionForm /></div>
    </div>
  );
}
