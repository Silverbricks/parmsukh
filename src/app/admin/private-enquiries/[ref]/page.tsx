import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { ActionForm } from "@/components/action-form";
import { PageHeader } from "@/components/ui";
import { PrivateStatusBadge, PrivateThread } from "@/components/private-thread";
import { staffPrivateAction } from "@/app/actions/private-enquiry";
import { concernTitle, staffEnquiry } from "@/lib/private-data";
import { PRIVATE_STATUSES, isPrivateRef } from "@/lib/private-enquiries";
import { healthDataReady } from "@/lib/secure-data";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ ref: string }> };
export async function generateMetadata({ params }: P) {
  return { title: (await params).ref };
}

/** One private enquiry for the coordinator. Opening it writes an audit entry; revealing who sent it writes another. */
export default async function PrivateEnquiryDetail({ params }: P) {
  const s = await requirePermission("private:manage");
  const [{ ref }, t, locale] = await Promise.all([params, getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  if (!isPrivateRef(ref)) notFound();
  if (!healthDataReady()) return <p className="card" data-testid="private-unavailable">{t("mens.err.unavailable")}</p>;
  const e = await staffEnquiry(ref, s);
  if (!e) notFound();
  const [title, doctors] = await Promise.all([
    concernTitle(e.concern),
    db.doctor.findMany({ where: { active: true, verified: true, status: "APPROVED" }, orderBy: { code: "asc" }, select: { id: true, code: true, title: true, user: { select: { name: true } } } }),
  ]);
  const hidden = (k: string) => <><input type="hidden" name="ref" value={e.ref} /><input type="hidden" name="op" value={k} /></>;
  return (
    <div className="space-y-6">
      <PageHeader title={`${t("mens.admin.enquiry")} ${e.ref}`} sub={t("mens.admin.detailSub")} actions={<Link href="/admin/private-enquiries" className="btn-outline">{t("mens.admin.back")}</Link>} />
      <div className="card flex flex-wrap items-center gap-3 text-sm" data-testid="private-summary">
        <PrivateStatusBadge t={t} status={e.status} />
        {e.priority === "PROMPT" && <span className="badge bg-amber-100 text-amber-900">{t("mens.priority.PROMPT")}</span>}
        <span>{e.displayName}</span>
        <span className="text-charcoal-600">{e.userId ? t("admin.enquiries.registered") : t("admin.enquiries.guest")} · {t(`mens.contact.${e.contactPref}`)} · {e.country} · {LOCALES[e.language as keyof typeof LOCALES]?.native ?? e.language}</span>
        <span className="text-charcoal-600">{e.shareConsent ? t("mens.admin.shareYes") : t("mens.admin.shareNo")}</span>
        {e.deletionRequestedAt && <span className="badge bg-red-100 text-red-800">{t("mens.admin.deletionRequested")}</span>}
      </div>
      <PrivateThread t={t} e={e} intl={intl} concernTitle={title} />
      {!e.erasedAt && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="card space-y-2">
            <h2 className="font-semibold">{t("mens.admin.messageTitle")}</h2>
            <ActionForm action={staffPrivateAction} submit={t("mens.admin.send")} resetOnSuccess>
              {hidden("message")}
              <select className="input" name="kind" defaultValue="MESSAGE" aria-label={t("mens.admin.kind")}>
                {(["MESSAGE", "INFO_REQUEST", "GUIDANCE"] as const).map((k) => <option key={k} value={k}>{t(`mens.kind.${k}`)}</option>)}
              </select>
              <textarea className="textarea" name="body" rows={4} required maxLength={3000} aria-label={t("mens.admin.body")} />
              <p className="text-xs text-charcoal-600">{t("mens.admin.noDiagnosis")}</p>
            </ActionForm>
          </div>
          <div className="space-y-4">
            <div className="card space-y-2">
              <h2 className="font-semibold">{t("mens.admin.assignTitle")}</h2>
              {!e.shareConsent && <p className="text-sm text-amber-900">{t("mens.err.noShareConsent")}</p>}
              <ActionForm action={staffPrivateAction} submit={t("mens.admin.assign")} className="flex flex-wrap items-end gap-2">
                {hidden("assign")}
                <select className="input w-64" name="doctorId" defaultValue={e.assignedDoctorId ?? ""} aria-label={t("mens.admin.practitioner")} data-testid="assign-doctor">
                  <option value="">{t("mens.admin.nobody")}</option>
                  {doctors.map((d) => <option key={d.id} value={d.id}>{d.title} {d.user.name} ({d.code})</option>)}
                </select>
              </ActionForm>
            </div>
            <div className="card space-y-2">
              <h2 className="font-semibold">{t("mens.admin.statusTitle")}</h2>
              <ActionForm action={staffPrivateAction} submit={t("common.save")} className="flex flex-wrap items-end gap-2">
                {hidden("status")}
                <select className="input w-64" name="status" defaultValue={e.status} aria-label={t("mens.admin.statusTitle")}>{Object.entries(PRIVATE_STATUSES).map(([k, v]) => <option key={k} value={k}>{t.label("mens.status", k, v)}</option>)}</select>
              </ActionForm>
            </div>
          </div>
        </div>
      )}
      <div className="grid gap-4 lg:grid-cols-2">
        {can(s.role, "private:identity") && !e.erasedAt && (
          <div className="card space-y-2" data-testid="identity-card">
            <h2 className="font-semibold">{t("mens.admin.identityTitle")}</h2>
            <p className="text-sm text-charcoal-700">{t("mens.admin.identityText")}</p>
            <ActionForm action={staffPrivateAction} submit={t("mens.admin.reveal")} submitClass="btn-outline">{hidden("identity")}</ActionForm>
          </div>
        )}
        {!e.erasedAt && (e.deletionRequestedAt || e.status === "CLOSED") && (
          <div className="card space-y-2">
            <h2 className="font-semibold">{t("mens.admin.eraseTitle")}</h2>
            <p className="text-sm text-charcoal-700">{t("mens.admin.eraseText")}</p>
            <ActionForm action={staffPrivateAction} submit={t("mens.admin.erase")} submitClass="btn-ghost text-red-700">{hidden("erase")}</ActionForm>
          </div>
        )}
      </div>
    </div>
  );
}
