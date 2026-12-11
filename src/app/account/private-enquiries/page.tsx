import Link from "next/link";
import { db } from "@/lib/db";
import { requirePatient } from "@/lib/auth";
import { Empty, PageHeader } from "@/components/ui";
import { PrivateStatusBadge } from "@/components/private-thread";
import { claimGuestEnquiries } from "@/lib/private-data";
import { fmtDateTime } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export async function generateMetadata() {
  return { title: (await getT())("mens.dashboard.title") };
}

/** The member's private enquiries (SRS §6). Enquiries sent as a guest with this verified email are linked here first. */
export default async function MyPrivateEnquiries() {
  const { session } = await requirePatient();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const claimed = await claimGuestEnquiries(session);
  const rows = await db.privateEnquiry.findMany({
    where: { userId: session.uid }, orderBy: { lastActivityAt: "desc" },
    select: { id: true, ref: true, status: true, erasedAt: true, lastActivityAt: true, _count: { select: { messages: { where: { readByMember: false, author: { not: "MEMBER" } } } } } },
  });
  return (
    <div className="space-y-6">
      <PageHeader title={t("mens.dashboard.title")} sub={t("mens.dashboard.sub")} actions={<Link href="/health/mens-health/private-help" className="btn-primary">{t("mens.dashboard.new")}</Link>} />
      {claimed > 0 && <p className="rounded-lg bg-forest-50 p-3 text-sm text-forest-900" role="status" data-testid="private-claimed">{t("mens.dashboard.claimed", { n: claimed })}</p>}
      {rows.length === 0 ? <Empty>{t("mens.dashboard.none")}</Empty> : (
        <div className="space-y-2" data-testid="private-list">
          {rows.map((e) => (
            <Link key={e.id} href={`/account/private-enquiries/${e.ref}`} className="card flex flex-wrap items-center gap-3 hover:bg-ivory-50" data-testid={`private-${e.ref}`}>
              <b>{e.ref}</b><PrivateStatusBadge t={t} status={e.status} />
              {e._count.messages > 0 && <span className="badge bg-forest-100 text-forest-900">{t("mens.dashboard.unread", { n: e._count.messages })}</span>}
              {e.erasedAt && <span className="text-xs italic">{t("mens.dashboard.erased")}</span>}
              <span className="text-xs text-charcoal-500">{fmtDateTime(e.lastActivityAt, intl)}</span>
            </Link>
          ))}
        </div>
      )}
      <p className="text-xs text-charcoal-600">{t("mens.dashboard.privacyNote")}</p>
    </div>
  );
}
