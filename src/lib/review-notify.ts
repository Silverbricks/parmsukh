import "server-only";
import { db } from "./db";
import { notify } from "./notify";
import { emailLang } from "./email";
import { roleState } from "./rbac";

/**
 * Clinical review notifications (release readiness 13 Dec 2026). When content is sent for review, every active
 * account allowed to review clinical content is told; when a reviewer approves it or asks for changes, the author is
 * told. In the app and by email, in each person's language. Only the title and who acted: never the reviewer's note
 * (read it in admin) and never anything about patients. The person acting is not notified about their own action.
 */
export type ReviewEvent = "SUBMIT" | "APPROVE" | "REJECT";

export async function notifyReview(event: string, item: { title: string; authorId?: string | null }, actor: { uid: string; name: string }, opts: { editorial?: boolean } = {}) {
  // Blog posts (P5): a submitted post goes to the editorial reviewers first; once it passes the editorial review
  // (EDITORIAL) the clinical reviewers are told, exactly as for a submission elsewhere.
  if (event === "EDITORIAL") event = "SUBMIT";
  else if (event === "SUBMIT" && opts.editorial) return notifyHolders("content:editorial", item, actor);
  if (event !== "SUBMIT" && event !== "APPROVE" && event !== "REJECT") return;
  if (event === "SUBMIT") return notifyHolders("content:review", item, actor);
  const to = item.authorId && item.authorId !== actor.uid
    ? await db.user.findMany({ where: { id: item.authorId, active: true }, select: { id: true, email: true, locale: true } })
    : [];
  await send(to, event, item, actor);
}

async function notifyHolders(perm: "content:review" | "content:editorial", item: { title: string }, actor: { uid: string; name: string }) {
  const roles = [...roleState().perms].filter(([, p]) => p.includes(perm)).map(([r]) => r);
  const to = await db.user.findMany({ where: { role: { in: roles }, active: true, id: { not: actor.uid } }, select: { id: true, email: true, locale: true } });
  await send(to, "SUBMIT", item, actor);
}

async function send(to: { id: string; email: string | null; locale: string | null }[], event: string, item: { title: string }, actor: { name: string }) {
  for (const u of to) {
    const l = await emailLang(u.locale);
    const vars = { title: item.title.slice(0, 120), name: actor.name };
    const subject = l.t(event === "SUBMIT" ? "notifications.review.submittedSubject" : "notifications.review.decidedSubject");
    const message = `PARMSUKH: ${l.t(event === "SUBMIT" ? "notifications.review.submittedMessage" : event === "APPROVE" ? "notifications.review.approvedMessage" : "notifications.review.changesMessage", vars)}`;
    await notify({ userId: u.id, channel: "IN_APP", subject, message, category: "GENERAL" });
    if (u.email) await notify({ userId: u.id, email: u.email, channel: "EMAIL", subject, message, locale: l.lang, category: "GENERAL" });
  }
}
