import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { Area, Badge, Field, Notice, Select } from "@/components/ui";
import { articleTransition, faqTransition, saveArticle, saveFaq, setArticleFeatured } from "@/app/actions/knowledge";
import { allowedKnowledgeActions, needsEditorialReview, type KnowledgeAction } from "@/lib/knowledge";
import { reviewOverdue, tagList } from "@/lib/blog";
import { can } from "@/lib/rbac";
import { fmtDate, fmtDateTime } from "@/lib/format";
import type { T } from "@/i18n/format";
import type { SessionPayload } from "@/lib/session";

export const KSTATUS_BADGE: Record<string, string> = { DRAFT: "PENDING", IN_REVIEW: "PROCESSING", CLINICAL_REVIEW: "PROCESSING", CHANGES_REQUESTED: "PENDING", APPROVED: "PROCESSING", PUBLISHED: "CONFIRMED", ARCHIVED: "CANCELLED", SCHEDULED: "PROCESSING" };
export const kStatus = (a: { status: string; publishAt?: Date | null }) => (a.status === "PUBLISHED" && a.publishAt && a.publishAt > new Date() ? "SCHEDULED" : a.status);
/** Blog posts call their first review the editorial review (P5). */
export const kStatusLabel = (t: T, st: string, system?: string) => (st === "IN_REVIEW" && needsEditorialReview(system) ? t("adminKnowledge.status.EDITORIAL_REVIEW") : t(`adminKnowledge.status.${st}`));

type Cat = { id: string; name: string };
type Art = {
  id: string; slug: string; categoryId: string; title: string; summary: string; body: string; seoTitle: string; seoDescription: string;
  references: string; related: string; imageAlt: string; imageName?: string | null; sort: number; publishAt: Date | null; facts?: string;
  tags?: string; correctionNote?: string; aiAssisted?: boolean;
  aliases?: string; focusKeyword?: string; keywords?: string; ogTitle?: string; ogDescription?: string; noindex?: boolean; extraCategoryIds?: string[];
};

const toLocalInput = (d: Date | null) => (d ? new Date(d.getTime() + 330 * 60000).toISOString().slice(0, 16) : "");

