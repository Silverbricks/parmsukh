import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Empty, PageHeader } from "@/components/ui";
import { declineLibraryRequest, grantLibraryAccess, renewLibraryAccess, revokeLibraryAccess } from "@/app/actions/health-library";
import { GRANT_DAYS, grantState } from "@/lib/health-library";
import { fmtDateTime } from "@/lib/format";
import { LOCALES } from "@/i18n/config";
import { getLocale, getT } from "@/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("healthLibrary.admin.accessTitle") };
}

/**
 * Premium library access (owner decision 23 Dec 2026): while online payments are off the Super Admin grants access,
 * from a member's request or directly. Grants are revoked or renewed, never deleted: this list is the unlock history.
 */
export default async function LibraryAccessAdmin() {
  await requirePermission("library:premium");
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  const [requests, grants, premiumEntries] = await Promise.all([
    db.libraryAccessRequest.findMany({ orderBy: { createdAt: "desc" }, take: 100 }),
    db.libraryAccess.findMany({ orderBy: { createdAt: "desc" }, take: 300 }),
    db.healthCondition.findMany({ where: { access: "PREMIUM" }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  const userIds = [...new Set([...requests.map((r) => r.userId), ...grants.map((g) => g.userId), ...grants.map((g) => g.grantedBy), ...requests.map((r) => r.handledBy)].filter((x): x is string => !!x))];
  const users = new Map((await db.user.findMany({ where: { id: { in: userIds } }, select: { id: true, name: true, email: true } })).map((u) => [u.id, u]));
  const entryName = new Map((await db.healthCondition.findMany({ where: { id: { in: [...grants.map((g) => g.conditionId), ...requests.map((r) => r.conditionId)].filter((x): x is string => !!x) } }, select: { id: true, name: true } })).map((c) => [c.id, c.name]));
  const days = (d: string) => (d ? t("healthLibrary.access.days", { n: d }) : t("healthLibrary.access.noEnd"));
  const DaySelect = ({ withNoEnd = true }: { withNoEnd?: boolean }) => (
    <select name="days" className="input w-40" defaultValue="365">{GRANT_DAYS.filter((d) => withNoEnd || d).map((d) => <option key={d} value={d}>{days(d)}</option>)}</select>
  );
  const open = requests.filter((r) => r.status === "OPEN");
  return (
    <div className="space-y-6">
      <PageHeader title={t("healthLibrary.admin.accessTitle")} sub={t("healthLibrary.admin.accessSub")} actions={<Link href="/admin/health-library" className="btn-outline">{t("healthLibrary.admin.title")}</Link>} />
      <div className="card space-y-3" data-testid="access-requests">
        <h2 className="section-title">{t("healthLibrary.access.requests", { n: open.length })}</h2>
        {open.length === 0 ? <p className="text-sm text-charcoal-500">{t("healthLibrary.access.noRequests")}</p> : open.map((r) => (
          <div key={r.id} className="space-y-2 rounded-lg border border-ivory-200 p-3 text-sm" data-testid={`request-${r.id}`}>
            <div><b>{users.get(r.userId)?.name ?? "—"}</b> <span className="text-charcoal-500">{users.get(r.userId)?.email}</span> · {fmtDateTime(r.createdAt, intl)} · {r.conditionId ? entryName.get(r.conditionId) ?? "—" : t("healthLibrary.access.allGuides")}</div>
            {r.note && <p className="text-charcoal-700">“{r.note}”</p>}
            <div className="flex flex-wrap gap-3">
              <ActionForm action={grantLibraryAccess} submit={t("healthLibrary.access.grant")} className="flex flex-wrap items-end gap-2">
                <input type="hidden" name="requestId" value={r.id} />
                <select name="scope" className="input w-48" defaultValue={r.conditionId ? "CONDITION" : "ALL"}><option value="ALL">{t("healthLibrary.access.allGuides")}</option>{r.conditionId && <option value="CONDITION">{t("healthLibrary.access.thisGuide")}</option>}</select>
                {r.conditionId && <input type="hidden" name="conditionId" value={r.conditionId} />}
                <DaySelect />
                <input name="reason" className="input w-56" required minLength={3} placeholder={t("adminContent.common.reasonRequired")} />
              </ActionForm>
              <ActionForm action={declineLibraryRequest} submit={t("healthLibrary.access.decline")} submitClass="btn-outline text-red-700" className="flex flex-wrap items-end gap-2">
                <input type="hidden" name="id" value={r.id} />
                <input name="reason" className="input w-56" required minLength={3} placeholder={t("adminContent.common.reasonRequired")} />
              </ActionForm>
            </div>
          </div>
        ))}
      </div>
      <div className="card space-y-3" data-testid="access-grant">
        <h2 className="section-title">{t("healthLibrary.access.grantTitle")}</h2>
        <p className="text-sm text-charcoal-600">{t("healthLibrary.access.grantHelp")}</p>
        <ActionForm action={grantLibraryAccess} submit={t("healthLibrary.access.grant")} className="grid gap-2 md:grid-cols-5 md:items-end" resetOnSuccess id="grant-form">
          <label className="text-sm md:col-span-2">{t("healthLibrary.access.email")}<input name="email" type="email" className="input mt-1" required /></label>
          <label className="text-sm">{t("healthLibrary.access.scope")}<select name="scope" className="input mt-1"><option value="ALL">{t("healthLibrary.access.allGuides")}</option><option value="CONDITION">{t("healthLibrary.access.oneGuide")}</option></select></label>
          <label className="text-sm">{t("healthLibrary.access.guide")}<select name="conditionId" className="input mt-1"><option value="">—</option>{premiumEntries.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label className="text-sm">{t("healthLibrary.access.length")}<DaySelect /></label>
          <label className="text-sm md:col-span-5">{t("adminContent.common.reasonRequired")}<input name="reason" className="input mt-1" required minLength={3} maxLength={500} /></label>
        </ActionForm>
      </div>
      <div className="card overflow-x-auto" data-testid="access-history">
        <h2 className="section-title">{t("healthLibrary.access.history")}</h2>
        {grants.length === 0 ? <Empty>{t("healthLibrary.access.noGrants")}</Empty> : (
          <table className="table mt-2">
            <thead><tr><th>{t("healthLibrary.access.member")}</th><th>{t("healthLibrary.access.scope")}</th><th>{t("healthLibrary.access.period")}</th><th>{t("healthLibrary.access.state")}</th><th>{t("healthLibrary.access.reason")}</th><th /></tr></thead>
            <tbody>{grants.map((g) => {
              const st = grantState(g);
              return (
                <tr key={g.id} data-testid={`grant-${g.id}`}>
                  <td>{users.get(g.userId)?.name ?? "—"}<div className="text-xs text-charcoal-500">{users.get(g.userId)?.email}</div></td>
                  <td className="text-xs">{g.scope === "ALL" ? t("healthLibrary.access.allGuides") : entryName.get(g.conditionId ?? "") ?? "—"}<div className="text-charcoal-500">{t(`healthLibrary.access.source.${g.source}`)}</div></td>
                  <td className="text-xs">{fmtDateTime(g.startsAt, intl)} → {g.expiresAt ? fmtDateTime(g.expiresAt, intl) : t("healthLibrary.access.noEnd")}</td>
                  <td className="text-xs font-medium">{t(`healthLibrary.access.st.${st}`)}{g.revokeReason && <div className="font-normal text-charcoal-500">{g.revokeReason}</div>}</td>
                  <td className="text-xs">{g.reason}<div className="text-charcoal-500">{users.get(g.grantedBy ?? "")?.name}</div></td>
                  <td className="space-y-2">
                    {st !== "REVOKED" && (
                      <>
                        <ActionForm action={renewLibraryAccess} submit={t("healthLibrary.access.renew")} submitClass="btn-outline text-xs" className="flex flex-wrap gap-1">
                          <input type="hidden" name="id" value={g.id} /><DaySelect withNoEnd={false} />
                          <input name="reason" className="input w-40 text-xs" required minLength={3} placeholder={t("adminContent.common.reasonRequired")} />
                        </ActionForm>
                        {st !== "EXPIRED" && (
                          <ActionForm action={revokeLibraryAccess} submit={t("healthLibrary.access.revoke")} submitClass="btn-outline text-xs text-red-700" className="flex flex-wrap gap-1">
                            <input type="hidden" name="id" value={g.id} />
                            <input name="reason" className="input w-40 text-xs" required minLength={3} placeholder={t("adminContent.common.reasonRequired")} />
                          </ActionForm>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              );
            })}</tbody>
          </table>
        )}
      </div>
    </div>
  );
}
