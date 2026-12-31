"use server";
import { limited } from "@/lib/rate-limit";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getSession, requirePermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { audit } from "@/lib/audit";
import { notify } from "@/lib/notify";
import { normaliseEmail } from "@/lib/otp";
import { str } from "@/lib/format";
import { COUNTRY_PACKS } from "@/lib/country-packs";
import { emailLookupHash, emailLookupHashes, healthDataReady, sealText } from "@/lib/secure-data";
import {
  CONTACT_PREFS, DETAILS_MAX, MESSAGE_KINDS, PRACTITIONER_STATUSES, PRIVATE_LIMIT_PER_HOUR, PRIVATE_STATUSES,
  displayNameFor, isPrivateRef, isPrivateStatus, memberMayErase, privateEnquiryProblem, privateRef, triagePrivate,
  type MessageKind, type PrivateStatus,
} from "@/lib/private-enquiries";
import { notifyPrivateUpdate, revealIdentity } from "@/lib/private-data";
import { getLocale, getT, getTFor } from "@/i18n/server";
import { LOCALE_CODES } from "@/i18n/config";

type State = { error?: string; message?: string } | null;
export type PrivateSubmitState = null | { error: string } | { emergency: true; rules: { id: string; title: string; urgency: string }[] } | { ok: true; ref: string; priority: string; guest: boolean };

const on = (fd: FormData, k: string) => fd.get(k) === "on";

/**
 * Men's Health private enquiry (SRS §5). Members and guests. Emergencies (ticked red flags or emergency wording) are
 * answered on screen and NOT stored. Health details are encrypted; nothing about the concern goes into any email.
 */
export async function submitPrivateEnquiry(_: PrivateSubmitState, fd: FormData): Promise<PrivateSubmitState> {
  const t = await getT();
  if (str(fd, "website")) return { ok: true, ref: "MH-0000000", priority: "ROUTINE", guest: true }; // honeypot
  if (!healthDataReady()) return { error: t("mens.err.unavailable") };
  const wait = await limited("privateEnquiry");
  if (wait) return { error: t("messages.slowDown", { minutes: Math.ceil(wait / 60) }) };
  const s = await getSession();
  if (s && s.role !== "PATIENT") return { error: t("mens.err.staff") };
  const guest = !s;
  const details = str(fd, "details").slice(0, DETAILS_MAX + 1);
  const triage = triagePrivate(details, fd.getAll("redFlag").map(String));
  if (triage.block) return { emergency: true, rules: triage.rules.filter((r) => r.urgency !== "PROMPT").map((r) => ({ id: r.id, title: r.title, urgency: r.urgency })) };

  const e = {
    concern: str(fd, "concern"), details, contactPref: str(fd, "contactPref") || (guest ? "EMAIL" : "ACCOUNT"), phone: str(fd, "phone"),
    email: guest ? normaliseEmail(str(fd, "email")) ?? "" : "", guest, consent: on(fd, "consent"),
  };
  const problem = privateEnquiryProblem(e);
  if (problem) return { error: problem === "long" ? t("mens.err.long", { max: DETAILS_MAX }) : t(`mens.err.${problem}`) };

  const since = new Date(Date.now() - 3_600_000);
  const emailHash = guest ? emailLookupHash(e.email) : "";
  const recent = await db.privateEnquiry.count({ where: { createdAt: { gte: since }, ...(guest ? { emailHash: { in: emailLookupHashes(e.email) } } : { userId: s!.uid }) } });
  if (recent >= PRIVATE_LIMIT_PER_HOUR) return { error: t("mens.err.limit") };

  const realName = s ? s.name : "";
  const hideName = guest ? true : on(fd, "hideName");
  const countryRaw = str(fd, "country");
  const country = COUNTRY_PACKS.some((c) => c.code === countryRaw) ? countryRaw : "IN";
  const langRaw = str(fd, "language");
  const language = (LOCALE_CODES as readonly string[]).includes(langRaw) ? langRaw : await getLocale();
  const ref = privateRef();
  const row = await db.privateEnquiry.create({
    data: {
      ref, userId: s?.uid ?? null, emailHash, emailEnc: guest ? sealText(e.email) : "",
      displayName: displayNameFor({ hideName, nickname: str(fd, "nickname"), realName }),
      hideName, hideMemberId: guest ? true : on(fd, "hideMemberId"),
      concernEnc: sealText(e.concern), detailsEnc: sealText(e.details), phoneEnc: e.contactPref === "PHONE" ? sealText(e.phone.trim()) : "",
      contactPref: e.contactPref, country, language, priority: triage.priority, shareConsent: on(fd, "shareConsent"), consentAt: new Date(),
    },
  });
  await audit(s, "PRIVATE_ENQUIRY_SUBMITTED", "PrivateEnquiry", row.id, { ref, guest, priority: triage.priority });
  // Acknowledgement: the reference only. Guests are told how to read replies (an account with the same email).
  const tl = await getTFor(language);
  if (s) {
    await notify({ category: "HEALTH", channel: "IN_APP", userId: s.uid, subject: tl("mens.notify.receivedSubject", { ref }), message: tl("mens.notify.receivedMember", { ref }) });
    const u = await db.user.findUnique({ where: { id: s.uid }, select: { email: true } });
    if (u?.email) await notify({ category: "HEALTH", channel: "EMAIL", email: u.email, subject: tl("mens.notify.receivedSubject", { ref }), message: tl("mens.notify.receivedMember", { ref }), locale: language });
  } else {
    await notify({ channel: "EMAIL", email: e.email, subject: tl("mens.notify.receivedSubject", { ref }), message: tl("mens.notify.receivedGuest", { ref }), locale: language });
  }
  await notify({ channel: "IN_APP", subject: `New private enquiry ${ref}`, message: triage.priority === "PROMPT" ? "Priority: see a doctor soon" : "Private enquiry received" });
  return { ok: true, ref, priority: triage.priority, guest };
}