export function ArticleForm({ t, a, cats, others, base, media = [], sexual = false }: { t: T; a?: Art; cats: Cat[]; others: { slug: string; title: string }[]; base: string; media?: [string, string][]; sexual?: boolean }) {
  const rel = new Set((a?.related ?? "").split(",").filter(Boolean));
  const extra = new Set(a?.extraCategoryIds ?? []);
  return (
    <ActionForm action={saveArticle} submit={a ? t("adminKnowledge.save") : t("adminKnowledge.create")}>
      {a && <input type="hidden" name="id" value={a.id} />}
      <div className="grid gap-4 md:grid-cols-3">
        <Field label={t("adminKnowledge.f.title")} name="title" required defaultValue={a?.title} className="md:col-span-2" />
        <Select label={t("adminKnowledge.f.category")} name="categoryId" required options={cats.map((c) => [c.id, c.name] as [string, string])} defaultValue={a?.categoryId} />
        {a ? <div className="text-sm md:col-span-2"><span className="label">{t("adminKnowledge.f.slug")}</span><code>{sexual ? "/sexual-health/…" : base}/{a.slug}</code></div>
          : base === "/blogs"
            ? <Field label={t("adminKnowledge.f.slug")} name="slug" placeholder="eat-well-in-winter" hint={t("adminKnowledge.f.slugAuto")} className="md:col-span-2" />
            : <Field label={t("adminKnowledge.f.slug")} name="slug" required placeholder="about-homoeopathy" hint={t("adminKnowledge.f.slugHint")} className="md:col-span-2" />}
        <Field label={t("adminKnowledge.f.sort")} name="sort" type="number" min={0} max={999} defaultValue={a?.sort ?? 0} />
      </div>
      <Area label={t("adminKnowledge.f.summary")} name="summary" rows={3} defaultValue={a?.summary} />
      <div>
        <Area label={t("adminKnowledge.f.body")} name="body" rows={24} defaultValue={a?.body} className="font-mono text-sm" />
        <p className="mt-1 text-xs text-charcoal-500">{t("adminKnowledge.f.bodyHint")}</p>
      </div>
      <div>
        <Area label={t("adminKnowledge.f.references")} name="references" rows={5} defaultValue={a?.references} />
        <p className="mt-1 text-xs text-charcoal-500">{t("adminKnowledge.f.referencesHint")}</p>
      </div>
      <div>
        <Area label={t("adminKnowledge.f.facts")} name="facts" rows={4} defaultValue={a?.facts} className="font-mono text-sm" />
        <p className="mt-1 text-xs text-charcoal-500">{t("adminKnowledge.f.factsHint")}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label={t("adminKnowledge.f.seoTitle")} name="seoTitle" defaultValue={a?.seoTitle} />
        <Field label={t("adminKnowledge.f.publishAt")} name="publishAt" type="datetime-local" defaultValue={toLocalInput(a?.publishAt ?? null)} />
        <Area label={t("adminKnowledge.f.seoDescription")} name="seoDescription" rows={2} defaultValue={a?.seoDescription} className="md:col-span-2" />
        {/* The main picture comes from the media library (public website pictures). */}
        <Select label={t("adminKnowledge.f.image")} name="imageName" options={media} defaultValue={a?.imageName ?? ""} />
        <Field label={t("adminKnowledge.f.imageAlt")} name="imageAlt" defaultValue={a?.imageAlt} hint={t("adminKnowledge.f.imageAltHint")} />
      </div>
      {base === "/blogs" && (
        // P5 Blogs: topics (tags), a public correction note (reviewed with the text) and the internal AI-assisted flag.
        <div className="grid gap-4 rounded-lg border border-ivory-200 p-4 md:grid-cols-2" data-testid="blog-fields">
          <Field label={t("adminKnowledge.f.tags")} name="tags" defaultValue={tagList(a?.tags ?? "").join(", ")} hint={t("adminKnowledge.f.tagsHint")} />
          <label className="flex items-start gap-2 text-sm md:pt-6"><input type="checkbox" name="aiAssisted" defaultChecked={a?.aiAssisted} className="mt-1" /> <span>{t("adminKnowledge.f.aiAssisted")}<span className="block text-xs text-charcoal-500">{t("adminKnowledge.f.aiAssistedHint")}</span></span></label>
          <div className="md:col-span-2"><Area label={t("adminKnowledge.f.correctionNote")} name="correctionNote" rows={2} defaultValue={a?.correctionNote} /><p className="mt-1 text-xs text-charcoal-500">{t("adminKnowledge.f.correctionHint")}</p></div>
        </div>
      )}
      {sexual && (
        // Sexual Health SRS: alternative names (search and A–Z), SEO and social fields, and the other topics a page is listed under.
        <div className="grid gap-4 rounded-lg border border-ivory-200 p-4 md:grid-cols-2" data-testid="sh-fields">
          <Field label={t("adminKnowledge.f.aliases")} name="aliases" defaultValue={(a?.aliases ?? "").split(/[\n,]/).map((x) => x.trim()).filter(Boolean).join(", ")} hint={t("adminKnowledge.f.aliasesHint")} className="md:col-span-2" />
          <Field label={t("adminKnowledge.f.focusKeyword")} name="focusKeyword" defaultValue={a?.focusKeyword} />
          <Field label={t("adminKnowledge.f.keywords")} name="keywords" defaultValue={a?.keywords} hint={t("adminKnowledge.f.keywordsHint")} />
          <Field label={t("adminKnowledge.f.ogTitle")} name="ogTitle" defaultValue={a?.ogTitle} />
          <Field label={t("adminKnowledge.f.ogDescription")} name="ogDescription" defaultValue={a?.ogDescription} />
          <label className="flex items-start gap-2 text-sm md:col-span-2"><input type="checkbox" name="noindex" defaultChecked={a?.noindex} className="mt-1" /> <span>{t("adminKnowledge.f.noindex")}<span className="block text-xs text-charcoal-500">{t("adminKnowledge.f.noindexHint")}</span></span></label>
          <fieldset className="md:col-span-2">
            <legend className="label">{t("adminKnowledge.f.extraCategories")}</legend>
            <div className="grid gap-2 sm:grid-cols-2">{cats.map((c) => <label key={c.id} className="flex items-center gap-2 text-sm"><input type="checkbox" name="extraCategories" value={c.id} defaultChecked={extra.has(c.id)} /> {c.name}</label>)}</div>
            <p className="mt-1 text-xs text-charcoal-500">{t("adminKnowledge.f.extraCategoriesHint")}</p>
          </fieldset>
        </div>
      )}
      {others.length > 0 && (
        <fieldset className="rounded-lg border border-ivory-200 p-4">
          <legend className="px-1 text-sm font-medium">{t("adminKnowledge.f.related")}</legend>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((o) => <label key={o.slug} className="flex items-center gap-2 text-sm"><input type="checkbox" name="related" value={o.slug} defaultChecked={rel.has(o.slug)} /> {o.title}</label>)}
          </div>
        </fieldset>
      )}
    </ActionForm>
  );
}

