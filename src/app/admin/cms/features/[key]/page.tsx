import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { StepUpNotice } from "@/components/step-up-notice";
import { ActionForm } from "@/components/action-form";
import { Area, Field, PageHeader, Select } from "@/components/ui";
import { fmtDateTime } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { saveFeature } from "@/app/actions/features";
import { featureState } from "@/lib/features";
import { FEATURE_AUDIENCES, FEATURE_STATUSES, moduleByKey, switchable } from "@/lib/modules";
import { statusText } from "@/components/cms/status-text";

/** The launch time as a datetime-local value in India time. */
const indiaInput = (iso: string | null) => (iso ? new Date(Date.parse(iso) + 330 * 60_000).toISOString().slice(0, 16) : "");

/** Feature Control Centre: one module (Master CMS V2 phase 2). Super Admin only; every change needs a reason and is audited. */
export default async function FeatureEdit({ params }: { params: Promise<{ key: string }> }) {
  const s = await requirePermission("features:manage");
  const { key } = await params;
  const m = moduleByKey(key);
  if (!m || !switchable(m)) notFound();
  const t = await getT();
  const intl = LOCALES[await getLocale()].intl;
  const st = await featureState(m.key);
  const history = await db.auditLog.findMany({ where: { action: "FEATURE_CHANGED", entity: "Feature", entityId: m.key }, orderBy: { createdAt: "desc" }, take: 20, select: { id: true, createdAt: true, meta: true, user: { select: { name: true } } } });
  const name = t(`home.modules.${m.key}`);
  return (
    <div className="space-y-6">
      <PageHeader title={`${t("adminCms.features.title")}: ${name}`} sub={t("adminCms.features.intro")} />
      <Link href="/admin/cms" className="text-sm text-forest-700 hover:underline">{t("adminCms.features.back")}</Link>
      <StepUpNotice t={t} s={s} next={`/admin/cms/features/${m.key}`} />
      <div className="card text-sm" data-testid="feature-now">
        <p><b>{t("adminCms.features.status")}:</b> <span data-testid="feature-status">{statusText(t, m, st)}</span></p>
        <p className="mt-1"><b>{t("adminCms.features.addresses")}:</b> {m.paths.join(", ")}</p>
        {m.admin && <p className="mt-1"><Link className="text-forest-700 hover:underline" href={m.admin}>{t("adminCms.features.manage")}</Link></p>}
      </div>
      <div className="card" data-testid="feature-form">
        <ActionForm action={saveFeature} submit={t("adminCms.features.save")} className="space-y-3">
          <input type="hidden" name="key" value={m.key} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Select label={t("adminCms.features.status")} name="status" required defaultValue={st.status} options={FEATURE_STATUSES.map((x) => [x, t(`adminCms.features.status_.${x}`)] as [string, string])} />
            <Select label={t("adminCms.features.audience")} name="audience" required defaultValue={st.audience} options={FEATURE_AUDIENCES.map((x) => [x, t(`adminCms.features.audience_.${x}`)] as [string, string])} />
          </div>
          <Field label={t("adminCms.features.launchAt")} name="launchAt" type="datetime-local" defaultValue={indiaInput(st.launchAt)} hint={t("adminCms.features.launchHint")} />
          <Area label={t("adminCms.features.announcement")} name="announcement" defaultValue={st.announcement} rows={3} />
          <p className="-mt-2 text-xs text-charcoal-500">{t("adminCms.features.announcementHint")}</p>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="feedback" defaultChecked={st.feedback} /> {t("adminCms.features.feedback")}</label>
          <Field label={t("adminCms.features.reason")} name="reason" required minLength={3} maxLength={500} hint={t("adminCms.features.reasonHint")} />
        </ActionForm>
      </div>
      <section className="card" data-testid="feature-history">
        <h2 className="section-title">{t("adminCms.features.history")}</h2>
        {history.length === 0 ? <p className="mt-2 text-sm italic">{t("adminCms.features.noHistory")}</p> : (
          <ul className="mt-2 space-y-2 text-sm">{history.map((h) => {
            let meta: { before?: { status?: string }; after?: { status?: string; audience?: string }; reason?: string } = {};
            try { meta = JSON.parse(h.meta ?? "{}"); } catch { meta = {}; }
            return (
              <li key={h.id}>
                <span className="text-charcoal-500">{t("adminCms.features.by", { name: h.user?.name ?? "–", when: fmtDateTime(h.createdAt, intl) })}</span>
                {" · "}{meta.after?.status ? t(`adminCms.features.status_.${meta.after.status}`) : ""}
                {meta.before?.status ? ` (${t("adminCms.features.previous", { status: t(`adminCms.features.status_.${meta.before.status}`) })})` : ""}
                {meta.reason ? ` · ${meta.reason}` : ""}
              </li>
            );
          })}</ul>
        )}
      </section>
    </div>
  );
}
