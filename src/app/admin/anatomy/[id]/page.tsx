import { isKnowledgeEditable } from "@/lib/knowledge";
import { canEditItem } from "@/lib/rbac";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { Area, Field, Notice, PageHeader } from "@/components/ui";
import { getT } from "@/i18n/server";
import { anatomyHref, diagramProblem, pageProblem, parseHotspots, SERVIER } from "@/lib/anatomy-rules";
import { saveDiagram } from "@/app/actions/anatomy";
import { HotspotEditor } from "@/components/anatomy/hotspot-editor";
import type { AnatomyDiagram } from "@prisma/client";
import { PageForm, TranslateLink, Workflow } from "../forms";

type T = Awaited<ReturnType<typeof getT>>;

/** Diagram form: image, text alternative and licence (Servier Medical Art CC BY 4.0 pre-filled for new diagrams). */
function DiagramForm({ t, pageId, d, readOnly = false }: { t: T; pageId: string; d?: AnatomyDiagram; readOnly?: boolean }) {
  const v = d ?? { ...SERVIER, title: "", altText: "", description: "", adapted: false, sort: 0 };
  return (
    <ActionForm action={saveDiagram} submit={t("anatomy.admin.saveDiagram")} encType="multipart/form-data" resetOnSuccess={!d} className="space-y-3">
      <input type="hidden" name="pageId" value={pageId} />
      {d && <input type="hidden" name="id" value={d.id} />}
      <fieldset disabled={readOnly || (!!d && !isKnowledgeEditable(d.status))} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label={t("anatomy.admin.f.diagramTitle")} name="title" required defaultValue={v.title} className="sm:col-span-2" />
          <Field label={t("anatomy.admin.f.sort")} name="sort" type="number" defaultValue={String(v.sort)} />
        </div>
        <label className="block"><span className="label">{t("anatomy.admin.f.image")}</span>
          <input type="file" name="image" accept="image/png,image/jpeg,image/webp" className="block text-sm" />
          <span className="text-xs text-charcoal-500">{t("anatomy.admin.f.imageHint")}</span></label>
        <Field label={t("anatomy.admin.f.altText")} name="altText" defaultValue={v.altText} />
        <Area label={t("anatomy.admin.f.description")} name="description" rows={3} defaultValue={v.description} />
        <div className="grid gap-3 rounded-lg border border-amber-300 bg-amber-50 p-3 sm:grid-cols-2">
          <Field label={t("anatomy.admin.f.sourceName")} name="sourceName" defaultValue={v.sourceName} />
          <Field label={t("anatomy.admin.f.sourceUrl")} name="sourceUrl" defaultValue={v.sourceUrl} />
          <Field label={t("anatomy.admin.f.licence")} name="licence" defaultValue={v.licence} />
          <Field label={t("anatomy.admin.f.licenceUrl")} name="licenceUrl" defaultValue={v.licenceUrl} />
          <Area label={t("anatomy.admin.f.attribution")} name="attribution" rows={2} defaultValue={v.attribution} className="sm:col-span-2" />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="adapted" defaultChecked={v.adapted} /> {t("anatomy.admin.f.adapted")}</label>
        </div>
      </fieldset>
    </ActionForm>
  );
}

export default async function AdminAnatomyPage({ params }: { params: Promise<{ id: string }> }) {
  const s = await requirePermission("content:edit");
  const [{ id }, t] = await Promise.all([params, getT()]);
  const p = await db.anatomyPage.findUnique({ where: { id }, include: { diagrams: { orderBy: { sort: "asc" } } } });
  if (!p) notFound();
  const history = await db.auditLog.findMany({ where: { entityId: { in: [p.id, ...p.diagrams.map((d) => d.id)] } }, orderBy: { createdAt: "desc" }, take: 30, include: { user: { select: { name: true } } } });
  const publishProblem = pageProblem(p, true);
  return (
    <div className="space-y-6">
      <Link href="/admin/anatomy" className="text-sm text-forest-800 underline">← {t("anatomy.admin.title")}</Link>
      <PageHeader title={p.title} sub={`${anatomyHref(p)} · ${t(`anatomy.systems.${p.system}`)}`}
        actions={p.status === "PUBLISHED" ? <Link className="btn-outline" href={anatomyHref(p)}>{t("anatomy.admin.view")}</Link> : undefined} />
      <section className="card space-y-3">
        <Workflow t={t} what="page" item={p} s={s} />
        {publishProblem && isKnowledgeEditable(p.status) && <Notice tone="warn">{t(`anatomy.admin.problem.${publishProblem}`)}</Notice>}
        <TranslateLink t={t} entity="anatomy" id={p.id} />
      </section>
      <section className="card"><PageForm t={t} p={p} readOnly={!canEditItem(s.role, s.uid, p.authorId)} /></section>
      <section className="space-y-4" data-testid="admin-diagrams">
        <h2 className="section-title">{t("anatomy.admin.diagrams")}</h2>
        {p.diagrams.map((d) => {
          const problem = diagramProblem(d, true);
          return (
            <div key={d.id} className="card space-y-4" data-testid="admin-diagram">
              <Workflow t={t} what="diagram" item={d} s={s} />
              {problem && isKnowledgeEditable(d.status) && <Notice tone="warn">{t(`anatomy.admin.problem.${problem}`)}</Notice>}
              {d.imageFile && <HotspotEditor diagramId={d.id} src={`/api/anatomy/diagrams/${d.id}`} initial={parseHotspots(d.hotspots)} editable={isKnowledgeEditable(d.status) && canEditItem(s.role, s.uid, d.authorId)} />}
              <DiagramForm t={t} pageId={p.id} d={d} readOnly={!canEditItem(s.role, s.uid, d.authorId)} />
              <TranslateLink t={t} entity="diagram" id={d.id} />
            </div>
          );
        })}
        <div className="card">
          <h3 className="font-semibold">{t("anatomy.admin.newDiagram")}</h3>
          <p className="mb-3 text-sm text-charcoal-600">{t("anatomy.admin.newDiagramHint")}</p>
          <DiagramForm t={t} pageId={p.id} />
        </div>
      </section>
      <section className="card">
        <h2 className="section-title">{t("anatomy.admin.history")}</h2>
        <ul className="mt-2 space-y-1 text-sm">{history.map((h) => <li key={h.id}>{h.createdAt.toISOString().slice(0, 16).replace("T", " ")} · {h.user?.name ?? "—"} · {h.action}</li>)}</ul>
      </section>
    </div>
  );
}
