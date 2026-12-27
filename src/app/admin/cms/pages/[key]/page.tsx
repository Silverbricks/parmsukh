import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { ActionForm } from "@/components/action-form";
import { Area, Field, Notice, PageHeader } from "@/components/ui";
import { ManagedBlocks } from "@/components/cms/managed-page-body";
import { deleteBuilderDraft, duplicateBuilderPage, managedPageTransition, restoreManagedPageVersion, saveBuilderSettings, saveManagedPage } from "@/app/actions/managed-pages";
import { BuilderBlocks } from "@/components/cms/builder-blocks";
import { PAGE_AUDIENCES, audienceOf, isCustomKey, parseBlocks, parseSettings } from "@/lib/page-blocks";
import { BlockEditor } from "./block-editor";
import { isPageKey, PAGE_ACTIONS, pageActionProblem, pageHealth, pageLive, pagePath, parsePageTexts, type PageAction } from "@/lib/managed-page-rules";
import { listRevisions } from "@/lib/revisions";
import { fmtDateTime } from "@/lib/format";
import { LOCALES, LOCALE_CODES } from "@/i18n/config";
import { getT } from "@/i18n/server";

export const dynamic = "force-dynamic";

/** One managed page: working copy per language, preview, the workflow step that is next, and every earlier version. */
export default async function ManagedPageEditor({ params, searchParams }: { params: Promise<{ key: string }>; searchParams: Promise<{ done?: string }> }) {
  const s = await requireAnyPermission(["content:edit", "content:review", "seo:manage"]);
  const [{ key }, t, sp] = await Promise.all([params, getT(), searchParams]);
  const done = !sp.done ? null : sp.done in PAGE_ACTIONS ? `done.${sp.done}` : ["saved", "savedBackToDraft", "restored", "created", "duplicated", "settings"].includes(sp.done) ? sp.done : null;
  if (!isPageKey(key)) notFound();
  const custom = isCustomKey(key);
  const p = await db.managedPage.findUnique({ where: { key } });
  // Builder pages exist only once created; fixed pages may still be empty.
  if (custom && !p) notFound();
  const texts = parsePageTexts(p?.textsJson), pub = parsePageTexts(p?.publishedJson);
  const actor = { uid: s.uid, can: (perm: Parameters<typeof can>[1]) => can(s.role, perm) };
  const allowed = p ? (Object.keys(PAGE_ACTIONS) as PageAction[]).filter((a) => pageActionProblem(a, p, actor) === null) : [];
  const revisions = p ? await listRevisions("ManagedPage", p.id) : [];
  const editable = can(s.role, "content:edit") && p?.status !== "ARCHIVED";
  const meta = { path: pagePath({ key, slug: p?.slug }), health: pageHealth({ key, health: p?.health }) };
  const mayConfigure = can(s.role, "content:publish") || can(s.role, "seo:manage");
  const pics = custom && (editable || mayConfigure) ? (await db.mediaAsset.findMany({ where: { mime: { startsWith: "image/" } }, orderBy: { createdAt: "desc" }, take: 300, select: { id: true, originalName: true, alt: true } })).map((m) => ({ id: m.id, name: m.alt || m.originalName || m.id })) : [];
  const settings = parseSettings(p?.settingsJson);
  const pageTitle = custom ? texts.en?.title || key.slice(2) : t(`adminCms.pages.key.${key}`);
  return (
    <div className="space-y-6" data-testid="managed-page-editor" data-status={p?.status ?? "EMPTY"}>
      <PageHeader title={pageTitle} sub={`${meta.path} · ${t(`adminCms.pages.status.${p?.status ?? "EMPTY"}`)}`}
        actions={<Link href="/admin/cms/pages" className="btn-ghost btn-sm">{t("adminCms.pages.back")}</Link>} />
      {done && <Notice tone="ok"><span data-testid="page-done">{t(`adminCms.pages.msg.${done}`)}</span></Notice>}
      {meta.health && <Notice tone="warn"><span data-testid="health-page">{t("adminCms.pages.healthRule")}</span></Notice>}
      {!p && <Notice tone="info">{t("adminCms.pages.empty")}</Notice>}
      {p?.reviewNote && p.status === "DRAFT" && <Notice tone="warn">{t("adminCms.pages.sentBack", { note: p.reviewNote })}</Notice>}
      <p className="text-sm" data-testid="live-state">{p && pageLive(p) ? t("adminCms.pages.liveNow") : p?.publishAt && p.publishedJson ? t("adminCms.pages.scheduled", { when: fmtDateTime(p.publishAt) }) : t("adminCms.pages.notLive")}</p>

      {p && allowed.length > 0 && (
        <div className="card space-y-3" data-testid="page-workflow">
          {allowed.map((a) => (
            <ActionForm key={a} action={managedPageTransition} submit={t(`adminCms.pages.action.${a}`)} submitClass={a === "ARCHIVE" || a === "REJECT" ? "btn-ghost text-red-700" : "btn-primary"} className="space-y-2 border-b border-stone-200 pb-3 last:border-0">
              <input type="hidden" name="key" value={key} /><input type="hidden" name="action" value={a} />
              {a === "APPROVE" && LOCALE_CODES.filter((l) => l !== "en" && texts[l]).map((l) => (
                <label key={l} className="flex items-center gap-2 text-sm"><input type="checkbox" name={`approve_${l}`} data-testid={`approve-${l}`} /> {t("adminCms.pages.approveLang", { lang: LOCALES[l].native })}</label>
              ))}
              {a === "PUBLISH" && <Field label={t("adminCms.pages.publishAt")} name="publishAt" type="datetime-local" hint={t("adminCms.pages.publishAtHint")} />}
              {(a === "REJECT" || a === "APPROVE") && <Field label={t("adminCms.pages.note")} name="note" maxLength={1000} />}
            </ActionForm>
          ))}
        </div>
      )}
      {p && p.status === "IN_REVIEW" && !allowed.includes("APPROVE") && <Notice tone="info"><span data-testid="review-not-yours">{t(`adminCms.pages.msg.problem.${pageActionProblem("APPROVE", p, actor) ?? "reviewerOnly"}`)}</span></Notice>}

      {Object.keys(pub).length > 0 && (
        <div className="card" data-testid="published-preview">
          <h2 className="section-title mb-2">{t("adminCms.pages.published")}</h2>
          {pub.en && (custom ? <BuilderBlocks blocks={parseBlocks(pub.en.blocks)} lang="en" testid="published-en" title={pub.en.title} /> : <ManagedBlocks body={pub.en.body} lang="en" testid="published-en" title={pub.en.title} />)}
        </div>
      )}

      {custom && p && texts.en && (
        <div className="card" data-testid="builder-preview">
          <h2 className="section-title mb-1">{t("adminCms.builder.preview")}</h2>
          <p className="mb-3 text-xs text-charcoal-600">{t("adminCms.builder.previewHint")}</p>
          {/* Builder blocks lay out by their own width (container queries), so these frames match those devices. */}
          <div className="flex gap-4 overflow-x-auto pb-2">
            {([["mobile", 390], ["tablet", 768], ["desktop", 1200]] as const).map(([d, w]) => (
              <section key={d} className="shrink-0" data-testid={`preview-${d}`} aria-label={t(`adminCms.builder.device.${d}`)}>
                <div className="mb-1 text-xs font-medium text-charcoal-600">{t(`adminCms.builder.device.${d}`)} · {w}px</div>
                <div className="max-h-[36rem] overflow-y-auto rounded-xl border border-stone-300 bg-white p-4" style={{ width: w }}>
                  <BuilderBlocks blocks={parseBlocks(texts.en?.blocks)} lang="en" testid={`preview-${d}-body`} title={texts.en?.title} />
                </div>
              </section>
            ))}
          </div>
        </div>
      )}

      {custom && editable && p ? (
        <div className="card" data-testid="page-edit">
          <h2 className="section-title mb-1">{t("adminCms.pages.edit")}</h2>
          <p className="mb-3 text-xs text-charcoal-600">{t("adminCms.builder.format")}</p>
          <BlockEditor t={t} pageKey={key} version={p.version} texts={texts} pics={pics} />
        </div>
      ) : custom ? null : editable ? (
        <div className="card" data-testid="page-edit">
          <h2 className="section-title mb-1">{t("adminCms.pages.edit")}</h2>
          <p className="mb-3 text-xs text-charcoal-600">{t("adminCms.pages.format")}</p>
          {/* Keyed on the version, so a restore or another person's save refreshes the boxes instead of keeping old text. */}
          <ActionForm key={p?.version ?? 0} action={saveManagedPage} submit={t("adminCms.pages.save")} className="space-y-4">
            <input type="hidden" name="key" value={key} />{p && <input type="hidden" name="version" value={p.version} />}
            {LOCALE_CODES.map((l) => (
              <fieldset key={l} className="rounded-lg border border-stone-200 p-3" data-testid={`page-texts-${l}`}>
                <legend className="px-1 text-sm font-medium">{LOCALES[l].native} · {texts[l]?.approved ? t("adminCms.pages.lang.approved") : texts[l] ? t("adminCms.pages.lang.draft") : t("adminCms.pages.lang.missing")}</legend>
                <Field label={t("adminCms.pages.f.title")} name={`title_${l}`} maxLength={120} required={l === "en"} defaultValue={texts[l]?.title} />
                <Area label={t("adminCms.pages.f.body")} name={`body_${l}`} rows={l === "en" ? 12 : 6} defaultValue={texts[l]?.body} />
              </fieldset>
            ))}
          </ActionForm>
        </div>
      ) : p && texts.en && <div className="card"><ManagedBlocks body={texts.en.body} lang="en" testid="working-en" title={texts.en.title} /></div>}

      {p && (
        <div className="card" data-testid="page-versions">
          <h2 className="section-title mb-2">{t("adminCms.rev.title")}</h2>
          {!revisions.length && <p className="text-sm text-charcoal-600">{t("adminCms.rev.none")}</p>}
          <ul className="divide-y divide-ivory-200 text-sm">
            {revisions.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-3 py-2">
                <span>{t("adminCms.pages.versionLine", { v: r.version, when: fmtDateTime(r.createdAt), who: r.savedByName || "—" })}{r.reason === "RESTORE" ? ` · ${t("adminCms.pages.restoreMark")}` : ""}</span>
                {editable && <ActionForm action={restoreManagedPageVersion} submit={t("adminCms.pages.restore")} submitClass="btn-ghost btn-sm"><input type="hidden" name="revisionId" value={r.id} /></ActionForm>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {custom && p && (
        <div className="grid gap-4 lg:grid-cols-2">
          {mayConfigure && (
            <div className="card" data-testid="builder-settings">
              <h2 className="section-title mb-1">{t("adminCms.builder.settings")}</h2>
              <p className="mb-3 text-xs text-charcoal-600">{t("adminCms.builder.settingsHint")}</p>
              <ActionForm action={saveBuilderSettings} submit={t("adminCms.builder.saveSettings")} className="space-y-3">
                <input type="hidden" name="key" value={key} />
                <label className="block text-sm"><span className="label">{t("adminCms.builder.audience")}</span>
                  <select className="input" name="audience" defaultValue={audienceOf(p.audience)}>{PAGE_AUDIENCES.map((a) => <option key={a} value={a}>{t(`adminCms.features.audience_.${a}`)}</option>)}</select></label>
                <Field label={t("adminCms.builder.canonical")} name="canonical" defaultValue={settings.canonical} maxLength={300} hint={t("adminCms.builder.canonicalHint")} />
                <label className="block text-sm"><span className="label">{t("adminCms.builder.ogImage")}</span>
                  <select className="input" name="ogImage" defaultValue={settings.ogImage}><option value="">{t("adminCms.builder.f.chooseImage")}</option>{pics.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="noindex" defaultChecked={settings.noindex} /> {t("adminCms.builder.noindex")}</label>
              </ActionForm>
            </div>
          )}
          {can(s.role, "content:edit") && (
            <div className="card space-y-4" data-testid="builder-manage">
              <ActionForm action={duplicateBuilderPage} submit={t("adminCms.builder.duplicate")} className="space-y-2">
                <input type="hidden" name="key" value={key} />
                <Field label={t("adminCms.builder.newAddress")} name="slug" required maxLength={60} hint={t("adminCms.builder.slugHint")} />
              </ActionForm>
              {!p.publishedAt && !p.publishedJson && (
                <ActionForm action={deleteBuilderDraft} submit={t("adminCms.builder.delete")} submitClass="btn-ghost text-red-700" className="space-y-2 border-t border-stone-200 pt-3">
                  <input type="hidden" name="key" value={key} />
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="confirm" required /> {t("adminCms.builder.deleteConfirm")}</label>
                </ActionForm>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
