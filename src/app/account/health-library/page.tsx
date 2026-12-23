import Link from "next/link";
import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { Empty, PageHeader } from "@/components/ui";
import { grantState } from "@/lib/health-library";
import { LIBRARY_PATH, conditionHref } from "@/lib/url-map";
import { fmtDateTime } from "@/lib/format";
import { LOCALES } from "@/i18n/config";
import { getLocale, getT } from "@/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("healthLibrary.account.title") };
}

/** A member's premium library access: what is unlocked now, until when, and the full unlock and request history. */
export default async function MyLibraryAccess() {
  const { session } = await requirePatient();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const [grants, requests] = await Promise.all([
    db.libraryAccess.findMany({ where: { userId: session.uid }, orderBy: { createdAt: "desc" } }),
    db.libraryAccessRequest.findMany({ where: { userId: session.uid }, orderBy: { createdAt: "desc" } }),
  ]);
  const ids = [...grants.map((g) => g.conditionId), ...requests.map((r) => r.conditionId)].filter((x): x is string => !!x);
  const entries = new Map((await db.healthCondition.findMany({ where: { id: { in: ids } }, select: { id: true, name: true, slug: true, status: true } })).map((c) => [c.id, c]));
  const what = (conditionId: string | null) => {
    if (!conditionId) return t("healthLibrary.access.allGuides");
    const c = entries.get(conditionId);
    return c ? (c.status === "PUBLISHED" ? <Link className="underline" href={conditionHref(c.slug)}>{c.name}</Link> : c.name) : "—";
  };
  return (
    <div className="space-y-6">
      <PageHeader title={t("healthLibrary.account.title")} sub={t("healthLibrary.account.sub")} actions={<Link href={LIBRARY_PATH} className="btn-outline">{t("healthLibrary.account.browse")}</Link>} />
      <div className="card" data-testid="my-library-access">
        <h2 className="section-title">{t("healthLibrary.account.unlocks")}</h2>
        {grants.length === 0 ? <Empty>{t("healthLibrary.account.none")}</Empty> : (
          <ul className="mt-2 divide-y divide-ivory-200 text-sm">{grants.map((g) => (
            <li key={g.id} className="flex flex-wrap justify-between gap-2 py-2" data-testid="my-grant">
              <span>{what(g.scope === "ALL" ? null : g.conditionId)}</span>
              <span className="text-charcoal-600">{fmtDateTime(g.startsAt, intl)} → {g.expiresAt ? fmtDateTime(g.expiresAt, intl) : t("healthLibrary.access.noEnd")}</span>
              <span className="font-medium">{t(`healthLibrary.access.st.${grantState(g)}`)}</span>
            </li>
          ))}</ul>
        )}
      </div>
      <div className="card" data-testid="my-library-requests">
        <h2 className="section-title">{t("healthLibrary.account.requests")}</h2>
        {requests.length === 0 ? <p className="text-sm text-charcoal-500">{t("healthLibrary.account.noRequests")}</p> : (
          <ul className="mt-2 divide-y divide-ivory-200 text-sm">{requests.map((r) => (
            <li key={r.id} className="flex flex-wrap justify-between gap-2 py-2"><span>{what(r.conditionId)}</span><span className="text-charcoal-600">{fmtDateTime(r.createdAt, intl)}</span><span className="font-medium">{t(`healthLibrary.account.request.${r.status}`)}</span></li>
          ))}</ul>
        )}
        <p className="mt-3 text-xs text-charcoal-500">{t("healthLibrary.account.howItWorks")}</p>
      </div>
    </div>
  );
}
