import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { Badge, Notice, PageHeader } from "@/components/ui";
import { getT } from "@/i18n/server";
import { anatomyHref, ANATOMY_SYSTEMS } from "@/lib/anatomy-rules";
import { BADGE, PageForm } from "./forms";

/** /admin/anatomy (Anatomy SRS §6): every page by body system, with its diagrams' review state. */
export default async function AdminAnatomy() {
  await requirePermission("content:edit");
  const t = await getT();
  const pages = await db.anatomyPage.findMany({ orderBy: [{ system: "asc" }, { kind: "desc" }, { sort: "asc" }], include: { diagrams: { select: { status: true } } } });
  return (
    <div className="space-y-6">
      <PageHeader title={t("anatomy.admin.title")} sub={t("anatomy.admin.sub")} />
      <Notice tone="warn">{t("anatomy.admin.rule")}</Notice>
      {ANATOMY_SYSTEMS.map((s) => {
        const rows = pages.filter((p) => p.system === s.slug);
        return (
          <section key={s.slug} className="card p-0" data-testid={`anatomy-admin-${s.slug}`}>
            <h2 className="border-b border-ivory-200 px-4 py-2 font-semibold">{t(`anatomy.systems.${s.slug}`)}</h2>
            {rows.length === 0 ? <p className="px-4 py-3 text-sm text-charcoal-500">{t("anatomy.admin.none")}</p> : (
              <ul className="divide-y divide-ivory-200 text-sm">
                {rows.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-center gap-3 px-4 py-2">
                    <Link className="font-medium text-forest-800 underline" href={`/admin/anatomy/${p.id}`}>{p.title}</Link>
                    <span className="text-charcoal-500">{p.kind === "SYSTEM" ? t("anatomy.admin.kind.SYSTEM") : anatomyHref(p)}</span>
                    <Badge s={BADGE[p.status] ?? "PENDING"} text={t(`adminKnowledge.status.${p.status}`)} />
                    <span className="text-charcoal-500">{t("anatomy.admin.diagramCount", { total: p.diagrams.length, live: p.diagrams.filter((d) => d.status === "PUBLISHED").length })}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
      <section className="card">
        <h2 className="section-title">{t("anatomy.admin.newPage")}</h2>
        <div className="mt-3"><PageForm t={t} /></div>
      </section>
    </div>
  );
}