/** Removes the content of an enquiry; the reference, status, dates and audit trail stay (SRS §6 item 8, §11). */
async function eraseContent(id: string) {
  await db.$transaction([
    db.privateEnquiryMessage.deleteMany({ where: { enquiryId: id } }),
    db.privateEnquiry.update({
      where: { id },
      data: { concernEnc: "", detailsEnc: "", phoneEnc: "", emailEnc: "", emailHash: "", displayName: "Erased", status: "CLOSED", erasedAt: new Date(), assignedDoctorId: null, shareConsent: false },
    }),
  ]);
}

async function addMessage(enquiryId: string, author: string, authorUserId: string | null, kind: MessageKind, body: string) {
  await db.privateEnquiryMessage.create({ data: { enquiryId, author, authorUserId, kind, bodyEnc: sealText(body) } });
}

// ── Member (their own enquiries, by reference) ──────────────────────────────────────────────────────────

export async function memberPrivateAction(_: State, fd: FormData): Promise<State> {
  const t = await getT();
  const s = await getSession();
  if (!s || s.role !== "PATIENT") return { error: t("mens.err.signIn") };
  if (!healthDataReady()) return { error: t("mens.err.unavailable") };
  const ref = str(fd, "ref");
  const e = isPrivateRef(ref) ? await db.privateEnquiry.findFirst({ where: { ref, userId: s.uid } }) : null;
  if (!e) return { error: t("mens.err.notFound") };
  const op = str(fd, "op");
  const done = (key: string) => { revalidatePath(`/account/private-enquiries/${ref}`); revalidatePath("/account/private-enquiries"); return { message: t(key) }; };

  if (e.erasedAt) return { error: t("mens.err.erased") };
  if (op === "reply") {
    const body = str(fd, "body").trim().slice(0, DETAILS_MAX);
    if (body.length < 2) return { error: t("mens.err.empty") };
    if (e.status === "CLOSED") return { error: t("mens.err.closed") };
    const triage = triagePrivate(body, []);
    if (triage.block) return { error: t("mens.err.emergencyReply") };
    await addMessage(e.id, "MEMBER", s.uid, "MESSAGE", body);
    await db.privateEnquiry.update({ where: { id: e.id }, data: { lastActivityAt: new Date(), ...(e.status === "AWAITING_INFO" ? { status: e.assignedDoctorId ? "REFERRED" : "UNDER_REVIEW" } : {}) } });
    await audit(s, "PRIVATE_ENQUIRY_MEMBER_REPLY", "PrivateEnquiry", e.id, { ref });
    if (e.assignedDoctorId) {
      const d = await db.doctor.findUnique({ where: { id: e.assignedDoctorId }, select: { userId: true } });
      if (d) await notify({ channel: "IN_APP", userId: d.userId, subject: `Private enquiry ${ref}`, message: "The person has replied." });
    }
    await notify({ channel: "IN_APP", subject: `Private enquiry ${ref}`, message: "The person has replied." });
    return done("mens.ok.replied");
  }
  if (op === "privacy") {
    const hideName = on(fd, "hideName"), shareConsent = on(fd, "shareConsent");
    const contactPref = str(fd, "contactPref");
    if (!(contactPref in CONTACT_PREFS)) return { error: t("mens.err.contact") };
    if (contactPref === "PHONE" && !/^\+?[0-9 ()-]{7,20}$/.test(str(fd, "phone"))) return { error: t("mens.err.phone") };
    await db.privateEnquiry.update({
      where: { id: e.id },
      data: {
        hideName, hideMemberId: on(fd, "hideMemberId"), shareConsent, contactPref,
        phoneEnc: contactPref === "PHONE" ? sealText(str(fd, "phone")) : "",
        displayName: displayNameFor({ hideName, nickname: str(fd, "nickname"), realName: s.name }),
        // Taking back consent removes the practitioner's access at once.
        ...(!shareConsent && e.assignedDoctorId ? { assignedDoctorId: null, status: "UNDER_REVIEW" } : {}),
      },
    });
    await audit(s, "PRIVATE_ENQUIRY_PRIVACY", "PrivateEnquiry", e.id, { ref, hideName, shareConsent });
    return done("mens.ok.privacy");
  }
  if (op === "close") {
    await db.privateEnquiry.update({ where: { id: e.id }, data: { status: "CLOSED", lastActivityAt: new Date() } });
    await audit(s, "PRIVATE_ENQUIRY_CLOSED", "PrivateEnquiry", e.id, { ref, by: "member" });
    return done("mens.ok.closed");
  }
  if (op === "erase") {
    if (!memberMayErase(e)) return { error: t("mens.err.closeFirst") };
    await eraseContent(e.id);
    await audit(s, "PRIVATE_ENQUIRY_ERASED", "PrivateEnquiry", e.id, { ref, by: "member" });
    return done("mens.ok.erased");
  }
  if (op === "requestDeletion") {
    await db.privateEnquiry.update({ where: { id: e.id }, data: { deletionRequestedAt: new Date() } });
    await audit(s, "PRIVATE_ENQUIRY_DELETION_REQUESTED", "PrivateEnquiry", e.id, { ref });
    await notify({ channel: "IN_APP", subject: `Private enquiry ${ref}`, message: "Deletion requested by the person." });
    return done("mens.ok.deletionRequested");
  }
  return { error: t("mens.err.notFound") };
}

