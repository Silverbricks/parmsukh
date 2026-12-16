"use server";
import { notifyReview } from "@/lib/review-notify";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { can, canEditItem } from "@/lib/rbac";
import { istNow, str } from "@/lib/format";
import { CONCERNS, ENTRY_ACTIONS, ENTRY_NOTE_REQUIRED, EVIDENCE_LABELS, LIBRARY_SYSTEMS, checkEntryAction, entryProblems, isEditable, reviewDueFrom, splitList, type EntryAction } from "@/lib/library";
import type { FormState } from "./auth";
import { getT } from "@/i18n/server";
import { translateProblem } from "@/lib/content-problems-i18n";
import { slugTaken } from "@/lib/url-addresses";

const RESERVED_LIBRARY_SLUGS = new Set(["natural-wellness", "herbal"]);
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 60);

function entryData(fd: FormData) {
  const concerns = fd.getAll("concerns").map(String).filter((c) => c in CONCERNS);
  const countries = str(fd, "countries").toUpperCase();
  const minAge = Math.max(0, Math.min(120, Math.round(Number(str(fd, "minAge")) || 18)));
  return {
    system: str(fd, "system"), title: str(fd, "title").slice(0, 160), altNames: str(fd, "altNames").slice(0, 300),
    summary: str(fd, "summary").slice(0, 2000), traditional: str(fd, "traditional").slice(0, 4000),
    evidenceLabel: str(fd, "evidenceLabel"), evidenceNote: str(fd, "evidenceNote").slice(0, 1000),
    safety: str(fd, "safety").slice(0, 3000), forms: str(fd, "forms").slice(0, 300), sources: str(fd, "sources").slice(0, 3000),
    partsUsed: str(fd, "partsUsed").slice(0, 300), preparation: str(fd, "preparation").slice(0, 2000),
    contraindications: str(fd, "contraindications").slice(0, 2000), interactions: str(fd, "interactions").slice(0, 2000),
    concerns: concerns.join(","),
    countries: countries === "" || countries === "ALL" ? "ALL" : splitList(countries).filter((c) => /^[A-Z]{2}$/.test(c)).join(",") || "ALL",
    minAge,
  };
}

/** Create or edit an entry. Only drafts can be edited, so published text never changes without review. */
export async function saveEntry(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("content:edit");
  const t = await getT();
  const id = str(fd, "id");
  const data = entryData(fd);
  if (!(data.system in LIBRARY_SYSTEMS)) return { error: t("adminContent.problem.chooseLibrary") };
  if (!(data.evidenceLabel in EVIDENCE_LABELS)) return { error: t("adminContent.problem.chooseEvidence") };
  if (!data.title || !data.summary) return { error: t("adminContent.library.titleSummaryRequired") };
  if (id) {
    const e = await db.libraryEntry.findUnique({ where: { id } });
    if (!e) return { error: t("adminContent.library.notFound") };
    if (!isEditable(e.status)) return { error: t("adminContent.library.onlyDrafts") };
    if (!canEditItem(s.role, s.uid, e.authorId)) return { error: t("adminCms.notYours") };
    await db.libraryEntry.updateMany({ where: { id, status: e.status }, data });
    await audit(s, "LIBRARY_ENTRY_UPDATED", "LibraryEntry", id);
    revalidatePath(`/admin/library/${id}`);
    const problems = entryProblems(data);
    return { message: problems.length ? t("adminContent.common.draftSavedBut", { problem: translateProblem(t, problems[0]) }) : t("adminContent.common.draftSaved") };
  }
  let slug = slugify(data.title) || "entry";
  // Entries live at /knowledge/{slug} (URL SRS), shared with knowledge articles: never reuse a slug or a fixed page.
  if (RESERVED_LIBRARY_SLUGS.has(slug) || await slugTaken("LibraryEntry", slug)) slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
  const e = await db.libraryEntry.create({ data: { ...data, slug, authorId: s.uid } });
  await audit(s, "LIBRARY_ENTRY_CREATED", "LibraryEntry", e.id);
  redirect(`/admin/library/${e.id}`);
}

export async function entryTransition(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("admin:access");
  const tr = await getT();
  const id = str(fd, "id"), action = str(fd, "action") as EntryAction, note = str(fd, "note").slice(0, 1000);
  if (!(action in ENTRY_ACTIONS)) return { error: tr("adminContent.problem.unknownAction") };
  const e = await db.libraryEntry.findUnique({ where: { id } });
  if (!e) return { error: tr("adminContent.library.notFound") };
  if (ENTRY_NOTE_REQUIRED.includes(action) && !note) return { error: tr("adminContent.common.giveReason") };
  const err = checkEntryAction(action, e, { id: s.uid, perms: (p) => can(s.role, p) }, entryProblems(e));
  if (err) return { error: translateProblem(tr, err) };
  const today = istNow().date, t = ENTRY_ACTIONS[action];
  const res = await db.libraryEntry.updateMany({
    where: { id, status: e.status },
    data: {
      status: t.to,
      ...(action === "SUBMIT" ? { submittedAt: new Date(), reviewNote: "" } : {}),
      ...(action === "APPROVE" ? { reviewerId: s.uid, reviewNote: note } : {}),
      ...(action === "PUBLISH" ? { publishedAt: new Date(), reviewDue: reviewDueFrom(today) } : {}),
      ...(ENTRY_NOTE_REQUIRED.includes(action) || action === "RESUME" ? { reviewerId: s.uid, reviewNote: note } : {}),
      ...(action === "REVISE" ? { version: { increment: 1 }, reviewerId: null, publishedAt: null, reviewDue: null } : {}),
    },
  });
  if (res.count === 0) return { error: tr("adminContent.library.changed") };
  await audit(s, `LIBRARY_ENTRY_${action}`, "LibraryEntry", id, { from: e.status, to: t.to, ...(note ? { note } : {}) });
  await notifyReview(action, { title: e.title, authorId: e.authorId }, { uid: s.uid, name: s.name });
  revalidatePath(`/admin/library/${id}`);
  revalidatePath("/knowledge/health-library");
  return { message: tr("adminContent.common.done", { action: tr.label("adminContent.entryAction", action, t.label) }) };
}
