import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getSession } from "@/lib/auth";
import { isAdminPortalRole } from "@/lib/session";
import { featureState } from "@/lib/features";
import { effectiveStatus, moduleByKey, switchable } from "@/lib/modules";
import { fmtDateTime } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export async function generateMetadata(): Promise<Metadata> {
  return { robots: { index: false, follow: false } };
}

const NOTICE: Record<string, [string, string]> = {
  COMING_SOON: ["comingSoon", "comingSoonText"],
  MAINTENANCE: ["maintenance", "maintenanceText"],
  UNAVAILABLE: ["unavailable", "unavailableText"],
};

/**
 * The notice served at a module's addresses while it is not live (the middleware rewrites them here: see
 * lib/modules.ts gate). Inactive, archived and staff-only modules answer "not found", as if they did not exist.
 * The status comes from the saved state, never from the address.
 */
export default async function Unavailable({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const m = moduleByKey(key);
  if (!m || !switchable(m)) notFound();
  const [st, s, t, locale] = await Promise.all([featureState(m.key), getSession(), getT(), getLocale()]);
  const status = effectiveStatus(m, st);
  const notice = NOTICE[status];
  if (!notice) notFound();
  const name = t(`home.modules.${m.key}`);
  const staff = isAdminPortalRole(s?.role);
  return (
    <div className="container-p max-w-2xl py-16 text-center" data-testid="feature-notice" data-status={status}>
      <h1 className="text-3xl font-semibold">{t(`home.notice.${notice[0]}`, { name })}</h1>
      <p className="mt-3 text-charcoal-700">{t(`home.notice.${notice[1]}`)}</p>
      {status === "COMING_SOON" && st.launchAt && <p className="mt-2 text-charcoal-700" data-testid="feature-launch">{t("home.notice.launch", { date: fmtDateTime(new Date(st.launchAt), LOCALES[locale].intl) })}</p>}
      {st.announcement && <p className="mt-4 whitespace-pre-line rounded-lg bg-ivory-100 p-3 text-left text-sm" data-testid="feature-announcement">{st.announcement}</p>}
      {staff && <p className="mt-4 text-sm text-charcoal-500">{t("home.notice.staffPreview", { status: t(`home.notice.status.${status}`) })}</p>}
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/" className="btn-outline">{t("home.notice.back")}</Link>
        {st.feedback && <Link href="/contact" className="btn-ghost">{t("home.notice.feedback")}</Link>}
      </div>
    </div>
  );
}