// ── Coordinator (private:manage) ────────────────────────────────────────────────────────────────────────

export async function staffPrivateAction(_: State, fd: FormData): Promise<State> {
  const s = await requirePermission("private:manage");
  const t = await getT();
  if (!healthDataReady()) return { error: t("mens.err.unavailable") };
  const ref = str(fd, "ref");
  const e = isPrivateRef(ref) ? await db.privateEnquiry.findUnique({ where: { ref } }) : null;
  if (!e) return { error: t("mens.err.notFound") };
  const op = str(fd, "op");
  const done = (key: string) => { revalidatePath(`/admin/private-enquiries/${ref}`); revalidatePath("/admin/private-enquiries"); return { message: t(key) }; };

  if (op === "identity") {
    if (!can(s.role, "private:identity")) return { error: t("mens.err.forbidden") };
    const who = await revealIdentity(ref, s);
    if (!who) return { error: t("mens.err.notFound") };
    return { message: t(who.kind === "member" ? "mens.admin.identityMember" : "mens.admin.identityGuest", { name: who.name || "—", email: who.email || "—", phone: who.phone || "—", code: who.memberCode || "—" }) };
  }
  if (op === "erase") {
    if (!e.deletionRequestedAt && e.status !== "CLOSED") return { error: t("mens.err.closeFirst") };
    await eraseContent(e.id);
    await audit(s, "PRIVATE_ENQUIRY_ERASED", "PrivateEnquiry", e.id, { ref, by: "staff" });
    return done("mens.ok.erased");
  }
  if (e.erasedAt) return { error: t("mens.err.erased") };
  if (op === "assign") {
    const doctorId = str(fd, "doctorId");
    if (!doctorId) {
      await db.privateEnquiry.update({ where: { id: e.id }, data: { assignedDoctorId: null, status: "UNDER_REVIEW" } });
      await audit(s, "PRIVATE_ENQUIRY_UNASSIGNED", "PrivateEnquiry", e.id, { ref });
      return done("mens.ok.unassigned");
    }
    if (!e.shareConsent) return { error: t("mens.err.noShareConsent") };
    const d = await db.doctor.findFirst({ where: { id: doctorId, active: true, verified: true, status: "APPROVED" }, select: { id: true, userId: true } });
    if (!d) return { error: t("mens.err.practitioner") };
    await db.privateEnquiry.update({ where: { id: e.id }, data: { assignedDoctorId: d.id, status: "REFERRED", lastActivityAt: new Date() } });
    await audit(s, "PRIVATE_ENQUIRY_ASSIGNED", "PrivateEnquiry", e.id, { ref, doctorId: d.id });
    await notify({ channel: "IN_APP", userId: d.userId, subject: `Private enquiry ${ref}`, message: "A private enquiry has been assigned to you." });
    await notifyPrivateUpdate(e);
    return done("mens.ok.assigned");
  }
  if (op === "status") {
    const status = str(fd, "status");
    if (!isPrivateStatus(status)) return { error: t("mens.err.status") };
    await db.privateEnquiry.update({ where: { id: e.id }, data: { status, lastActivityAt: new Date() } });
    await audit(s, "PRIVATE_ENQUIRY_STATUS", "PrivateEnquiry", e.id, { ref, from: e.status, to: status });
    if (status !== e.status) await notifyPrivateUpdate(e);
    return done("mens.ok.status");
  }
  if (op === "message") {
    const body = str(fd, "body").trim().slice(0, DETAILS_MAX);
    const kind = str(fd, "kind") as MessageKind;
    if (body.length < 2) return { error: t("mens.err.empty") };
    if (!(["MESSAGE", "INFO_REQUEST", "GUIDANCE"] as string[]).includes(kind)) return { error: t("mens.err.status") };
    await addMessage(e.id, "COORDINATOR", s.uid, kind, body);
    const status: PrivateStatus = kind === "INFO_REQUEST" ? "AWAITING_INFO" : kind === "GUIDANCE" ? "RESPONDED" : e.status === "SUBMITTED" ? "UNDER_REVIEW" : (e.status as PrivateStatus);
    await db.privateEnquiry.update({ where: { id: e.id }, data: { status, lastActivityAt: new Date() } });
    await audit(s, "PRIVATE_ENQUIRY_MESSAGE", "PrivateEnquiry", e.id, { ref, kind });
    await notifyPrivateUpdate(e);
    return done("mens.ok.sent");
  }
  return { error: t("mens.err.notFound") };
}

