// Support conversations (Addendum AD phase 5, owner decision AD01, 23 Dec 2026). Pure: no database, no secrets.
// AD-M2 statuses and assignment; AD-M3 attachments (images and PDF only, size-capped, checked by content signature);
// AD-M8 retention: closed conversations are deleted after the retention period (default 90 days, owner-configurable)
// unless a legal hold is on; AD-M9 never sent to any AI provider (nothing in this module or lib/support calls one).
import { randomInt } from "node:crypto";

export const SUPPORT_STATUSES = ["OPEN", "PENDING", "IN_PROGRESS", "RESOLVED", "CLOSED"] as const;
export type SupportStatus = (typeof SUPPORT_STATUSES)[number];
export const isSupportStatus = (s: unknown): s is SupportStatus => typeof s === "string" && (SUPPORT_STATUSES as readonly string[]).includes(s);

/** Statuses that count as finished: the member may reopen a Resolved one by replying; Closed ones are read-only. */
export const FINISHED: readonly SupportStatus[] = ["RESOLVED", "CLOSED"];

/** Who may set a status: staff any of them; a member only closes their own (or reopens a Resolved one by replying). */
export function canSetStatus(by: "STAFF" | "MEMBER", from: string, to: string): boolean {
  if (!isSupportStatus(to) || !isSupportStatus(from) || from === to) return false;
  if (from === "CLOSED") return false; // closed stays closed: the member starts a new conversation instead
  if (by === "STAFF") return true;
  return to === "CLOSED";
}

/** After a reply: a member writing reopens a Resolved conversation; staff replying moves Open to Pending (waiting on the member). */
export function statusAfterReply(by: "STAFF" | "MEMBER", from: string, internal: boolean): string {
  if (internal) return from;
  if (by === "MEMBER") return from === "RESOLVED" || from === "PENDING" ? "OPEN" : from;
  return from === "OPEN" ? "PENDING" : from;
}

/** May a message be added? Never to a closed or deleted conversation; members never write internal notes. */
export function canReply(c: { status: string; deletedAt: Date | null }, by: "STAFF" | "MEMBER", internal: boolean): boolean {
  if (c.deletedAt || c.status === "CLOSED") return false;
  if (internal && by !== "STAFF") return false;
  return true;
}

const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const supportRef = () => `SUP-${Array.from({ length: 7 }, () => ALPHA[randomInt(ALPHA.length)]).join("")}`;
export const isSupportRef = (s: unknown): s is string => typeof s === "string" && /^SUP-[A-Z2-9]{7}$/.test(s);

export const SUBJECT_MAX = 120;
export const BODY_MAX = 4000;
/** Problems with a new message, as message keys. */
export function messageProblems(m: { subject?: string; body: string; files: number }): string[] {
  const out: string[] = [];
  if (m.subject !== undefined && m.subject.trim().length < 3) out.push("subject");
  if (m.subject && m.subject.length > SUBJECT_MAX) out.push("subjectLong");
  if (m.body.trim().length < 2 && m.files === 0) out.push("body");
  if (m.body.length > BODY_MAX) out.push("bodyLong");
  if (m.files > MAX_FILES) out.push("tooManyFiles");
  return out;
}

// AD-M3: images and PDF only, checked by content (lib/files sniff), at most 5 MB each, 3 per message, stored encrypted.
export const ATTACHMENT_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"] as const;
export const MAX_ATTACHMENT = 5 * 1024 * 1024;
export const MAX_FILES = 3;
export function attachmentProblem(size: number, sniffed: string | null): "tooLarge" | "badType" | "empty" | null {
  if (size === 0) return "empty";
  if (size > MAX_ATTACHMENT) return "tooLarge";
  if (!sniffed || !(ATTACHMENT_TYPES as readonly string[]).includes(sniffed)) return "badType";
  return null;
}

// AD-M8: retention in days after closing. Default 90 (owner default, 23 Dec 2026); the Super Admin may set 30–3650.
export const RETENTION_DEFAULT = 90;
export const RETENTION_MIN = 30;
export const RETENTION_MAX = 3650;
export function parseRetention(v: unknown): number {
  const n = Number(v);
  return Number.isInteger(n) && n >= RETENTION_MIN && n <= RETENTION_MAX ? n : RETENTION_DEFAULT;
}
export const validRetention = (v: unknown) => { const n = Number(v); return Number.isInteger(n) && n >= RETENTION_MIN && n <= RETENTION_MAX; };

/** Is this conversation due for deletion? Closed, past retention, not on legal hold, not already deleted. */
export function dueForDeletion(c: { status: string; closedAt: Date | null; legalHold: boolean; deletedAt: Date | null }, days: number, now = new Date()): boolean {
  if (c.status !== "CLOSED" || !c.closedAt || c.legalHold || c.deletedAt) return false;
  return c.closedAt.getTime() + days * 864e5 <= now.getTime();
}

/** The date a closed conversation will be deleted (null while open or on hold). */
export function deletionDate(c: { status: string; closedAt: Date | null; legalHold: boolean }, days: number): Date | null {
  if (c.status !== "CLOSED" || !c.closedAt || c.legalHold) return null;
  return new Date(c.closedAt.getTime() + days * 864e5);
}
