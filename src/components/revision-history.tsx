import { ActionForm } from "@/components/action-form";
import { restoreRevision } from "@/app/actions/knowledge";
import { listRevisions } from "@/lib/revisions";
import { changedFields, parseRevision, pickRevision, type RevisionEntity } from "@/lib/revision-fields";
import { fmtDateTime } from "@/lib/format";
import type { T } from "@/i18n/format";

/**
 * "Previous versions" (CMS Phase 0): every saved earlier text of an article or FAQ, what differs from the current text,
 * and a Restore button while the item can be edited (drafts and items sent back for changes).
 */
export async function RevisionHistory({ t, intl, entity, row, editable }: {
  t: T; intl: string; entity: RevisionEntity; row: Record<string, unknown> & { id: string }; editable: boolean;
}) {
  const revs = await listRevisions(entity, row.id);
  const current = pickRevision(entity, row);
  const byId = new Map(revs.map((r) => [r.id, r]));
  const fromDate = (id: string | null) => { const f = id ? byId.get(id) : undefined; return f ? fmtDateTime(f.createdAt, intl) : "—"; };
  return (
    <section className="card" data-testid="revision-history">
      <h2 className="section-title">{t("adminCms.rev.title")}</h2>
      <p className="mt-1 text-sm text-charcoal-600">{t(editable ? "adminCms.rev.help" : "adminCms.rev.helpLocked")}</p>
      {!revs.length && <p className="mt-3 text-sm text-charcoal-500">{t("adminCms.rev.none")}</p>}
      <ul className="mt-3 divide-y divide-ivory-200">
        {revs.map((r) => {
          const data = parseRevision(entity, r.data);
          const diff = changedFields(entity, data, current);
          const heading = String(data.title ?? data.question ?? "");
          return (
            <li key={r.id} className="py-3 text-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span><b>{fmtDateTime(r.createdAt, intl)}</b> · {t("adminKnowledge.version", { n: r.version })} · {t(`adminKnowledge.status.${r.status}`)} · {r.userName || "—"}{r.reason === "RESTORE" && <> · {t("adminCms.rev.beforeRestore")}</>}</span>
                {editable && diff.length > 0 && (
                  <ActionForm action={restoreRevision} submit={t("adminCms.rev.restore")} submitClass="btn-outline text-sm" className="inline">
                    <input type="hidden" name="revisionId" value={r.id} />
                  </ActionForm>
                )}
              </div>
              <p className="mt-1 text-charcoal-700">{heading}</p>
              {r.reason === "RESTORE" && (
                <p className="mt-1 text-xs text-charcoal-600" data-testid="revision-restore-note">
                  {t("adminCms.rev.restoredBy", { name: r.savedByName || "—", when: fmtDateTime(r.createdAt, intl), from: fromDate(r.restoredFromId) })}
                </p>
              )}
              <p className="mt-1 text-xs text-charcoal-500">{diff.length ? t("adminCms.rev.differs", { fields: diff.map((f) => t.label("adminCms.rev.field", f, f)).join(", ") }) : t("adminCms.rev.same")}</p>
              {diff.length > 0 && (
                <details className="mt-1">
                  <summary className="cursor-pointer text-xs text-forest-700 underline">{t("adminCms.rev.show")}</summary>
                  <dl className="mt-2 space-y-2">
                    {diff.map((f) => (
                      <div key={f}><dt className="text-xs font-semibold text-charcoal-600">{t.label("adminCms.rev.field", f, f)}</dt>
                        <dd className="max-h-48 overflow-auto whitespace-pre-wrap rounded bg-ivory-100 p-2 text-xs">{String(data[f]) || "—"}</dd></div>
                    ))}
                  </dl>
                </details>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