type Faq = { id: string; question: string; answer: string; references: string; articleSlug: string; sort: number; categoryId: string | null };
export function FaqForm({ t, f, cats, articles, system }: { t: T; f?: Faq; cats: Cat[]; articles: { slug: string; title: string }[]; system: string }) {
  return (
    <ActionForm action={saveFaq} submit={f ? t("adminKnowledge.save") : t("adminKnowledge.create")}>
      <input type="hidden" name="system" value={system} />
      {f && <input type="hidden" name="id" value={f.id} />}
      <Field label={t("adminKnowledge.f.question")} name="question" required defaultValue={f?.question} />
      <Area label={t("adminKnowledge.f.answer")} name="answer" rows={6} defaultValue={f?.answer} />
      <Area label={t("adminKnowledge.f.references")} name="references" rows={3} defaultValue={f?.references} />
      <div className="grid gap-4 md:grid-cols-3">
        <Select label={t("adminKnowledge.f.category")} name="categoryId" options={[["", "—"], ...cats.map((c) => [c.id, c.name] as [string, string])]} defaultValue={f?.categoryId ?? ""} />
        <Select label={t("adminKnowledge.f.linkedArticle")} name="articleSlug" options={[["", t("adminKnowledge.f.noArticle")], ...articles.map((a) => [a.slug, a.title] as [string, string])]} defaultValue={f?.articleSlug ?? ""} />
        <Field label={t("adminKnowledge.f.sort")} name="sort" type="number" min={0} max={999} defaultValue={f?.sort ?? 0} />
      </div>
    </ActionForm>
  );
}

