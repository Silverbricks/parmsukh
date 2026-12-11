import Link from "next/link";
import { db } from "@/lib/db";
import { requireDoctor } from "@/lib/auth";
import { Empty, PageHeader } from "@/components/ui";
import { PrivateStatusBadge } from "@/components/private-thread";
import { fmtDateTime } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";

export async function generateMetadata() {
  return { title: (await getT())("mens.practitioner.title") };
}

/** Private enquiries assigned to this practitioner, where the person agreed to share them (SRS §8). */
export default async function PractitionerPrivate() {
  const { doctor } = await requireDoctor();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const ok = doctor.verified && doctor.status === "APPROVED";
  const rows = ok ? await db.privateEnquiry.findMany({ where: { assignedDoctorId: doctor.id, shareConsent: true, erasedAt: null }, orderBy: { lastActivityAt: "desc" }, take: 200, select: { id: true, ref: true, status: true, priority: true, displayName: true, lastActivityAt: true } }) : [];
  return (
    <div className="space-y-6">
      <PageHeader title={t("mens.practitioner.title")} sub={t("mens.practitioner.sub")} />
      {!ok ? <Empty>{t("mens.err.practitioner")}</Empty> : rows.length === 0 ? <Empty>{t("mens.practitioner.none")}</Empty> : (
        <div className="space-y-2" data-testid="private-list">
          {rows.map((e) => (
            <Link key={e.id} href={`/practitioner/private-enquiries/${e.ref}`} className="card flex flex-wrap items-center gap-3 hover:bg-ivory-50" data-testid={`private-${e.ref}`}>
              <b>{e.ref}</b><PrivateStatusBadge t={t} status={e.status} />
              {e.priority === "PROMPT" && <span className="badge bg-amber-100 text-amber-900">{t("mens.priority.PROMPT")}</span>}
              <span className="text-sm">{e.displayName}</span><span className="text-xs text-charcoal-500">{fmtDateTime(e.lastActivityAt, intl)}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
