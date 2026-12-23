import Link from "next/link";
import { ContentHistory } from "@/components/content-history";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can, canEditItem } from "@/lib/rbac";
import { ActionForm } from "@/components/action-form";
import { Badge, Notice, PageHeader } from "@/components/ui";
import { ConditionForm } from "@/components/condition-form";
import { ConditionView } from "@/components/condition-view";
import { conditionTransition } from "@/app/actions/conditions";
import { ENTRY_ACTIONS, ENTRY_NOTE_REQUIRED, ENTRY_STATUS_BADGE, ENTRY_STATUS_LABELS, isEditable, type EntryAction } from "@/lib/library";
import { conditionProblems } from "@/lib/conditions";
import { groupRefs } from "@/lib/condition-groups";
import { fmtDate, fmtDateTime } from "@/lib/format";
import { LOCALES } from "@/i18n/config";
import { getLocale, getT } from "@/i18n/server";
import { translateProblem } from "@/lib/content-problems-i18n";
import { AddressEditor } from "@/components/address-editor";
import { EntryLibraryAdmin } from "@/components/health-library/entry-admin";
import { conditionHref } from "@/lib/url-map";

export default async function ConditionAdmin({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requirePermission("admin:access");
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const intl = LOCALES[locale].intl;
  if (!can(s.role, "content:edit") && !can(s.role, "content:review")) notFound();
  const c = await db.healthCondition.findUnique({ where: { id } });
  if (!c) notFound();
  const people = await db.user.findMany({ where: { id: { in: [c.authorId, c.reviewerId].filter((x): x is string => !!x) } }, select: { id: true, name: true } });
  const nameOf = (uid: string | null) => people.find((u) => u.id === uid)?.name ?? "—";
  const problems = conditionProblems({ ...c, groups: await groupRefs() });
  const allowed = (Object.keys(ENTRY_ACTIONS) as EntryAction[]).filter((a) => ENTRY_ACTIONS[a].from.includes(c.status) && can(s.role, ENTRY_ACTIONS[a].perm) && !(a === "APPROVE" && c.authorId === s.uid) && !((a === "SUBMIT" || a === "REVISE") && !canEditItem(s.role, s.uid, c.authorId)));
  const editable = isEditable(c.status) && canEditItem(s.role, s.uid, c.authorId);
  return (
    <div className="space-y-6">
      <PageHeader title={c.name} sub={c.reviewerId ? t("adminContent.common.versionAuthorReviewer", { version: c.version, author: nameOf(c.authorId), reviewer: nameOf(c.reviewerId) }) : t("adminContent.common.versionAuthor", { version: c.version, author: nameOf(c.authorId) })}
        actions={c.status === "PUBLISHED" ? <Link href={c.linkTo || conditionHref(c.slug)} className="btn-outline" target="_blank">{t("adminContent.conditions.viewPublic")}</Link> : undefined} />
      {can(s.role, "content:editAll") && <AddressEditor entity="HealthCondition" id={c.id} slug={c.slug} path={conditionHref(c.slug)} />}
      <div className="card space-y-3" data-testid="condition-workflow">
        <div className="flex flex-wrap items-center gap-3"><h2 className="section-title">{t("adminContent.common.review")}</h2><Badge s={ENTRY_STATUS_BADGE[c.status] ?? "PENDING"} text={t.label("adminContent.status", c.status, ENTRY_STATUS_LABELS[c.status] ?? c.status)} />
          {c.publishedAt && <span className="text-xs text-charcoal-500">{t("adminContent.common.published", { published: fmtDateTime(c.publishedAt, intl), due: fmtDate(c.reviewDue, intl) })}</span>}</div>
        {c.reviewNote && <p className="text-sm text-charcoal-700">{t("adminContent.common.reviewerNote", { note: c.reviewNote })}</p>}
        {problems.length > 0 && <Notice tone="warn"><b>{t("adminContent.common.mustFix")}</b><ul className="mt-1 list-disc pl-5">{problems.map((x) => <li key={x}>{translateProblem(t, x)}</li>)}</ul></Notice>}
        {c.status === "IN_REVIEW" && c.authorId === s.uid && <p className="text-sm text-charcoal-500">{t("adminContent.conditions.ownPage")}</p>}
        <div className="flex flex-wrap gap-4">
          {allowed.map((a) => (
            <ActionForm key={a} action={conditionTransition} submit={t.label("adminContent.entryAction", a, ENTRY_ACTIONS[a].label)} submitClass={ENTRY_NOTE_REQUIRED.includes(a) ? "btn-outline text-red-700" : "btn-primary"} className="space-y-2 rounded-lg border border-ivory-200 p-3">
              <input type="hidden" name="id" value={c.id} /><input type="hidden" name="action" value={a} />
              {(ENTRY_NOTE_REQUIRED.includes(a) || a === "APPROVE" || a === "RESUME") && <textarea className="textarea text-sm" name="note" rows={2} required={ENTRY_NOTE_REQUIRED.includes(a)} placeholder={ENTRY_NOTE_REQUIRED.includes(a) ? t("adminContent.common.reasonRequired") : t("adminContent.common.reviewNoteOptional")} />}
            </ActionForm>
          ))}
        </div>
      </div>
      <EntryLibraryAdmin c={c} s={s} />
      {editable ? <div className="card"><ConditionForm c={c} /></div> : <div className="card"><ConditionView c={c} unlock="UNLOCKED" /></div>}
      <ContentHistory entity="HealthCondition" id={id} show={can(s.role, "audit:view") || can(s.role, "content:review")} />
    </div>
  );
}
