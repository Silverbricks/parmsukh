import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { ActionForm } from "@/components/action-form";
import { Area, Field, Notice, PageHeader } from "@/components/ui";
import { ManagedBlocks } from "@/components/cms/managed-page-body";
import { managedPageTransition, restoreManagedPageVersion, saveManagedPage } from "@/app/actions/managed-pages";
import { isManagedPageKey, MANAGED_PAGES, PAGE_ACTIONS, pageActionProblem, pageLive, parsePageTexts, type PageAction } from "@/lib/managed-page-rules";
import { listRevisions } from "@/lib/revisions";
import { fmtDateTime } from "@/lib/format";
import { LOCALES, LOCALE_CODES } from "@/i18n/config";
import { getT } from "@/i18n/server";

export const dynamic = "force-dynamic";

/** One managed page: working copy per language, preview, the workflow step that is next, and every earlier version. */
export default async function ManagedPageEditor({ params, searchParams }: { params: Promise<{ key: string }>; searchParams: Promise<{ done?: string }> }) {
  const s = await requireAnyPermission(["content:edit", "content:review"]);
  const [{ key }, t, sp] = await Promise.all([params, getT(), searchParams]);
  const done = !sp.done ? null : sp.done in PAGE_ACTIONS ? `done.${sp.done}` : ["saved", "savedBackToDraft", "restored"].includes(sp.done) ? sp.done : null;
  if (!isManagedPageKey(key)) notFound();
  const p = await db.managedPage.findUnique({ where: { key } });
  const texts = parsePageTexts(p?.textsJson), pub = parsePageTexts(p?.publishedJson);
  const actor = { uid: s.uid, can: (perm: Parameters<typeof can>[1]) => can(s.role, perm) };
  const allowed = p ? (Object.keys(PAGE_ACTIONS) as PageAction[]).filter((a) => pageActionProblem(a, p, actor) === null) : [];
  const revisions = p ? await listRevisions("ManagedPage", p.id) : [];
  const editable = can(s.role, "content:edit") && p?.status !== "ARCHIVED";
  const meta = MANAGED_PAGES[key];
  return (
    <div className="space-y-6" data-testid="managed-page-editor" data-status={p?.status ?? "EMPTY"}>
      <PageHeader title={t(`adminCms.pages.key.${key}`)} sub={`${meta.path} · ${t(`adminCms.pages.status.${p?.status ?? "EMPTY"}`)}`}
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
          {pub.en && <ManagedBlocks body={pub.en.body} lang="en" testid="published-en" title={pub.en.title} />}
        </div>
      )}

      {editable ? (
        <div className="card" data-testid="page-edit">
          <h2 className="section-title mb-1">{t("adminCms.pages.edit")}</h2>
          <p className="mb-3 text-xs text-charcoal-600">{t("adminCms.pages.format")}</p>
          {/* Keyed on the version, so a restore or another person's save refreshes the boxes instead of keeping old text. */}
          <ActionForm key={p?.version ?? 0} action={saveManagedPage} submit={t("adminCms.pages.save")} className="space-y-4">
            <input type="hidden" name="key" value={key} />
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
    </div>
  );
}
