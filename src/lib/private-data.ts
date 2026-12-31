import "server-only";
import type { PrivateEnquiry, PrivateEnquiryMessage } from "@prisma/client";
import { db } from "./db";
import { audit } from "./audit";
import { notify } from "./notify";
import { emailLookupHashes, healthDataReady, openText } from "./secure-data";
import type { SessionPayload } from "./session";
import { getTFor } from "@/i18n/server";

/**
 * Server side of private health enquiries (Men's Health SRS §5–§8). Decryption happens only here, for a caller who
 * has already been allowed to see the enquiry; staff and practitioner views are written to the audit log.
 */

type Row = PrivateEnquiry & { messages: PrivateEnquiryMessage[] };

export type OpenedMessage = { id: string; author: string; kind: string; body: string; createdAt: Date; readByMember: boolean };
export type OpenedEnquiry = Omit<PrivateEnquiry, "concernEnc" | "detailsEnc" | "phoneEnc" | "emailEnc"> & {
  concern: string; details: string; phone: string; messages: OpenedMessage[]; unreadable: boolean;
};

/** Decrypts an enquiry. Values that cannot be opened (missing or wrong key) are marked, never shown as garbage. */
export function openEnquiry(r: Row): OpenedEnquiry {
  const concern = openText(r.concernEnc), details = openText(r.detailsEnc), phone = openText(r.phoneEnc);
  const messages = r.messages.map((m) => ({ id: m.id, author: m.author, kind: m.kind, body: openText(m.bodyEnc) ?? "", createdAt: m.createdAt, readByMember: m.readByMember }));
  const { concernEnc: _c, detailsEnc: _d, phoneEnc: _p, emailEnc: _e, messages: _m, ...rest } = r;
  return { ...rest, concern: concern ?? "", details: details ?? "", phone: phone ?? "", messages, unreadable: concern === null || details === null };
}

const withMessages = { messages: { orderBy: { createdAt: "asc" as const } } };

/** The member's own enquiry, by reference. */
export async function memberEnquiry(ref: string, userId: string) {
  const r = await db.privateEnquiry.findFirst({ where: { ref, userId }, include: withMessages });
  return r ? openEnquiry(r) : null;
}

/** Staff (private:manage) view. Every opening is audited. */
export async function staffEnquiry(ref: string, s: SessionPayload) {
  const r = await db.privateEnquiry.findUnique({ where: { ref }, include: withMessages });
  if (!r) return null;
  await audit(s, "PRIVATE_ENQUIRY_VIEW", "PrivateEnquiry", r.id, { ref });
  return openEnquiry(r);
}

/** Practitioner view: only an enquiry assigned to them that the person agreed to share. Audited. */
export async function practitionerEnquiry(ref: string, s: SessionPayload, doctorId: string) {
  const r = await db.privateEnquiry.findFirst({ where: { ref, assignedDoctorId: doctorId, shareConsent: true, erasedAt: null }, include: withMessages });
  if (!r) return null;
  await audit(s, "PRIVATE_ENQUIRY_VIEW", "PrivateEnquiry", r.id, { ref, as: "practitioner" });
  return openEnquiry(r);
}

/** Who sent it: only for private:identity, and every reveal is audited (SRS §7 "only where authorised and necessary"). */
export async function revealIdentity(ref: string, s: SessionPayload) {
  const r = await db.privateEnquiry.findUnique({ where: { ref } });
  if (!r) return null;
  await audit(s, "PRIVATE_ENQUIRY_IDENTITY", "PrivateEnquiry", r.id, { ref });
  if (r.userId) {
    const u = await db.user.findUnique({ where: { id: r.userId }, select: { name: true, email: true, mobile: true, patient: { select: { patientCode: true } } } });
    return { kind: "member" as const, name: u?.name ?? "", email: u?.email ?? "", phone: openText(r.phoneEnc) || u?.mobile || "", memberCode: u?.patient?.patientCode ?? "" };
  }
  return { kind: "guest" as const, name: r.displayName, email: openText(r.emailEnc) ?? "", phone: openText(r.phoneEnc) ?? "", memberCode: "" };
}

/**
 * Guest enquiries become the member's once they sign in with the same verified email address. Called when the
 * member opens their private enquiries; the link is audited.
 */
export async function claimGuestEnquiries(s: SessionPayload) {
  if (!healthDataReady()) return 0;
  const u = await db.user.findUnique({ where: { id: s.uid }, select: { email: true, emailVerifiedAt: true } });
  if (!u?.email || !u.emailVerifiedAt) return 0;
  const rows = await db.privateEnquiry.findMany({ where: { userId: null, emailHash: { in: emailLookupHashes(u.email) } }, select: { id: true, ref: true } });
  for (const r of rows) {
    await db.privateEnquiry.update({ where: { id: r.id }, data: { userId: s.uid, emailHash: "", emailEnc: "" } });
    await audit(s, "PRIVATE_ENQUIRY_CLAIMED", "PrivateEnquiry", r.id, { ref: r.ref });
  }
  return rows.length;
}

/**
 * Tell the person there is news. Never the concern or the message: only the reference and where to read it.
 * Members get an in-account notice and an email; guests get an email asking them to sign in or create an account
 * with the same address.
 */
export async function notifyPrivateUpdate(e: Pick<PrivateEnquiry, "ref" | "userId" | "emailEnc" | "language">) {
  const t = await getTFor(e.language);
  if (e.userId) {
    const u = await db.user.findUnique({ where: { id: e.userId }, select: { email: true, locale: true } });
    const tl = await getTFor(u?.locale ?? e.language);
    const subject = tl("mens.notify.subject", { ref: e.ref });
    await notify({ category: "HEALTH", channel: "IN_APP", userId: e.userId, subject, message: tl("mens.notify.member", { ref: e.ref }) });
    if (u?.email) await notify({ category: "HEALTH", channel: "EMAIL", email: u.email, subject, message: tl("mens.notify.member", { ref: e.ref }), locale: u.locale ?? e.language });
    return;
  }
  const email = openText(e.emailEnc);
  if (email) await notify({ channel: "EMAIL", email, subject: t("mens.notify.subject", { ref: e.ref }), message: t("mens.notify.guest", { ref: e.ref }), locale: e.language });
}

/** Condition choices for the form: every Sexual Health page title (titles are not sensitive), grouped by category. */
export async function concernChoices() {
  const rows = await db.knowledgeArticle.findMany({
    where: { system: "SEXUAL_HEALTH", status: { not: "ARCHIVED" }, category: { active: true } },
    orderBy: [{ category: { sort: "asc" } }, { sort: "asc" }],
    select: { slug: true, title: true, category: { select: { name: true } } },
  });
  return rows.map((r) => ({ slug: r.slug, title: r.title, group: r.category.name }));
}

export async function concernTitle(slug: string) {
  if (slug === "other") return null;
  return (await db.knowledgeArticle.findFirst({ where: { slug, system: { in: ["SEXUAL_HEALTH", "MENS_HEALTH"] } }, select: { title: true } }))?.title ?? slug;
}
