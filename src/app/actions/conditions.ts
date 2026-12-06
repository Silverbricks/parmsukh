"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { can } from "@/lib/rbac";
import { istNow, str } from "@/lib/format";
import { ENTRY_ACTIONS, ENTRY_NOTE_REQUIRED, checkEntryAction, reviewDueFrom, type EntryAction } from "@/lib/library";
import { CONDITION_CATEGORIES, conditionProblems, slugify, splitCsv } from "@/lib/conditions";
import { SYSTEMS } from "@/lib/constants";
import type { FormState } from "./auth";

/** Health condition pages: drafted by content editors, approved by a different reviewer (same rules as the library). */

function conditionData(fd: FormData) {
  const t = (k: string, max: number) => str(fd, k).slice(0, max);
  return {
    name: t("name", 160), altNames: t("altNames", 300), category: str(fd, "category"),
    summary: t("summary", 3000), causes: t("causes", 3000), symptoms: t("symptoms", 3000), selfCare: t("selfCare", 3000),
    naturalApproaches: t("naturalApproaches", 4000), evidenceLabel: str(fd, "evidenceLabel") || "TRADITIONAL", evidenceNote: t("evidenceNote", 1000),
    precautions: t("precautions", 3000), seekHelp: t("seekHelp", 2000), emergencySigns: t("emergencySigns", 2000), sources: t("sources", 3000),
    practitionerSystems: fd.getAll("practitionerSystems").map(String).filter((s) => s in SYSTEMS).join(","),
    relatedEntries: splitCsv(str(fd, "relatedEntries").toLowerCase()).filter((s) => /^[a-z0-9-]{1,80}$/.test(s)).slice(0, 12).join(","),
    seoTitle: t("seoTitle", 70), seoDescription: t("seoDescription", 200),
  };
}

export async function saveCondition(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("content:edit");
  const id = str(fd, "id");
  const data = conditionData(fd);
  if (!data.name) return { error: "Name is required." };
  if (!(data.category in CONDITION_CATEGORIES)) return { error: "Choose a category." };
  if (id) {
    const c = await db.healthCondition.findUnique({ where: { id } });
    if (!c) return { error: "Condition not found." };
    if (c.status !== "DRAFT") return { error: "Only drafts can be edited. Archive the page and revise it to make changes." };
    await db.healthCondition.update({ where: { id }, data });
    await audit(s, "CONDITION_UPDATED", "HealthCondition", id);
    revalidatePath(`/admin/conditions/${id}`);
    const problems = conditionProblems(data);
    return { message: problems.length ? `Draft saved. Before it can be submitted: ${problems[0]}` : "Draft saved." };
  }
  let slug = slugify(data.name) || "condition";
  if (await db.healthCondition.findUnique({ where: { slug } })) slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
  const c = await db.healthCondition.create({ data: { ...data, slug, authorId: s.uid } });
  await audit(s, "CONDITION_CREATED", "HealthCondition", c.id);
  redirect(`/admin/conditions/${c.id}`);
}

export async function conditionTransition(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("admin:access");
  const id = str(fd, "id"), action = str(fd, "action") as EntryAction, note = str(fd, "note").slice(0, 1000);
  if (!(action in ENTRY_ACTIONS)) return { error: "Unknown action." };
  const c = await db.healthCondition.findUnique({ where: { id } });
  if (!c) return { error: "Condition not found." };
  if (ENTRY_NOTE_REQUIRED.includes(action) && !note) return { error: "Give a reason." };
  const err = checkEntryAction(action, c, { id: s.uid, perms: (p) => can(s.role, p) }, conditionProblems(c));
  if (err) return { error: err };
  const t = ENTRY_ACTIONS[action];
  const res = await db.healthCondition.updateMany({
    where: { id, status: c.status },
    data: {
      status: t.to,
      ...(action === "SUBMIT" ? { submittedAt: new Date(), reviewNote: "" } : {}),
      ...(action === "APPROVE" ? { reviewerId: s.uid, publishedAt: new Date(), reviewDue: reviewDueFrom(istNow().date), reviewNote: note } : {}),
      ...(ENTRY_NOTE_REQUIRED.includes(action) || action === "RESUME" ? { reviewerId: s.uid, reviewNote: note } : {}),
      ...(action === "REVISE" ? { version: { increment: 1 }, reviewerId: null, publishedAt: null, reviewDue: null } : {}),
    },
  });
  if (res.count === 0) return { error: "The page was changed by someone else. Reload and try again." };
  await audit(s, `CONDITION_${action}`, "HealthCondition", id, { from: c.status, to: t.to });
  revalidatePath(`/admin/conditions/${id}`);
  revalidatePath("/conditions");
  revalidatePath(`/conditions/${c.slug}`);
  return { message: `${t.label}: done.` };
}
