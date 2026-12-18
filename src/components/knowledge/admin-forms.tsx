import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { Area, Badge, Field, Notice, Select } from "@/components/ui";
import { articleTransition, faqTransition, saveArticle, saveFaq } from "@/app/actions/knowledge";
import { KNOWLEDGE_ACTIONS, allowedKnowledgeActions, type KnowledgeAction } from "@/lib/knowledge";
import { can } from "@/lib/rbac";
import { fmtDate, fmtDateTime } from "@/lib/format";
import type { T } from "@/i18n/format";
import type { SessionPayload } from "@/lib/session";

export const KSTATUS_BADGE: Record<string, string> = { DRAFT: "PENDING", IN_REVIEW: "PROCESSING", CHANGES_REQUESTED: "PENDING", APPROVED: "PROCESSING", PUBLISHED: "CONFIRMED", ARCHIVED: "CANCELLED", SCHEDULED: "PROCESSING" };
export const kStatus = (a: { status: string; publishAt?: Date | null }) => (a.status === "PUBLISHED" && a.publishAt && a.publishAt > new Date() ? "SCHEDULED" : a.status);

type Cat = { id: string; name: string };
type Art = {
  id: string; slug: string; categoryId: string; title: string; summary: string; body: string; seoTitle: string; seoDescription: string;
  references: string; related: string; imageAlt: string; imageName?: string | null; sort: number; publishAt: Date | null; facts?: string;
};

const toLocalInput = (d: Date | null) => (d ? new Date(d.getTime() + 330 * 60000).toISOString().slice(0, 16) : "");

export function ArticleForm({ t, a, cats, others, base, media = [] }: { t: T; a?: Art; cats: Cat[]; others: { slug: string; title: string }[]; base: string; media?: [string, string][] }) {
  const rel = new Set((a?.related ?? "").split(",").filter(Boolean));
  return (
    <ActionForm action={saveArticle} submit={a ? t("adminKnowledge.save") : t("adminKnowledge.create")}>
      {a && <input type="hidden" name="id" value={a.id} />}
      <div className="grid gap-4 md:grid-cols-3">
        <Field label={t("adminKnowledge.f.title")} name="title" required defaultValue={a?.title} className="md:col-span-2" />
        <Select label={t("adminKnowledge.f.category")} name="categoryId" required options={cats.map((c) => [c.id, c.name] as [string, string])} defaultValue={a?.categoryId} />
        {a ? <div className="text-sm md:col-span-2"><span className="label">{t("adminKnowledge.f.slug")}</span><code>{base}/{a.slug}</code></div>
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
  item: { id: string; status: string; authorId: string | null; authorName: string; reviewerName: string; version: number; reviewNote: string; publishedAt: Date | null; publishAt?: Date | null; reviewDue?: string | null };
}) {
  const canReview = can(s.role, "content:review");
  const own = !!item.authorId && item.authorId === s.uid;
  const actions = allowedKnowledgeActions(item, { uid: s.uid, can: (p) => can(s.role, p) });
  const st = kStatus(item);
  const danger = (a: KnowledgeAction) => a === "REJECT" || a === "ARCHIVE" || a === "REVISE";
  return (
    <div className="card space-y-3" data-testid="knowledge-workflow">
      <div className="flex flex-wrap items-center gap-3">
        <Badge s={KSTATUS_BADGE[st] ?? "PENDING"} text={t(`adminKnowledge.status.${st}`)} />
        <span className="text-sm text-charcoal-600">{t("adminKnowledge.version", { n: item.version })} · {t("adminKnowledge.author")}: {item.authorName || "—"} · {t("adminKnowledge.reviewer")}: {item.reviewerName || "—"}</span>
        {item.publishedAt && <span className="text-xs text-charcoal-500">{t("adminKnowledge.published", { date: fmtDateTime(item.publishedAt, intl) })}</span>}
        {item.publishAt && item.publishAt > new Date() && <span className="text-xs text-charcoal-500">{t("adminKnowledge.scheduled", { date: fmtDateTime(item.publishAt, intl) })}</span>}
        {item.reviewDue && <span className="text-xs text-charcoal-500">{t("adminKnowledge.nextReview", { date: fmtDate(item.reviewDue, intl) })}</span>}
      </div>
      {item.reviewNote && <p className="text-sm text-charcoal-700">“{item.reviewNote}”</p>}
      {problems.length > 0 && <Notice tone="warn"><b>{t("adminKnowledge.mustFix")}</b><ul className="mt-1 list-disc pl-5">{problems.map((p) => <li key={p}>{t.label("adminKnowledge.problem", p, p)}</li>)}</ul></Notice>}
      {item.status === "IN_REVIEW" && own && canReview && <p className="text-sm text-charcoal-500">{t("adminKnowledge.ownWork")}</p>}
      <div className="flex flex-wrap gap-3">
        {actions.map((a) => (
          <ActionForm key={a} action={kind === "article" ? articleTransition : faqTransition} submit={t(`adminKnowledge.action.${a}`)} submitClass={danger(a) ? "btn-outline text-red-700" : "btn-primary"} className="space-y-2 rounded-lg border border-ivory-200 p-3">
            <input type="hidden" name="id" value={item.id} /><input type="hidden" name="action" value={a} />
            {(a === "REJECT" || a === "APPROVE") && <textarea className="textarea text-sm" name="note" rows={2} required={a === "REJECT"} placeholder={a === "REJECT" ? t("adminKnowledge.reasonRequired") : t("adminKnowledge.noteOptional")} />}
          </ActionForm>
        ))}
      </div>
      <Link href={`/admin/translations/content?entity=${kind}&item=${item.id}`} className="inline-block text-sm text-forest-700 underline">{t("adminKnowledge.translationsLink")}</Link>
    </div>
  );
}
