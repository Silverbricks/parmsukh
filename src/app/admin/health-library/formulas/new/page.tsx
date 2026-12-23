import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { FormulaForm } from "@/components/health-library/formula-form";
import { getT } from "@/i18n/server";

export default async function NewFormula({ searchParams }: { searchParams: Promise<{ condition?: string }> }) {
  await requirePermission("content:edit");
  const [t, { condition }] = await Promise.all([getT(), searchParams]);
  const conditions = await db.healthCondition.findMany({ where: { status: { not: "WITHDRAWN" } }, select: { id: true, name: true }, orderBy: { name: "asc" } });
  return (
    <div className="space-y-6">
      <PageHeader title={t("healthLibrary.formulaAdmin.newTitle")} sub={t("healthLibrary.formulaAdmin.newSub")} />
      <div className="card"><FormulaForm conditions={conditions} conditionId={condition} /></div>
    </div>
  );
}
