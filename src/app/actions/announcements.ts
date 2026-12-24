"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAnyPermission, requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { can } from "@/lib/rbac";
import { str } from "@/lib/format";
import { safeBannerHref } from "@/lib/banners";
import { clinicalWords } from "@/lib/email-centre";
import { announcementProblems, approvePermission, canDo, parseTexts, type Texts } from "@/lib/announcement-rules";
import { LOCALE_CODES } from "@/i18n/config";
import { getT } from "@/i18n/server";
import type { FormState } from "./auth";

/** <input type="datetime-local"> in India time (as banners), or empty. */
function when(v: string): Date | null | undefined {
  if (!v) return null;
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v)) return undefined;
  const d = new Date(`${v}:00+05:30`);
  return Number.isNaN(d.getTime()) ? undefined : d;
}
const say = async (k: string, vars?: Record<string, string | number>) => (await getT())(`announcements.msg.${k}`, vars);
const done = (id?: string) => { revalidatePath("/admin/announcements"); if (id) revalidatePath(`/admin/announcements/${id}`); revalidatePath("/", "layout"); };

/**
 * Creates or edits an announcement (AD-A1, AD-A3). Editing one that is in review or approved sends it back to Draft:
 * the changed wording must be approved again, and so must each translation. Wording with health words is marked as a
 * health announcement, which only a clinical reviewer can approve (AD-A2).
 */
export async function saveAnnouncement(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("announcements:manage");
  const id = str(fd, "id");
  const cur = id ? await db.scheduledAnnouncement.findUnique({ where: { id } }) : null;
  if (id && !cur) return { error: await say("notFound") };
  if (cur && !canDo("edit", cur.status)) return { error: await say("wrongStatus") };
  const texts: Texts = {};
  for (const l of LOCALE_CODES) {
    const heading = str(fd, `heading_${l}`).trim().slice(0, 200), body = String(fd.get(`body_${l}`) ?? "").trim().slice(0, 1000);
    if (heading || body) texts[l] = { heading, body, approved: false };
  }
  const level = str(fd, "level");
  const audience = {
    level, language: level === "GROUP" ? str(fd, "language") || null : null, country: level === "GROUP" ? str(fd, "country").toUpperCase() || null : null,
    premium: level === "GROUP" && fd.get("premium") === "on", role: level === "GROUP" ? str(fd, "role") || null : null,
  };
  const startsAt = when(str(fd, "startsAt")), endsAt = when(str(fd, "endsAt"));
  if (startsAt === undefined || endsAt === undefined) return { error: await say("dates") };
  const href = safeBannerHref(str(fd, "href"));
  const linkLabel = str(fd, "linkLabel").slice(0, 40);
  const data = { device: str(fd, "device") || "BOTH", frequency: str(fd, "frequency") || "ALWAYS", startsAt, endsAt, href, inApp: fd.get("inApp") === "on" };
  const problems = announcementProblems({ texts, audience, ...data });
  if (linkLabel && !href) problems.push("linkWithoutHref");
  if (problems.length) return { error: (await Promise.all([...new Set(problems)].map((p) => say(`problem.${p}`)))).join(" ") };
  const flagged = clinicalWords(Object.values(texts).map((x) => `${x!.heading} ${x!.body}`).join(" "));
  const health = fd.get("health") === "on" || flagged.length > 0;
  const row = { textsJson: JSON.stringify(texts), health, ...data, href: href ?? "", linkLabel, status: "DRAFT", approvedById: null, approvedAt: null, rejectedReason: "" };
  const aud = { level: audience.level, language: audience.language, country: audience.country, premium: audience.premium, role: audience.role };
  if (cur) {
    await db.scheduledAnnouncement.update({ where: { id: cur.id }, data: { ...row, audience: { upsert: { create: aud, update: aud } } } });
    await audit(s, "ANNOUNCEMENT_UPDATED", "ScheduledAnnouncement", cur.id, { from: cur.status, health, level });
    done(cur.id);
    return { message: await say(cur.status === "DRAFT" ? "saved" : "savedBackToDraft") };
  }
  const a = await db.scheduledAnnouncement.create({ data: { ...row, authorId: s.uid, audience: { create: aud } } });
  await audit(s, "ANNOUNCEMENT_CREATED", "ScheduledAnnouncement", a.id, { health, level });
  done();
  redirect(`/admin/announcements/${a.id}?created=1`);
}

