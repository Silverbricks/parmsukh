import Link from "next/link";
import { clinicalAudit, requireClinical } from "@/lib/clinical-access";
import { loadClinicalRecord } from "@/lib/clinical-record";
import { CLINICAL_TABS, ClinicalRecordView, type ClinicalTab } from "@/components/clinical-record-view";
import { Notice } from "@/components/ui";
import { istNow } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export const dynamic = "force-dynamic";

/** Break-glass view for a Super Admin with an open grant: read-only, every tab view audited. Without a grant: back to Manage. */
export default async function BreakGlassRecord({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const tab = (CLINICAL_TABS as readonly string[]).includes(sp.tab ?? "") ? (sp.tab as ClinicalTab) : "overview";
  const actor = await requireClinical(id, "VIEW_PATIENTS", "admin");
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const record = await loadClinicalRecord(actor, id);
  await clinicalAudit(actor, "VIEW", id, { tab });
  return (
    <div className="space-y-4">
      <Link href={`/admin/manage-patients/${id}`} className="btn-ghost">← {t("registry.action.manage")}</Link>
      <Notice tone="warn"><span data-testid="break-glass-banner">{t("clinical.record.breakGlass")}</span></Notice>
      <ClinicalRecordView record={record} tab={tab} href={(k) => `/admin/manage-patients/${id}/record?tab=${k}`} perms={[]} systems={[]} writable={false} readAll appointments={[]}
        t={t} intl={LOCALES[locale].intl} today={istNow().date} />
    </div>
  );
}
