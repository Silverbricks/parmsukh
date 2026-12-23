"use server";
import { notifyReview } from "@/lib/review-notify";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { can, canEditItem } from "@/lib/rbac";
import { istNow, str } from "@/lib/format";
import { ENTRY_ACTIONS, ENTRY_NOTE_REQUIRED, checkEntryAction, isEditable, reviewDueFrom, type EntryAction } from "@/lib/library";
import { CONDITION_CATEGORIES, conditionProblems, groupProblem, isSubgroup, slugify, splitCsv } from "@/lib/conditions";
import { groupRefs } from "@/lib/condition-groups";
import { SYSTEMS } from "@/lib/constants";
import type { FormState } from "./auth";
import { getT } from "@/i18n/server";
import { translateProblem } from "@/lib/content-problems-i18n";
import { slugTaken } from "@/lib/url-addresses";
import { isCategorySlug } from "@/lib/url-map";

/** Health condition pages: drafted by content editors, approved by a different reviewer (same rules as the library). */

function conditionData(fd: FormData) {
  const t = (k: string, max: number) => str(fd, k).slice(0, max);
  return {
    name: t("name", 160), altNames: t("altNames", 300), category: str(fd, "category"), subgroup: str(fd, "subgroup").slice(0, 40),
    summary: t("summary", 3000), causes: t("causes", 3000), symptoms: t("symptoms", 3000), selfCare: t("selfCare", 3000),
    naturalApproaches: t("naturalApproaches", 4000), homoeopathyInfo: t("homoeopathyInfo", 4000), ayurvedaInfo: t("ayurvedaInfo", 4000), herbalInfo: t("herbalInfo", 4000), evidenceLabel: str(fd, "evidenceLabel") || "TRADITIONAL", evidenceNote: t("evidenceNote", 1000),
    riskFactors: t("riskFactors", 3000), diagnosis: t("diagnosis", 3000), conventionalCare: t("conventionalCare", 3000), prevention: t("prevention", 3000), faqs: t("faqs", 6000),
    precautions: t("precautions", 3000), seekHelp: t("seekHelp", 2000), emergencySigns: t("emergencySigns", 2000), sources: t("sources", 3000),
    practitionerSystems: fd.getAll("practitionerSystems").map(String).filter((s) => s in SYSTEMS).join(","),
    relatedEntries: splitCsv(str(fd, "relatedEntries").toLowerCase()).filter((s) => /^[a-z0-9-]{1,80}$/.test(s)).slice(0, 12).join(","),
    seoTitle: t("seoTitle", 70), seoDescription: t("seoDescription", 200),
    // Natural Health & Treatment Library (23 Dec 2026).
    premiumGuide: t("premiumGuide", 12000), linkTo: t("linkTo", 200),
    extraCategories: fd.getAll("extraCategories").map(String).filter((k) => k in CONDITION_CATEGORIES && k !== str(fd, "category")).join(","),
  };
}

export async function saveCondition(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("content:edit");
  const tr = await getT();
  const id = str(fd, "id");
  const data = conditionData(fd);
  if (!data.name) return { error: tr("adminContent.problem.nameRequired") };
  if (!(data.category in CONDITION_CATEGORIES)) return { error: tr("adminContent.problem.chooseCategory") };
  if (data.subgroup && !isSubgroup(data.category, data.subgroup, await groupRefs())) return { error: tr("adminContent.problem.chooseSubgroup") };
  if (id) {
    const c = await db.healthCondition.findUnique({ where: { id } });
    if (!c) return { error: tr("adminContent.conditions.notFound") };
    if (!isEditable(c.status)) return { error: tr("adminContent.conditions.onlyDrafts") };
    if (!canEditItem(s.role, s.uid, c.authorId)) return { error: tr("adminCms.notYours") };
    await db.healthCondition.update({ where: { id }, data });
    await audit(s, "CONDITION_UPDATED", "HealthCondition", id);
    revalidatePath(`/admin/conditions/${id}`);
    const problems = conditionProblems({ ...data, groups: await groupRefs() });
    return { message: problems.length ? tr("adminContent.common.draftSavedBut", { problem: translateProblem(tr, problems[0]) }) : tr("adminContent.common.draftSaved") };
  }
  let slug = slugify(data.name) || "condition";
  // Library categories and entries share /health-library/{slug}: an entry never takes a category's address.
  if (isCategorySlug(slug)) slug = `${slug}-condition`;
  // Condition pages share /health-library/{slug} with Men's Health condition pages (URL SRS): never reuse a slug.
  if (await slugTaken("HealthCondition", slug)) slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
  const c = await db.healthCondition.create({ data: { ...data, slug, authorId: s.uid } });
  await audit(s, "CONDITION_CREATED", "HealthCondition", c.id);
  redirect(`/admin/conditions/${c.id}`);
}

