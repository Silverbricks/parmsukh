import Link from "next/link";
import { notFound } from "next/navigation";
import { requireDoctor } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { PageHeader } from "@/components/ui";
import { PrivateStatusBadge, PrivateThread } from "@/components/private-thread";
import { practitionerPrivateAction } from "@/app/actions/private-enquiry";
import { concernTitle, practitionerEnquiry } from "@/lib/private-data";
import { isPrivateRef } from "@/lib/private-enquiries";
import { healthDataReady } from "@/lib/secure-data";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ ref: string }> };

/** An assigned private enquiry: read it, ask for more information, give general guidance or offer an appointment. */
export default async function PractitionerPrivateDetail({ params }: P) {
  const { session, doctor } = await requireDoctor();
  const [{ ref }, t, locale] = await Promise.all([params, getT(), getLocale()]);
  if (!isPrivateRef(ref) || !doctor.verified || doctor.status !== "APPROVED") notFound();
  if (!healthDataReady()) return <p className="card" data-testid="private-unavailable">{t("mens.err.unavailable")}</p>;
  const e = await practitionerEnquiry(ref, session, doctor.id);
  if (!e) notFound();
  const title = await concernTitle(e.concern);
  return (
    <div className="space-y-6">
      <PageHeader title={`${t("mens.admin.enquiry")} ${e.ref}`} sub={e.displayName} actions={<Link href="/practitioner/private-enquiries" className="btn-outline">{t("mens.admin.back")}</Link>} />
      <div className="flex items-center gap-3"><PrivateStatusBadge t={t} status={e.status} />{e.priority === "PROMPT" && <span className="badge bg-amber-100 text-amber-900">{t("mens.priority.PROMPT")}</span>}</div>
      <PrivateThread t={t} e={e} intl={LOCALES[locale].intl} concernTitle={title} />
      {e.status !== "CLOSED" && (
        <div className="card space-y-2">
          <h2 className="font-semibold">{t("mens.practitioner.replyTitle")}</h2>
          <ActionForm action={practitionerPrivateAction} submit={t("mens.admin.send")} resetOnSuccess>
            <input type="hidden" name="ref" value={e.ref} />
            <select className="input" name="kind" defaultValue="GUIDANCE" aria-label={t("mens.admin.kind")} data-testid="practitioner-kind">
              {(["GUIDANCE", "INFO_REQUEST", "APPOINTMENT_OFFER", "MESSAGE"] as const).map((k) => <option key={k} value={k}>{t(`mens.kind.${k}`)}</option>)}
            </select>
            <textarea className="textarea" name="body" rows={5} maxLength={3000} aria-label={t("mens.admin.body")} />
            <p className="text-xs text-charcoal-600">{t("mens.practitioner.hint")}</p>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="close" /> {t("mens.practitioner.close")}</label>
          </ActionForm>
        </div>
      )}
    </div>
  );
}
