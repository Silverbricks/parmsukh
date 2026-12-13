import "server-only";
import { db } from "./db";
import { notify } from "./notify";
import { emailLang } from "./email";
import { ROLE_PERMISSIONS } from "./rbac";
import type { Role } from "./session";

/**
 * Clinical review notifications (release readiness 13 Dec 2026). When content is sent for review, every active
 * account allowed to review clinical content is told; when a reviewer approves it or asks for changes, the author is
 * told. In the app and by email, in each person's language. Only the title and who acted: never the reviewer's note
 * (read it in admin) and never anything about patients. The person acting is not notified about their own action.
 */
export type ReviewEvent = "SUBMIT" | "APPROVE" | "REJECT";

export async function notifyReview(event: string, item: { title: string; authorId?: string | null }, actor: { uid: string; name: string }) {
  if (event !== "SUBMIT" && event !== "APPROVE" && event !== "REJECT") return;
  const reviewerRoles = (Object.keys(ROLE_PERMISSIONS) as Role[]).filter((r) => ROLE_PERMISSIONS[r].includes("content:review"));
  const to = event === "SUBMIT"
    ? await db.user.findMany({ where: { role: { in: reviewerRoles }, active: true, id: { not: actor.uid } }, select: { id: true, email: true, locale: true } })
    : item.authorId && item.authorId !== actor.uid
      ? await db.user.findMany({ where: { id: item.authorId, active: true }, select: { id: true, email: true, locale: true } })
      : [];
  for (const u of to) {
    const l = await emailLang(u.locale);
    const vars = { title: item.title.slice(0, 120), name: actor.name };
    const subject = l.t(event === "SUBMIT" ? "notifications.review.submittedSubject" : "notifications.review.decidedSubject");
    const message = `PARMSUKH: ${l.t(event === "SUBMIT" ? "notifications.review.submittedMessage" : event === "APPROVE" ? "notifications.review.approvedMessage" : "notifications.review.changesMessage", vars)}`;
    await notify({ userId: u.id, channel: "IN_APP", subject, message, category: "GENERAL" });
    if (u.email) await notify({ userId: u.id, email: u.email, channel: "EMAIL", subject, message, locale: l.lang, category: "GENERAL" });
  }
}