export async function conditionTransition(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("admin:access");
  const tr = await getT();
  const id = str(fd, "id"), action = str(fd, "action") as EntryAction, note = str(fd, "note").slice(0, 1000);
  if (!(action in ENTRY_ACTIONS)) return { error: tr("adminContent.problem.unknownAction") };
  const c = await db.healthCondition.findUnique({ where: { id } });
  if (!c) return { error: tr("adminContent.conditions.notFound") };
  if (ENTRY_NOTE_REQUIRED.includes(action) && !note) return { error: tr("adminContent.common.giveReason") };
  const err = checkEntryAction(action, c, { id: s.uid, perms: (p) => can(s.role, p) }, conditionProblems({ ...c, groups: await groupRefs() }));
  if (err) return { error: translateProblem(tr, err) };
  const t = ENTRY_ACTIONS[action];
  const res = await db.healthCondition.updateMany({
    where: { id, status: c.status },
    data: {
      status: t.to,
      ...(action === "SUBMIT" ? { submittedAt: new Date(), reviewNote: "" } : {}),
      ...(action === "APPROVE" ? { reviewerId: s.uid, reviewNote: note } : {}),
      ...(action === "PUBLISH" ? { publishedAt: new Date(), reviewDue: reviewDueFrom(istNow().date) } : {}),
      ...(ENTRY_NOTE_REQUIRED.includes(action) || action === "RESUME" ? { reviewerId: s.uid, reviewNote: note } : {}),
      ...(action === "REVISE" ? { version: { increment: 1 }, reviewerId: null, publishedAt: null, reviewDue: null } : {}),
    },
  });
  if (res.count === 0) return { error: tr("adminContent.conditions.changed") };
  await audit(s, `CONDITION_${action}`, "HealthCondition", id, { from: c.status, to: t.to, ...(note ? { note } : {}) });
  await notifyReview(action, { title: c.name, authorId: c.authorId }, { uid: s.uid, name: s.name });
  revalidatePath(`/admin/conditions/${id}`);
  revalidatePath("/health-library", "layout");
  revalidatePath(`/health-library/${c.slug}`);
  return { message: tr("adminContent.common.done", { action: tr.label("adminContent.entryAction", action, t.label) }) };
}

/**
 * Condition groups (owner decision 13 Dec 2026): added and renamed without code changes. A group's category and key
 * (its ?group= address) are fixed once created so existing pages and links keep working; groups are switched off,
 * never deleted.
 */
export async function saveConditionGroup(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("site:manage");
  const tr = await getT();
  const id = str(fd, "id");
  const names = { name: str(fd, "name").slice(0, 80), nameHi: str(fd, "nameHi").slice(0, 80), namePa: str(fd, "namePa").slice(0, 80) };
  const sort = Math.max(0, Math.min(9999, Math.round(Number(str(fd, "sort")) || 0)));
  const active = fd.get("active") === "on";
  if (id) {
    const g = await db.conditionGroup.findUnique({ where: { id } });
    if (!g) return { error: tr("adminContent.groups.notFound") };
    const p = groupProblem({ category: g.category, key: g.key, name: names.name });
    if (p) return { error: tr(`adminContent.groups.${p}`) };
    await db.conditionGroup.update({ where: { id }, data: { ...names, sort, active } });
    await audit(s, "CONDITION_GROUP_UPDATED", "ConditionGroup", id, { category: g.category, key: g.key, active });
  } else {
    const category = str(fd, "category");
    const key = (str(fd, "key") || slugify(names.name)).toLowerCase().slice(0, 40);
    const p = groupProblem({ category, key, name: names.name });
    if (p) return { error: tr(`adminContent.groups.${p}`) };
    if (await db.conditionGroup.findUnique({ where: { category_key: { category, key } } })) return { error: tr("adminContent.groups.groupTaken") };
    const g = await db.conditionGroup.create({ data: { category, key, ...names, sort, active: true } });
    await audit(s, "CONDITION_GROUP_CREATED", "ConditionGroup", g.id, { category, key });
  }
  revalidatePath("/admin/conditions/groups");
  revalidatePath("/health-library", "layout");
  return { message: tr("adminContent.groups.saved") };
}
