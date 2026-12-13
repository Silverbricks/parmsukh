import Link from "next/link";
import type { AnatomyPage } from "@prisma/client";
import { ActionForm } from "@/components/action-form";
import { Area, Badge, Field, Notice, Select } from "@/components/ui";
import { can } from "@/lib/rbac";
import type { SessionPayload } from "@/lib/session";
import { KNOWLEDGE_ACTIONS, type KnowledgeAction } from "@/lib/knowledge";
import { ANATOMY_SYSTEMS } from "@/lib/anatomy-rules";
import { anatomyTransition, saveAnatomyPage } from "@/app/actions/anatomy";
import type { getT } from "@/i18n/server";

type T = Awaited<ReturnType<typeof getT>>;
export const BADGE: Record<string, string> = { DRAFT: "PENDING", IN_REVIEW: "PENDING", CHANGES_REQUESTED: "PENDING", APPROVED: "PROCESSING", PUBLISHED: "CONFIRMED", ARCHIVED: "CANCELLED" };

/** Page editor: all fields; locked (read-only) unless the page is a draft. */
export function PageForm({ t, p }: { t: T; p?: AnatomyPage | null }) {
  const locked = !!p && p.status !== "DRAFT" && p.status !== "CHANGES_REQUESTED";
  return (
    <ActionForm action={saveAnatomyPage} submit={t("anatomy.admin.save")} className="space-y-3">
      {p && <input type="hidden" name="id" value={p.id} />}
      <fieldset disabled={locked} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-3">
          <Select label={t("anatomy.admin.f.kind")} name="kind" required defaultValue={p?.kind ?? "PART"} options={[["SYSTEM", t("anatomy.admin.kind.SYSTEM")], ["PART", t("anatomy.admin.kind.PART")]]} />
          <Select label={t("anatomy.admin.f.system")} name="system" required defaultValue={p?.system ?? ""} options={ANATOMY_SYSTEMS.map((s) => [s.slug, t(`anatomy.systems.${s.slug}`)] as [string, string])} />
          <Field label={t("anatomy.admin.f.slug")} name="slug" defaultValue={p?.slug} hint={t("anatomy.admin.f.slugHint")} />
          <Field label={t("anatomy.admin.f.title")} name="title" required defaultValue={p?.title} className="sm:col-span-2" />
          <Field label={t("anatomy.admin.f.sort")} name="sort" type="number" defaultValue={String(p?.sort ?? 0)} />
        </div>
        <Area label={t("anatomy.admin.f.summary")} name="summary" rows={2} defaultValue={p?.summary} />
        <Area label={t("anatomy.admin.f.body")} name="body" rows={10} defaultValue={p?.body} />
        <Area label={t("anatomy.admin.f.parts")} name="parts" rows={6} defaultValue={p?.parts} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t("anatomy.admin.f.relatedConditions")} name="relatedConditions" defaultValue={p?.relatedConditions} hint={t("anatomy.admin.f.slugList")} />
          <Field label={t("anatomy.admin.f.relatedArticles")} name="relatedArticles" defaultValue={p?.relatedArticles} hint={t("anatomy.admin.f.slugList")} />
        </div>
        <Area label={t("anatomy.admin.f.sources")} name="sources" rows={3} defaultValue={p?.sources} />
      </fieldset>
      {locked && <p className="text-sm text-charcoal-600">{t("anatomy.admin.lockedHint")}</p>}
    </ActionForm>
  );
}

/** Status line and the workflow buttons this person may use (the author never approves their own work). */
export function Workflow({ t, what, item, s }: {
  t: T; what: "page" | "diagram"; s: SessionPayload;
  item: { id: string; status: string; authorId: string | null; reviewerName: string; version: number; reviewNote: string };
}) {
  const canReview = can(s.role, "content:review");
  const own = !!item.authorId && item.authorId === s.uid;
  const actions = (Object.keys(KNOWLEDGE_ACTIONS) as KnowledgeAction[]).filter((a) => KNOWLEDGE_ACTIONS[a].from.includes(item.status as never) && (!KNOWLEDGE_ACTIONS[a].review || (canReview && !own)));
  const danger = (a: KnowledgeAction) => a === "REJECT" || a === "ARCHIVE" || a === "REVISE";
  return (
    <div className="space-y-2" data-testid={`${what}-workflow`}>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <Badge s={BADGE[item.status] ?? "PENDING"} text={t(`adminKnowledge.status.${item.status}`)} />
        <span className="text-charcoal-600">{t("adminKnowledge.version", { n: item.version })} · {t("adminKnowledge.reviewer")}: {item.reviewerName || "—"}</span>
      </div>
      {item.reviewNote && <p className="text-sm text-charcoal-700">“{item.reviewNote}”</p>}
      {item.status === "IN_REVIEW" && own && canReview && <Notice tone="info">{t("adminKnowledge.ownWork")}</Notice>}
      <div className="flex flex-wrap gap-2">
        {actions.map((a) => (
          <ActionForm key={a} action={anatomyTransition} submit={t(`adminKnowledge.action.${a}`)} submitClass={danger(a) ? "btn-outline text-red-700" : "btn-primary"} className="space-y-2 rounded-lg border border-ivory-200 p-2">
            <input type="hidden" name="id" value={item.id} /><input type="hidden" name="action" value={a} /><input type="hidden" name="what" value={what} />
            {(a === "REJECT" || a === "APPROVE") && <textarea className="textarea text-sm" name="note" rows={2} required={a === "REJECT"} placeholder={a === "REJECT" ? t("adminKnowledge.reasonRequired") : t("adminKnowledge.noteOptional")} />}
          </ActionForm>
        ))}
      </div>
    </div>
  );
}

export const TranslateLink = ({ t, entity, id }: { t: T; entity: "anatomy" | "diagram"; id: string }) => (
  <Link href={`/admin/translations/content?entity=${entity}&item=${id}`} className="text-sm text-forest-700 underline">{t("adminKnowledge.translationsLink")}</Link>
);