/** Draft → In review. */
export async function submitAnnouncement(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("announcements:manage");
  const a = await db.scheduledAnnouncement.findUnique({ where: { id: str(fd, "id") } });
  if (!a) return { error: await say("notFound") };
  if (!canDo("submit", a.status)) return { error: await say("wrongStatus") };
  const r = await db.scheduledAnnouncement.updateMany({ where: { id: a.id, status: "DRAFT" }, data: { status: "IN_REVIEW" } });
  if (!r.count) return { error: await say("wrongStatus") };
  await audit(s, "ANNOUNCEMENT_SUBMITTED", "ScheduledAnnouncement", a.id);
  done(a.id);
  // The form that sent this disappears with the new status, so the confirmation is shown by the page.
  redirect(`/admin/announcements/${a.id}?done=submitted`);
}

/**
 * In review → Approved (or back to Draft with a reason). Never by its author; a health announcement only by a clinical
 * reviewer (AD-A2). The approver ticks each translation they checked; unticked ones are never shown (AD-T2).
 */
export async function reviewAnnouncement(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requireAnyPermission(["announcements:manage", "content:review"]);
  const a = await db.scheduledAnnouncement.findUnique({ where: { id: str(fd, "id") } });
  if (!a) return { error: await say("notFound") };
  const decision = str(fd, "decision");
  if (!can(s.role, approvePermission(a.health))) {
    await audit(s, "ANNOUNCEMENT_REVIEW_REFUSED", "ScheduledAnnouncement", a.id, { reason: "permission", health: a.health });
    return { error: await say(a.health ? "healthReviewer" : "noPermission") };
  }
  if (!canDo(decision === "REJECT" ? "reject" : "approve", a.status)) return { error: await say("wrongStatus") };
  if (a.authorId === s.uid) {
    await audit(s, "ANNOUNCEMENT_REVIEW_REFUSED", "ScheduledAnnouncement", a.id, { reason: "author" });
    return { error: await say("ownWork") };
  }
  if (decision === "REJECT") {
    const reason = str(fd, "reason").trim().slice(0, 300);
    if (reason.length < 3) return { error: await say("reasonNeeded") };
    const r = await db.scheduledAnnouncement.updateMany({ where: { id: a.id, status: "IN_REVIEW", updatedAt: a.updatedAt }, data: { status: "DRAFT", rejectedReason: reason } });
    if (!r.count) return { error: await say("changed") };
    await audit(s, "ANNOUNCEMENT_REJECTED", "ScheduledAnnouncement", a.id, { reason });
    done(a.id);
    redirect(`/admin/announcements/${a.id}?done=rejected`);
  }
  const texts = parseTexts(a.textsJson);
  for (const l of Object.keys(texts)) texts[l]!.approved = l === "en" || fd.get(`approve_${l}`) === "on";
  // Guarded on updatedAt: approve exactly the version that was reviewed.
  const r = await db.scheduledAnnouncement.updateMany({ where: { id: a.id, status: "IN_REVIEW", updatedAt: a.updatedAt }, data: { status: "APPROVED", textsJson: JSON.stringify(texts), approvedById: s.uid, approvedAt: new Date(), rejectedReason: "" } });
  if (!r.count) return { error: await say("changed") };
  await audit(s, "ANNOUNCEMENT_APPROVED", "ScheduledAnnouncement", a.id, { health: a.health, languages: Object.keys(texts).filter((l) => texts[l]!.approved) });
  done(a.id);
  redirect(`/admin/announcements/${a.id}?done=approved`);
}

/** Approved (scheduled or live) → Withdrawn, with a reason. It disappears at once and is never sent afterwards. */
export async function withdrawAnnouncement(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("announcements:manage");
  const a = await db.scheduledAnnouncement.findUnique({ where: { id: str(fd, "id") } });
  if (!a) return { error: await say("notFound") };
  if (!canDo("withdraw", a.status)) return { error: await say("wrongStatus") };
  const reason = str(fd, "reason").trim().slice(0, 300);
  if (reason.length < 3) return { error: await say("reasonNeeded") };
  await db.scheduledAnnouncement.update({ where: { id: a.id }, data: { status: "WITHDRAWN", withdrawnById: s.uid, withdrawnAt: new Date(), withdrawReason: reason } });
  await audit(s, "ANNOUNCEMENT_WITHDRAWN", "ScheduledAnnouncement", a.id, { reason });
  done(a.id);
  redirect(`/admin/announcements/${a.id}?done=withdrawn`);
}