// ── Practitioner (assigned enquiries only) ──────────────────────────────────────────────────────────────

export async function practitionerPrivateAction(_: State, fd: FormData): Promise<State> {
  const t = await getT();
  const s = await getSession();
  if (!s || s.role !== "DOCTOR") return { error: t("mens.err.forbidden") };
  // Only verified, approved practitioners may answer (SRS §8).
  const d = await db.doctor.findFirst({ where: { userId: s.uid, active: true, verified: true, status: "APPROVED" }, select: { id: true, code: true } });
  if (!d) return { error: t("mens.err.practitioner") };
  if (!healthDataReady()) return { error: t("mens.err.unavailable") };
  const ref = str(fd, "ref");
  const e = isPrivateRef(ref) ? await db.privateEnquiry.findFirst({ where: { ref, assignedDoctorId: d.id, shareConsent: true, erasedAt: null } }) : null;
  if (!e) return { error: t("mens.err.notFound") };
  const kind = str(fd, "kind") as MessageKind;
  if (!(kind in MESSAGE_KINDS) || kind === "STATUS") return { error: t("mens.err.status") };
  let body = str(fd, "body").trim().slice(0, DETAILS_MAX);
  if (kind === "APPOINTMENT_OFFER") body = `${body}\n\n${t("mens.practitioner.bookLink")}: /appointments/book?doctor=${d.code}`.trim();
  if (body.length < 2) return { error: t("mens.err.empty") };
  const status: PrivateStatus = kind === "INFO_REQUEST" ? "AWAITING_INFO" : kind === "APPOINTMENT_OFFER" ? "APPOINTMENT_OFFERED" : kind === "GUIDANCE" ? "RESPONDED" : (e.status as PrivateStatus);
  const close = on(fd, "close");
  const finalStatus: PrivateStatus = close ? "CLOSED" : status;
  if (!PRACTITIONER_STATUSES.includes(finalStatus) && finalStatus !== e.status) return { error: t("mens.err.status") };
  await addMessage(e.id, "PRACTITIONER", s.uid, kind, body);
  await db.privateEnquiry.update({ where: { id: e.id }, data: { status: finalStatus, lastActivityAt: new Date() } });
  await audit(s, "PRIVATE_ENQUIRY_PRACTITIONER_REPLY", "PrivateEnquiry", e.id, { ref, kind, status: finalStatus });
  await notifyPrivateUpdate(e);
  revalidatePath(`/practitioner/private-enquiries/${ref}`);
  return { message: t("mens.ok.sent") };
}

/** Number of statuses, exported for reports. */
export async function privateStatusList() {
  return Object.keys(PRIVATE_STATUSES);
}
