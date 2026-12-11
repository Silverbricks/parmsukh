import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { PageHeader } from "@/components/ui";
import { PrivateStatusBadge, PrivateThread } from "@/components/private-thread";
import { memberPrivateAction } from "@/app/actions/private-enquiry";
import { concernTitle, memberEnquiry } from "@/lib/private-data";
import { NICKNAME_MAX, isPrivateRef, memberMayErase } from "@/lib/private-enquiries";
import { healthDataReady } from "@/lib/secure-data";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ ref: string }> };

/** One of the member's private enquiries: the thread, a reply, privacy settings, closing and erasing (SRS §6). */
export default async function MyPrivateEnquiry({ params }: P) {
  const { session } = await requirePatient();
  const [{ ref }, t, locale] = await Promise.all([params, getT(), getLocale()]);
  if (!isPrivateRef(ref)) notFound();
  if (!healthDataReady()) return <p className="card" data-testid="private-unavailable">{t("mens.err.unavailable")}</p>;
  const e = await memberEnquiry(ref, session.uid);
  if (!e) notFound();
  await db.privateEnquiryMessage.updateMany({ where: { enquiryId: e.id, readByMember: false }, data: { readByMember: true } });
  const title = await concernTitle(e.concern);
  const hidden = (k: string) => <><input type="hidden" name="ref" value={e.ref} /><input type="hidden" name="op" value={k} /></>;
  const nickname = e.hideName && e.displayName !== "Private member" ? e.displayName : "";
  return (
    <div className="space-y-6">
      <PageHeader title={`${t("mens.admin.enquiry")} ${e.ref}`} sub={t("mens.dashboard.detailSub")} actions={<Link href="/account/private-enquiries" className="btn-outline">{t("mens.admin.back")}</Link>} />
      <PrivateStatusBadge t={t} status={e.status} />
      <PrivateThread t={t} e={e} intl={LOCALES[locale].intl} concernTitle={title} />
      {e.status === "APPOINTMENT_OFFERED" && <Link href="/appointments/book" className="btn-primary" data-testid="private-book">{t("mens.help.book")}</Link>}
      {!e.erasedAt && e.status !== "CLOSED" && (
        <div className="card space-y-2">
          <h2 className="font-semibold">{t("mens.dashboard.replyTitle")}</h2>
          <ActionForm action={memberPrivateAction} submit={t("mens.admin.send")} resetOnSuccess>
            {hidden("reply")}
            <textarea className="textarea" name="body" rows={4} required maxLength={3000} aria-label={t("mens.dashboard.replyTitle")} />
            <p className="text-xs text-charcoal-600">{t("mens.dashboard.replyHint")}</p>
          </ActionForm>
        </div>
      )}
      {!e.erasedAt && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="card space-y-2" data-testid="private-privacy">
            <h2 className="font-semibold">{t("mens.dashboard.privacyTitle")}</h2>
            <p className="text-sm text-charcoal-700">{t("mens.form.identityMember")}</p>
            <ActionForm action={memberPrivateAction} submit={t("common.save")}>
              {hidden("privacy")}
              <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="hideName" defaultChecked={e.hideName} className="mt-1" /> {t("mens.form.hideName")}</label>
              <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="hideMemberId" defaultChecked={e.hideMemberId} className="mt-1" /> {t("mens.form.hideMemberId")}</label>
              <label className="block"><span className="label">{t("mens.form.nickname")}</span><input className="input" name="nickname" maxLength={NICKNAME_MAX} defaultValue={nickname} /></label>
              <label className="block"><span className="label">{t("mens.form.contactPref")}</span>
                <select className="input" name="contactPref" defaultValue={e.contactPref}>{(["ACCOUNT", "EMAIL", "PHONE"] as const).map((k) => <option key={k} value={k}>{t(`mens.contact.${k}`)}</option>)}</select></label>
              <label className="block"><span className="label">{t("mens.form.phone")}</span><input className="input" name="phone" type="tel" maxLength={20} defaultValue={e.phone} /></label>
              <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="shareConsent" defaultChecked={e.shareConsent} className="mt-1" /> {t("mens.form.shareConsent")}</label>
            </ActionForm>
          </div>
          <div className="space-y-4">
            {e.status !== "CLOSED" && (
              <div className="card space-y-2">
                <h2 className="font-semibold">{t("mens.dashboard.closeTitle")}</h2>
                <ActionForm action={memberPrivateAction} submit={t("mens.dashboard.close")} submitClass="btn-outline">{hidden("close")}</ActionForm>
              </div>
            )}
            <div className="card space-y-2" data-testid="private-delete">
              <h2 className="font-semibold">{t("mens.dashboard.deleteTitle")}</h2>
              {memberMayErase(e) ? (
                <>
                  <p className="text-sm text-charcoal-700">{t("mens.dashboard.eraseText")}</p>
                  <ActionForm action={memberPrivateAction} submit={t("mens.dashboard.erase")} submitClass="btn-ghost text-red-700">{hidden("erase")}</ActionForm>
                </>
              ) : e.deletionRequestedAt ? <p className="text-sm">{t("mens.ok.deletionRequested")}</p> : (
                <>
                  <p className="text-sm text-charcoal-700">{t("mens.dashboard.requestText")}</p>
                  <ActionForm action={memberPrivateAction} submit={t("mens.dashboard.requestDeletion")} submitClass="btn-outline">{hidden("requestDeletion")}</ActionForm>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
