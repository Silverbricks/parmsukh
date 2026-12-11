import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { getT } from "@/i18n/server";
import { RecordForm } from "../record-form";

export default async function NewEmergencyRecord() {
  await requirePermission("emergency:manage");
  const t = await getT();
  const [countries, regions] = await Promise.all([
    db.country.findMany({ orderBy: { name: "asc" }, select: { code: true, name: true } }),
    db.region.findMany({ orderBy: { code: "asc" }, select: { code: true, name: true, countryCode: true } }),
  ]);
  return (
    <div className="space-y-6">
      <Link href="/admin/emergency-services" className="text-sm text-forest-800 underline">← {t("emergency.admin.back")}</Link>
      <PageHeader title={t("emergency.admin.new")} sub={t("emergency.admin.newSub")} />
      <div className="card"><RecordForm t={t} countries={countries} regions={regions} /></div>
    </div>
  );
}