/** Status, people, dates, problems and the workflow buttons this user may use. */
export function Workflow({ t, kind, item, s, intl, problems }: {
  t: T; kind: "article" | "faq"; s: SessionPayload; intl: string; problems: string[];
  item: {
    id: string; status: string; authorId: string | null; authorName: string; reviewerName: string; version: number; reviewNote: string; publishedAt: Date | null; publishAt?: Date | null; reviewDue?: string | null;
    system?: string; editorialByName?: string; editorialAt?: Date | null; aiAssisted?: boolean; featured?: boolean; views?: number; withdrawnNote?: string; modifiedAt?: Date | null;
  };
}) {
  const blog = item.system === "BLOG";
  // Blog posts and Sexual Health pages pass an editorial review before the clinical one (EDITORIAL_SYSTEMS).
  const editorial = kind === "article" && needsEditorialReview(item.system);
  const canReview = can(s.role, "content:review");
  const own = !!item.authorId && item.authorId === s.uid;
  const actions = allowedKnowledgeActions(item, { uid: s.uid, can: (p) => can(s.role, p) });
  const st = kStatus(item);
  const danger = (a: KnowledgeAction) => a === "REJECT" || a === "ARCHIVE" || a === "REVISE";
  const withdraw = (a: KnowledgeAction) => blog && a === "ARCHIVE" && item.status === "PUBLISHED";
  const label = (a: KnowledgeAction) => t(withdraw(a) ? "adminKnowledge.action.WITHDRAW" : editorial && a === "SUBMIT" ? "adminKnowledge.action.SUBMIT_EDITORIAL" : `adminKnowledge.action.${a}`);
  return (
    <div className="card space-y-3" data-testid="knowledge-workflow">
      <div className="flex flex-wrap items-center gap-3">
        <span data-testid="knowledge-status"><Badge s={KSTATUS_BADGE[st] ?? "PENDING"} text={kStatusLabel(t, st, item.system)} /></span>
        <span className="text-sm text-charcoal-600">{t("adminKnowledge.version", { n: item.version })} · {t("adminKnowledge.author")}: {item.authorName || "—"}{editorial && <> · {t("adminKnowledge.editorialReviewer")}: <span data-testid="editorial-reviewer">{item.editorialByName || "—"}</span></>} · {t("adminKnowledge.reviewer")}: {item.reviewerName || "—"}</span>
        {blog && item.aiAssisted && <span className="rounded bg-gold-100 px-2 py-0.5 text-xs font-semibold text-gold-800" data-testid="ai-assisted-badge">{t("adminKnowledge.aiBadge")}</span>}
        {blog && item.featured && <span className="rounded bg-forest-100 px-2 py-0.5 text-xs font-semibold text-forest-800">{t("adminKnowledge.featuredBadge")}</span>}
        {blog && item.status === "PUBLISHED" && <span className="text-xs text-charcoal-500" data-testid="blog-views">{t("adminKnowledge.views", { n: item.views ?? 0 })}</span>}
        {item.publishedAt && <span className="text-xs text-charcoal-500">{t("adminKnowledge.published", { date: fmtDateTime(item.publishedAt, intl) })}</span>}
        {item.publishAt && item.publishAt > new Date() && <span className="text-xs text-charcoal-500">{t("adminKnowledge.scheduled", { date: fmtDateTime(item.publishAt, intl) })}</span>}
        {item.reviewDue && <span className={`text-xs ${item.status === "PUBLISHED" && reviewOverdue(item.reviewDue) ? "font-semibold text-red-700" : "text-charcoal-500"}`}>{t("adminKnowledge.nextReview", { date: fmtDate(item.reviewDue, intl) })}{item.status === "PUBLISHED" && reviewOverdue(item.reviewDue) && ` · ${t("adminKnowledge.overdue")}`}</span>}
      </div>
      {blog && item.withdrawnNote && <p className="text-sm text-red-800" data-testid="withdrawn-note">{t("adminKnowledge.withdrawnNote", { reason: item.withdrawnNote })}</p>}
      {editorial && <p className="text-xs text-charcoal-500">{t(blog ? "adminKnowledge.blogFlow" : "adminKnowledge.editorialFlow")}</p>}
      {item.reviewNote && <p className="text-sm text-charcoal-700">“{item.reviewNote}”</p>}
      {problems.length > 0 && <Notice tone="warn"><b>{t("adminKnowledge.mustFix")}</b><ul className="mt-1 list-disc pl-5">{problems.map((p) => <li key={p}>{t.label("adminKnowledge.problem", p, p)}</li>)}</ul></Notice>}
      {item.status === "IN_REVIEW" && own && canReview && <p className="text-sm text-charcoal-500">{t("adminKnowledge.ownWork")}</p>}
      <div className="flex flex-wrap gap-3">
        {actions.map((a) => (
          <ActionForm key={a} action={kind === "article" ? articleTransition : faqTransition} submit={label(a)} submitClass={danger(a) ? "btn-outline text-red-700" : "btn-primary"} className="space-y-2 rounded-lg border border-ivory-200 p-3">
            <input type="hidden" name="id" value={item.id} /><input type="hidden" name="action" value={a} />
            {(a === "REJECT" || a === "APPROVE" || a === "EDITORIAL") && <textarea className="textarea text-sm" name="note" rows={2} required={a === "REJECT"} aria-label={t("adminKnowledge.noteLabel")} placeholder={a === "REJECT" ? t("adminKnowledge.reasonRequired") : t("adminKnowledge.noteOptional")} />}
            {withdraw(a) && <textarea className="textarea text-sm" name="note" rows={2} required aria-label={t("adminKnowledge.withdrawReason")} placeholder={t("adminKnowledge.withdrawReason")} />}
          </ActionForm>
        ))}
        {blog && kind === "article" && can(s.role, "content:publish") && (item.featured || item.status === "PUBLISHED") && (
          <ActionForm action={setArticleFeatured} submit={t(item.featured ? "adminKnowledge.unfeature" : "adminKnowledge.feature")} submitClass="btn-outline" className="rounded-lg border border-ivory-200 p-3">
            <input type="hidden" name="id" value={item.id} /><input type="hidden" name="featured" value={item.featured ? "0" : "1"} />
          </ActionForm>
        )}
      </div>
      <Link href={`/admin/translations/content?entity=${kind}&item=${item.id}`} className="inline-block text-sm text-forest-700 underline">{t("adminKnowledge.translationsLink")}</Link>
    </div>
  );
}
