"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { can } from "@/lib/rbac";
import { str } from "@/lib/format";
import { saveRevision } from "@/lib/revisions";
import { isManagedPageKey, MANAGED_PAGES, PAGE_ACTIONS, pageActionProblem, pageProblems, parsePageTexts, type PageAction, type PageTexts } from "@/lib/managed-page-rules";
import { LOCALE_CODES } from "@/i18n/config";
import { getT } from "@/i18n/server";
import type { FormState } from "./auth";

// Addendum AD phase 6 (AD-C1–C3): managed fixed pages. Saving edits the working copy only; the public sees the last
// published version until a new one is approved and published. Every save keeps the previous version (ContentRevision).

const say = async (k: string, vars?: Record<string, string | number>) => (await getT())(`adminCms.pages.msg.${k}`, vars);
/** India time (as everywhere in the admin), or empty. */
function when(v: string): Date | null | undefined {
  if (!v) return null;
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v)) return undefined;
  const d = new Date(`${v}:00+05:30`);
  return Number.isNaN(d.getTime()) ? undefined : d;
}
const refresh = (key: string) => {
  revalidatePath("/admin/cms/pages");
  revalidatePath(`/admin/cms/pages/${key}`);
  if (isManagedPageKey(key)) revalidatePath(MANAGED_PAGES[key].path);
};
async function editorName(uid: string) { return (await db.user.findUnique({ where: { id: uid }, select: { name: true } }))?.name ?? ""; }

export async function saveManagedPage(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requireAnyPermission(["content:edit"]);
  const key = str(fd, "key");
  if (!isManagedPageKey(key)) return { error: await say("notFound") };
  const texts: PageTexts = {};
  for (const l of LOCALE_CODES) {
    const title = str(fd, `title_${l}`).slice(0, 200), body = String(fd.get(`body_${l}`) ?? "").replace(/\r\n/g, "\n").trim().slice(0, 25000);
    if (title || body) texts[l] = { title, body, approved: false };
  }
  const problems = pageProblems(texts);
  if (problems.length) return { error: (await Promise.all(problems.map((p) => say(`problem.${p}`)))).join(" ") };
  const cur = await db.managedPage.findUnique({ where: { key } });
  if (cur?.status === "ARCHIVED") return { error: await say("archived") };
  const json = JSON.stringify(texts);
  if (cur && cur.textsJson === json) return { message: await say("noChanges") };
  if (cur) await saveRevision("ManagedPage", { ...cur, authorName: cur.authorId ? await editorName(cur.authorId) : "" }, { uid: s.uid, name: s.name });
  const row = await db.managedPage.upsert({
    where: { key },
    create: { key, textsJson: json, authorId: s.uid, updatedById: s.uid },
    // Any change goes back to Draft and needs review again; the published version stays live meanwhile.
    update: { textsJson: json, status: "DRAFT", authorId: s.uid, updatedById: s.uid, reviewerId: null, reviewedAt: null, version: { increment: 1 } },
  });
  await audit(s, "MANAGED_PAGE_SAVED", "ManagedPage", row.id, { key, from: cur?.status ?? null, languages: Object.keys(texts) });
  refresh(key);
  // The editor is rebuilt for the new version (so it never shows old text); the page shows the confirmation.
  redirect(`/admin/cms/pages/${key}?done=${cur && cur.status !== "DRAFT" ? "savedBackToDraft" : "saved"}`);
}

