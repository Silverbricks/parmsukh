import { db } from "@/lib/db";
import { getLocale, getT } from "@/i18n/server";
import { LOCALES } from "@/i18n/config";
import { fmtDateTime, label } from "@/lib/format";

/**
 * Review and approval history of one content item (release readiness 13 Dec 2026): who acted, with which role, when,
 * the status change and any reviewer note, from the audit log (which cannot be edited). Shown to reviewers and to
 * anyone who can read the audit log.
 */
export async function ContentHistory({ entity, id, show }: { entity: string; id: string; show: boolean }) {
  if (!show) return null;
  const [t, locale] = [await getT(), await getLocale()];
  const intl = LOCALES[locale].intl;
  const rows = await db.auditLog.findMany({ where: { entity, entityId: id }, orderBy: { createdAt: "desc" }, take: 50, include: { user: { select: { name: true } } } });
  if (!rows.length) return null;
  const parse = (m: string | null) => { try { return m ? (JSON.parse(m) as { from?: string; to?: string; note?: string }) : {}; } catch { return {}; } };
  return (
    <section className="card" data-testid="content-history">
      <h2 className="section-title mb-2">{t("adminKnowledge.history")}</h2>
      <ul className="space-y-1 text-sm">{rows.map((h) => {
        const m = parse(h.meta);
        return (
          <li key={h.id}>
            <span className="text-charcoal-500">{fmtDateTime(h.createdAt, intl)}</span> · {h.user?.name ?? "—"}{h.role ? ` (${t.label("admin.role", h.role, label(h.role))})` : ""} · <b>{label(h.action)}</b>
            {m.from && m.to ? <span className="text-charcoal-600"> · {label(m.from)} → {label(m.to)}</span> : null}
            {m.note ? <span className="block pl-4 text-xs text-charcoal-600">“{m.note}”</span> : null}
          </li>
        );
      })}</ul>
    </section>
  );
}