export async function managedPageTransition(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requireAnyPermission(["content:edit", "content:review"]);
  const key = str(fd, "key"), action = str(fd, "action") as PageAction, note = str(fd, "note").slice(0, 1000);
  if (!isManagedPageKey(key) || !(action in PAGE_ACTIONS)) return { error: await say("notFound") };
  const p = await db.managedPage.findUnique({ where: { key } });
  if (!p) return { error: await say("notFound") };
  const err = pageActionProblem(action, p, { uid: s.uid, can: (perm) => can(s.role, perm) });
  if (err) {
    await audit(s, "MANAGED_PAGE_REFUSED", "ManagedPage", p.id, { key, action, status: p.status, reason: err });
    return { error: await say(`problem.${err}`) };
  }
  if (action === "REJECT" && note.length < 3) return { error: await say("reasonNeeded") };
  const texts = parsePageTexts(p.textsJson);
  const now = new Date();
  const data: Record<string, unknown> = { status: PAGE_ACTIONS[action].to, updatedById: s.uid };
  if (action === "SUBMIT" && pageProblems(texts).length) return { error: await say("problem.body") };
  if (action === "APPROVE") {
    // Each translation is approved on its own (AD-T2); English always is, as the page's base text.
    for (const l of Object.keys(texts)) texts[l]!.approved = l === "en" || fd.get(`approve_${l}`) === "on";
    Object.assign(data, { textsJson: JSON.stringify(texts), reviewerId: s.uid, reviewedAt: now, reviewNote: note });
  }
  if (action === "REJECT") Object.assign(data, { reviewNote: note, reviewerId: null, reviewedAt: null });
  if (action === "PUBLISH") {
    const at = when(str(fd, "publishAt"));
    if (at === undefined) return { error: await say("dates") };
    // Only approved languages go live; the rest fall back to English on the public page.
    const live: PageTexts = {};
    for (const [l, v] of Object.entries(texts)) if (v && (l === "en" || v.approved)) live[l] = v;
    Object.assign(data, { publishedJson: JSON.stringify(live), publishAt: at && at > now ? at : null, publishedById: s.uid, publishedAt: now });
  }
  if (action === "ARCHIVE") Object.assign(data, { publishedJson: "", publishAt: null }); // off the site at once
  // Guarded: act on exactly the version that was looked at.
  const r = await db.managedPage.updateMany({ where: { id: p.id, status: p.status, updatedAt: p.updatedAt }, data });
  if (!r.count) return { error: await say("changed") };
  await audit(s, `MANAGED_PAGE_${action}`, "ManagedPage", p.id, { key, from: p.status, to: PAGE_ACTIONS[action].to, ...(note ? { note } : {}), ...(action === "APPROVE" ? { languages: Object.keys(texts).filter((l) => texts[l]!.approved) } : {}) });
  refresh(key);
  // The step's button is gone once the status changes, so the confirmation is shown by the page itself.
  redirect(`/admin/cms/pages/${key}?done=${action}`);
}

/** Puts an earlier version back as the working copy (a Draft that needs review again). Audited and itself kept as a version. */
export async function restoreManagedPageVersion(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requireAnyPermission(["content:edit"]);
  const rev = await db.contentRevision.findUnique({ where: { id: str(fd, "revisionId") } });
  if (!rev || rev.entity !== "ManagedPage") return { error: await say("notFound") };
  const p = await db.managedPage.findUnique({ where: { id: rev.entityId } });
  if (!p || p.status === "ARCHIVED") return { error: await say("notFound") };
  let textsJson = "{}";
  try { textsJson = String(JSON.parse(rev.data).textsJson ?? "{}"); } catch { /* keep empty */ }
  const texts = parsePageTexts(textsJson);
  for (const l of Object.keys(texts)) texts[l]!.approved = false;
  await saveRevision("ManagedPage", { ...p, authorName: p.authorId ? await editorName(p.authorId) : "" }, { uid: s.uid, name: s.name }, "RESTORE", rev.id);
  await db.managedPage.update({ where: { id: p.id }, data: { textsJson: JSON.stringify(texts), status: "DRAFT", authorId: s.uid, updatedById: s.uid, reviewerId: null, reviewedAt: null, version: { increment: 1 } } });
  await audit(s, "MANAGED_PAGE_RESTORED", "ManagedPage", p.id, { key: p.key, revision: rev.id, fromVersion: rev.version });
  refresh(p.key);
  redirect(`/admin/cms/pages/${p.key}?done=restored`);
}
