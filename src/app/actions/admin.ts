"use server";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { nextPatientCode, bookingRef } from "@/lib/ids";
import { normaliseMobile } from "@/lib/otp";
import { availableSlots, slotKey } from "@/lib/slots";
import { allowedNextStatuses } from "@/lib/order-flow";
import { cancelOrderAndRestock } from "@/lib/orders";
import { notify } from "@/lib/notify";
import { APPT_INCLUDE, bookingLive, sendAppointmentEmail } from "@/lib/appointments";
import { isBookable } from "@/lib/practitioners";
import { feeFor } from "@/lib/practitioner-rules";
import { ORDER_STATUSES, SERVICES, SYSTEMS, MODES, MIN_PASSWORD } from "@/lib/constants";
import { AGE_SUITABILITY, HANDLE_TYPES, PRODUCT_ACTIONS, REVIEWED_FIELDS, SUPPORT_LEVELS, checkProductAction, productProblems, type ProductAction } from "@/lib/catalog";
import { can, canManageRole, isAssignableRole } from "@/lib/rbac";
import { INVITED_PASSWORD } from "@/lib/comm-rules";
import { num, optStr, str } from "@/lib/format";
import type { Role } from "@/lib/session";
import type { FormState } from "./auth";
import { getT, getTFor } from "@/i18n/server";
import { translateMessage } from "@/lib/messages-i18n";
import { stepUpRefusal } from "@/lib/step-up";

/** Messages to staff, in the language they chose (admin.msg.*). */
const msg = async (key: string, vars?: Record<string, string | number>) => (await getT())(`admin.msg.${key}`, vars);

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const isUnique = (e: unknown) => e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";

// Practitioner management lives in ./admin-practitioners.ts (SRS v1.3).

// ───────────── Staff ─────────────

// Staff roles come from the roles editor (built-in roles not retired, plus custom roles): see assignableRoles in rbac.

export async function createStaff(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("staff:manage");
  const role = str(fd, "role") as Role;
  if (!isAssignableRole(role)) return { error: await msg("chooseRole") };
  if (!canManageRole(s.role, role)) return { error: await msg(role === "SUPER_ADMIN" ? "superOnly" : "notAllowed") };
  // Creating a Super Admin needs a fresh email code (email sign-in mode).
  if (role === "SUPER_ADMIN") { const r = await stepUpRefusal(s); if (r) return r; }
  const password = String(fd.get("password") ?? "");
  if (password.length < MIN_PASSWORD) return { error: await msg("initialPasswordMin", { min: MIN_PASSWORD }) };
  try {
    const u = await db.user.create({ data: { role, name: str(fd, "name"), email: str(fd, "email").toLowerCase(), passwordHash: await bcrypt.hash(password, 12) } });
    await audit(s, "STAFF_CREATED", "User", u.id, { role });
    await (await import("@/lib/security-alerts")).securityAlert("staff account created", `${s.name} created the staff account ${u.name} with the role ${role}.`);
  } catch (e) {
    if (isUnique(e)) return { error: await msg("emailInUse") };
    throw e;
  }
  revalidatePath("/admin/staff");
  return { message: await msg("staffCreated") };
}

export async function toggleUser(fd: FormData) {
  const s = await requirePermission("staff:manage");
  const u = await db.user.findUnique({ where: { id: str(fd, "id") } });
  // Switching an account off or on reveals no password, so any staff manager may do it (except to a Super Admin).
  if (!u || u.id === s.uid || u.role === "PATIENT") return;
  if (u.role === "SUPER_ADMIN" && s.role !== "SUPER_ADMIN") return;
  // P2: an invited account is switched on only by its owner accepting the invitation (never by staff).
  if (u.passwordHash === INVITED_PASSWORD) return;
  await db.user.update({ where: { id: u.id }, data: { active: !u.active, sessionVersion: { increment: 1 } } });
  if (u.role === "DOCTOR") await db.doctor.updateMany({ where: { userId: u.id }, data: { active: !u.active } });
  await audit(s, u.active ? "USER_DEACTIVATED" : "USER_ACTIVATED", "User", u.id);
  if (!u.active) await (await import("@/lib/security-alerts")).securityAlert("staff account re-activated", `${s.name} re-activated the staff account ${u.name} (${u.role}).`);
  revalidatePath("/admin/staff");
}

export async function resetStaffPassword(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("staff:manage");
  const password = String(fd.get("password") ?? "");
  if (password.length < MIN_PASSWORD) return { error: await msg("passwordMin", { min: MIN_PASSWORD }) };
  const u = await db.user.findUnique({ where: { id: str(fd, "id") } });
  if (!u || !canManageRole(s.role, u.role as Role) || u.passwordHash === INVITED_PASSWORD) return { error: await msg("notAllowed") };
  // Resetting a staff password needs a fresh email code (email sign-in mode).
  if (u.role !== "PATIENT") { const r = await stepUpRefusal(s); if (r) return r; }
  // A reset signs the account out everywhere, so a stolen session stops working at once.
  await db.user.update({ where: { id: u.id }, data: { passwordHash: await bcrypt.hash(password, 12), sessionVersion: { increment: 1 } } });
  await audit(s, "PASSWORD_RESET", "User", u.id);
  if (u.role !== "PATIENT") await (await import("@/lib/security-alerts")).securityAlert("staff password reset", `${s.name} reset the password of the staff account ${u.name} (${u.role}).`);
  return { message: await msg("passwordReset", { name: u.name }) };
}


/**
 * Account security for a staff member (release readiness 13 Dec 2026):
 * - "signout": signs the account out on every device (anyone who may manage that role; also for one's own account).
 * - "resetTotp": removes the authenticator app so it is set up again at the next sign-in. Super Admins only, never for
 *   their own account (a stolen session must not be able to replace the owner's authenticator), with a reason.
 * Both are audited and alerted.
 */
export async function staffSecurity(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("staff:manage");
  const op = str(fd, "op"), reason = str(fd, "reason").slice(0, 500);
  const u = await db.user.findUnique({ where: { id: str(fd, "id") } });
  if (!u || u.role === "PATIENT") return { error: await msg("notAllowed") };
  if (u.id !== s.uid && !canManageRole(s.role, u.role as Role)) return { error: await msg("notAllowed") };
  const { securityAlert } = await import("@/lib/security-alerts");
  if (op === "signout") {
    await db.user.update({ where: { id: u.id }, data: { sessionVersion: { increment: 1 } } });
    await audit(s, "USER_SIGNED_OUT_EVERYWHERE", "User", u.id, reason ? { reason } : undefined);
    if (u.id === s.uid) redirect("/staff-login");
    revalidatePath("/admin/staff");
    return { message: await msg("signedOutEverywhere", { name: u.name }) };
  }
  if (op === "resetTotp") {
    if (s.role !== "SUPER_ADMIN") return { error: await msg("superOnly") };
    if (u.id === s.uid) return { error: await msg("notOwnAuthenticator") };
    if (reason.length < 10) return { error: await msg("needReason") };
    { const r = await stepUpRefusal(s); if (r) return r; }
    await db.user.update({ where: { id: u.id }, data: { totpSecretEnc: null, totpPendingEnc: null, totpEnabledAt: null, totpLastStep: 0, totpRecovery: null, sessionVersion: { increment: 1 } } });
    await audit(s, "STAFF_TOTP_RESET", "User", u.id, { reason });
    await securityAlert("authenticator reset", `${s.name} reset the authenticator app of the staff account ${u.name} (${u.role}). It will be set up again at the next sign-in.`);
    revalidatePath("/admin/staff");
    return { message: await msg("totpReset", { name: u.name }) };
  }
  return { error: await msg("notAllowed") };
}

/** The dedicated security-alert address (Super Admin only). Both the old and new recipients are told about a change. */
export async function saveSecurityAlertEmail(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("clinic:manage");
  if (s.role !== "SUPER_ADMIN") return { error: await msg("superOnly") };
  const { EMAIL_SHAPE, SECURITY_ALERT_SETTING, securityAlert } = await import("@/lib/security-alerts");
  const value = str(fd, "security_alert_email").trim().toLowerCase();
  if (value && !EMAIL_SHAPE.test(value)) return { error: await msg("validEmail") };
  await securityAlert("alert address changed", `${s.name} changed where PARMSUKH security alerts are sent${value ? "" : " (back to every Super Admin)"}.`);
  await db.clinicSetting.upsert({ where: { key: SECURITY_ALERT_SETTING }, create: { key: SECURITY_ALERT_SETTING, value }, update: { value } });
  await audit(s, "SECURITY_ALERT_EMAIL_UPDATED", "ClinicSetting", SECURITY_ALERT_SETTING, { set: !!value });
  await securityAlert("alert address set", `${s.name} set this address to receive PARMSUKH security alerts.`);
  revalidatePath("/admin/settings");
  return { message: await msg("settingsSaved") };
}

// ───────────── Clinic settings & coupons ─────────────

export async function saveSettings(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("clinic:manage");
  for (const key of ["clinic_name", "clinic_address", "clinic_phone", "clinic_email", "opening_hours", "holidays", "invoice_prefix", "gstin"]) {
    await db.clinicSetting.upsert({ where: { key }, create: { key, value: str(fd, key) }, update: { value: str(fd, key) } });
  }
  await audit(s, "SETTINGS_UPDATED", "ClinicSetting");
  revalidatePath("/admin/settings");
  return { message: await msg("settingsSaved") };
}

export async function createCoupon(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("products:manage");
  const code = str(fd, "code").toUpperCase();
  const pct = num(fd, "percentOff") ?? 0;
  if (!/^[A-Z0-9]{3,20}$/.test(code) || pct < 1 || pct > 90) return { error: await msg("couponInvalid") };
  try {
    await db.coupon.create({ data: { code, percentOff: pct, maxOff: num(fd, "maxOff"), appliesTo: str(fd, "appliesTo") || "ALL", expiresAt: optStr(fd, "expiresAt") } });
  } catch (e) { if (isUnique(e)) return { error: await msg("couponExists") }; throw e; }
  await audit(s, "COUPON_CREATED", "Coupon", code);
  revalidatePath("/admin/coupons");
  return { message: await msg("couponCreated") };
}

export async function toggleCoupon(fd: FormData) {
  await requirePermission("products:manage");
  const c = await db.coupon.findUnique({ where: { id: str(fd, "id") } });
  if (c) await db.coupon.update({ where: { id: c.id }, data: { active: !c.active } });
  revalidatePath("/admin/coupons");
}

// ───────────── Products & inventory ─────────────

const intOrNull = (fd: FormData, k: string) => { const v = num(fd, k); return v === null || v <= 0 ? null : Math.round(v); };

function productData(fd: FormData) {
  const kind = str(fd, "kind") === "EQUIPMENT" ? "EQUIPMENT" : "NATURAL";
  const equipment = kind === "EQUIPMENT";
  return {
    kind,
    name: str(fd, "name"), brand: str(fd, "brand"), manufacturer: str(fd, "manufacturer"), categoryId: str(fd, "categoryId"),
    system: equipment ? "OTHER" : str(fd, "system"),
    description: str(fd, "description"), ingredients: str(fd, "ingredients"), packSize: str(fd, "packSize"),
    mrp: num(fd, "mrp") ?? 0, price: num(fd, "price") ?? 0, gstPercent: num(fd, "gstPercent") ?? 12,
    usage: str(fd, "usage"), warnings: str(fd, "warnings"), regulatoryInfo: str(fd, "regulatoryInfo"),
    permittedClaims: str(fd, "permittedClaims"), countryOfOrigin: str(fd, "countryOfOrigin"),
    ageSuitability: str(fd, "ageSuitability") in AGE_SUITABILITY ? str(fd, "ageSuitability") : "ALL",
    requiresPrescription: fd.get("requiresPrescription") === "on", restricted: fd.get("restricted") === "on",
    returnEligible: fd.get("returnEligible") === "on", active: fd.get("active") === "on", ownBrand: fd.get("ownBrand") === "on",
    heightMinCm: equipment ? intOrNull(fd, "heightMinCm") : null, heightMaxCm: equipment ? intOrNull(fd, "heightMaxCm") : null,
    weightCapacityKg: equipment ? intOrNull(fd, "weightCapacityKg") : null,
    productWeightKg: equipment ? (num(fd, "productWeightKg") || null) : null,
    dimensions: equipment ? str(fd, "dimensions") : "", material: equipment ? str(fd, "material") : "",
    foldable: equipment && fd.get("foldable") === "on",
    handleType: equipment && str(fd, "handleType") in HANDLE_TYPES ? str(fd, "handleType") : "",
    supportLevel: equipment && str(fd, "supportLevel") in SUPPORT_LEVELS ? str(fd, "supportLevel") : "",
    intendedUse: equipment ? str(fd, "intendedUse") : "", warranty: equipment ? str(fd, "warranty") : "", assembly: equipment ? str(fd, "assembly") : "",
  };
}

export async function saveProduct(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("products:manage");
  const id = optStr(fd, "id");
  const data = productData(fd);
  if (!data.name || !data.categoryId || !data.packSize || !data.mrp || !data.price) return { error: await msg("productRequired") };
  if (data.price > data.mrp) return { error: await msg("priceOverMrp") };
  if (data.heightMinCm && data.heightMaxCm && data.heightMinCm > data.heightMaxCm) return { error: await msg("heightRange") };
  const category = await db.category.findUnique({ where: { id: data.categoryId } });
  if (!category) return { error: await msg("chooseCategory") };
  if (category.kind !== data.kind) return { error: await msg(data.kind === "EQUIPMENT" ? "wrongStoreEquipment" : "wrongStoreNatural", { name: category.name }) };
  // SRS v1.3: prescription products are permanently blocked. They cannot be created, and once a product is marked
  // prescription-only the mark can never be removed through this form (old records keep their data but never sell).
  if (!id && data.requiresPrescription) return { error: await msg("noPrescription") };
  try {
    if (id) {
      const before = await db.product.findUnique({ where: { id } });
      if (!before) return { error: await msg("productNotFound") };
      data.requiresPrescription = before.requiresPrescription || data.requiresPrescription;
      if (data.requiresPrescription) { data.restricted = true; data.active = false; }
      // Changing anything that was reviewed sends the product back to the review queue and takes it off sale.
      const reviewed = ["SUBMITTED", "UNDER_REVIEW", "APPROVED", "PUBLISHED", "PAUSED"].includes(before.status);
      const changed = REVIEWED_FIELDS.filter((f) => String(before[f] ?? "") !== String(data[f] ?? ""));
      const resubmit = reviewed && changed.length > 0;
      await db.product.update({ where: { id }, data: { ...data, ...(resubmit ? { status: "SUBMITTED", submittedById: s.uid, submittedAt: new Date(), reviewedById: null, reviewedAt: null } : {}) } });
      await audit(s, "PRODUCT_UPDATED", "Product", id, resubmit ? { resubmitted: true, fields: changed } : undefined);
      revalidatePath(`/admin/products/${id}`);
      return { message: resubmit ? await msg("productResubmit") : await msg("productSaved") };
    }
    const p = await db.product.create({ data: { ...data, status: "DRAFT", sku: str(fd, "sku") || `PS-${Date.now().toString(36).toUpperCase()}`, slug: `${slugify(data.name)}-${Math.random().toString(36).slice(2, 6)}` } });
    await audit(s, "PRODUCT_CREATED", "Product", p.id);
    redirect(`/admin/products/${p.id}`);
  } catch (e) {
    if (isUnique(e)) return { error: await msg("skuExists") };
    throw e;
  }
}

/** Moves a product through the approval workflow (SRS v4.1 §8). Every step is audited. */
export async function productTransition(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("admin:access");
  const id = str(fd, "id"), action = str(fd, "action") as ProductAction, note = str(fd, "note").slice(0, 1000);
  if (!(action in PRODUCT_ACTIONS)) return { error: await msg("unknownAction") };
  const p = await db.product.findUnique({ where: { id }, include: { category: true } });
  if (!p) return { error: await msg("productNotFound") };
  if ((action === "REJECT" || action === "RECALL" || action === "PAUSE") && !note) return { error: await msg("giveReason") };
  if (action === "APPROVE" && fd.get("checked") !== "on") return { error: await msg("confirmChecked") };
  const problems = productProblems({ ...p, categorySlug: p.category.slug, categoryKind: p.category.kind });
  const err = checkProductAction(action, p, { id: s.uid, perms: (perm) => can(s.role, perm) }, problems);
  if (err) return { error: translateMessage(await getT(), err) };
  const t = PRODUCT_ACTIONS[action];
  // Guard against a concurrent change: only move the product if its status is still the one we checked.
  const res = await db.product.updateMany({
    where: { id, status: p.status },
    data: {
      status: t.to,
      ...(action === "SUBMIT" ? { submittedById: s.uid, submittedAt: new Date(), reviewNote: "" } : {}),
      ...(["APPROVE", "REJECT"].includes(action) ? { reviewedById: s.uid, reviewedAt: new Date(), reviewNote: note } : {}),
      ...(["PAUSE", "RECALL"].includes(action) ? { reviewNote: note } : {}),
    },
  });
  if (res.count === 0) return { error: await msg("changedByOther") };
  await audit(s, `PRODUCT_${action}`, "Product", id, { from: p.status, to: t.to });
  if (action === "RECALL") await notifyRecall(p.id, p.name);
  revalidatePath(`/admin/products/${id}`);
  revalidatePath("/admin/approvals");
  return { message: await msg("actionDone", { action: t.label, status: t.to.toLowerCase().replace("_", " ") }) };
}

/** Emails everyone who bought a recalled product. The message names the product only – no health details. */
async function notifyRecall(productId: string, name: string) {
  const orders = await db.order.findMany({
    where: { items: { some: { productId } }, status: { notIn: ["CANCELLED"] } },
    select: { userId: true, email: true, user: { select: { email: true, locale: true } } },
  });
  const seen = new Set<string>();
  for (const o of orders) {
    const email = o.user?.email ?? o.email;
    if (!email || seen.has(email)) continue;
    seen.add(email);
    // In the buyer's saved language (English for guests). Names the product only.
    const tr = await getTFor(o.user?.locale);
    await notify({
      userId: o.userId ?? undefined, email, channel: "EMAIL", subject: tr("messages.email.recallSubject"),
      message: tr("messages.email.recall", { product: name }), locale: o.user?.locale,
    });
  }
}

export async function addBatch(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("products:manage");
  const productId = str(fd, "productId"), batchNo = str(fd, "batchNo"), mfgDate = str(fd, "mfgDate"), expiryDate = str(fd, "expiryDate");
  const quantity = num(fd, "quantity") ?? 0;
  if (!batchNo || !mfgDate || !expiryDate || quantity <= 0) return { error: await msg("batchRequired") };
  if (expiryDate <= mfgDate) return { error: await msg("expiryAfterMfg") };
  try {
    const b = await db.productBatch.create({ data: { productId, batchNo, mfgDate, expiryDate, quantity } });
    await db.stockMovement.create({ data: { productId, batchId: b.id, change: quantity, reason: "PURCHASE", userId: s.uid } });
  } catch (e) { if (isUnique(e)) return { error: await msg("batchExists") }; throw e; }
  await audit(s, "BATCH_ADDED", "Product", productId, { batchNo, quantity });
  revalidatePath(`/admin/products/${productId}`);
  return { message: await msg("batchAdded") };
}

export async function adjustStock(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("products:manage");
  const batch = await db.productBatch.findUnique({ where: { id: str(fd, "batchId") } });
  const change = num(fd, "change") ?? 0;
  const reason = ["ADJUSTMENT", "EXPIRED", "RETURN"].includes(str(fd, "reason")) ? str(fd, "reason") : "ADJUSTMENT";
  if (!batch || !change) return { error: await msg("chooseBatch") };
  if (batch.quantity + change < 0) return { error: await msg("belowZero") };
  await db.productBatch.update({ where: { id: batch.id }, data: { quantity: { increment: change } } });
  await db.stockMovement.create({ data: { productId: batch.productId, batchId: batch.id, change, reason, userId: s.uid } });
  await audit(s, "STOCK_ADJUSTED", "ProductBatch", batch.id, { change, reason });
  revalidatePath(`/admin/products/${batch.productId}`);
  return { message: await msg("stockUpdated") };
}

export async function createCategory(fd: FormData) {
  await requirePermission("products:manage");
  const name = str(fd, "name");
  if (name) await db.category.create({ data: { name, slug: slugify(name) } }).catch(() => null);
  revalidatePath("/admin/products");
}

// ───────────── Orders ─────────────

export async function updateOrder(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("orders:manage");
  const o = await db.order.findUnique({ where: { id: str(fd, "id") }, include: { user: { select: { locale: true } } } });
  if (!o) return { error: await msg("orderNotFound") };
  const status = str(fd, "status");
  if (!(ORDER_STATUSES as readonly string[]).includes(status)) return { error: await msg("invalidStatus") };
  // Order workflow: only the next steps that make sense (src/lib/order-flow.ts); an online order moves on only once paid.
  if (status !== o.status && !allowedNextStatuses(o).includes(status)) return { error: await msg("statusNotAllowed") };
  if (status === "CANCELLED") {
    await cancelOrderAndRestock(o.id, s.uid, str(fd, "note") || "Cancelled by store");
    const tr = await getTFor(o.user?.locale);
    await notify({ category: "ORDERS", mobile: o.mobile, email: o.email ?? undefined, channel: "SMS", subject: tr("messages.email.orderCancelledSubject"), message: tr("messages.email.orderCancelled", { number: o.number }), template: "ORDER_STATUS", vars: { number: o.number, status: "cancelled" }, locale: o.user?.locale });
  } else {
    await db.order.update({
      where: { id: o.id },
      data: {
        status, courier: optStr(fd, "courier") ?? o.courier, trackingNo: optStr(fd, "trackingNo") ?? o.trackingNo,
        paymentStatus: status === "DELIVERED" && o.paymentMethod === "COD" ? "PAID" : o.paymentStatus,
        ...(status !== o.status ? { events: { create: { status, note: optStr(fd, "note"), userId: s.uid } } } : {}),
      },
    });
    if (status === "RETURNED") {
      // Returned goods are quarantined, not automatically restocked.
      await db.order.update({ where: { id: o.id }, data: { paymentStatus: o.paymentStatus === "PAID" ? "REFUND_REQUESTED" : o.paymentStatus } });
    }
    if (status !== o.status && ["DISPATCHED", "DELIVERED"].includes(status)) {
      // Email copy in the customer's saved language (English for guests); the SMS uses the registered template.
      const tr = await getTFor(o.user?.locale), kind = status === "DISPATCHED" ? "Dispatched" : "Delivered";
      await notify({ category: "ORDERS", mobile: o.mobile, email: o.email ?? undefined, channel: "SMS", subject: tr(`messages.email.order${kind}Subject`), message: tr(`messages.email.order${kind}`, { number: o.number }), template: "ORDER_STATUS", vars: { number: o.number, status: status.toLowerCase() }, locale: o.user?.locale });
    }
  }
  await audit(s, "ORDER_UPDATED", "Order", o.id, { status });
  revalidatePath(`/admin/orders/${o.id}`);
  return { message: await msg("orderUpdated") };
}

export async function markRefunded(fd: FormData) {
  const s = await requirePermission("orders:manage");
  const o = await db.order.findUnique({ where: { id: str(fd, "id") } });
  if (!o || o.paymentStatus !== "REFUND_REQUESTED") return;
  await db.order.update({ where: { id: o.id }, data: { paymentStatus: "REFUNDED", events: { create: { status: o.status, note: "Refund processed", userId: s.uid } } } });
  await db.payment.create({ data: { kind: "ORDER", refId: o.id, amount: -o.total, method: o.paymentMethod, status: "REFUNDED" } });
  await audit(s, "ORDER_REFUNDED", "Order", o.id);
  revalidatePath(`/admin/orders/${o.id}`);
}

// ───────────── Appointments & reception ─────────────

export async function adminAppointment(fd: FormData) {
  const s = await requirePermission("appointments:manage");
  const a = await db.appointment.findUnique({ where: { id: str(fd, "id") } });
  if (!a) return;
  const op = str(fd, "op");
  const reason = str(fd, "reason").slice(0, 200);
  if (op === "cancel") await db.appointment.update({ where: { id: a.id }, data: { status: "CANCELLED", slotKey: null, cancelReason: `Cancelled by PARMSUKH${reason ? `: ${reason}` : ""}`, paymentStatus: a.paymentStatus === "PAID" ? "REFUND_REQUESTED" : a.paymentStatus } });
  if (op === "paid") {
    await db.appointment.update({ where: { id: a.id }, data: { paymentStatus: "PAID" } });
    await db.payment.create({ data: { kind: "APPOINTMENT", refId: a.id, amount: a.fee - a.discount, method: "CLINIC_COUNTER", status: "PAID" } });
  }
  if (op === "refunded" && a.paymentStatus === "REFUND_REQUESTED") await db.appointment.update({ where: { id: a.id }, data: { paymentStatus: "REFUNDED" } });
  if (op === "confirm") await db.appointment.update({ where: { id: a.id }, data: { status: "CONFIRMED" } });
  if (op === "no_show") await db.appointment.update({ where: { id: a.id }, data: { status: "NO_SHOW" } });
  if (op === "cancel" || op === "confirm") {
    const full = await db.appointment.findUniqueOrThrow({ where: { id: a.id }, include: APPT_INCLUDE });
    if (op === "cancel") await sendAppointmentEmail(full, "cancelledByClinic", { reason });
    else await sendAppointmentEmail(full, "confirmed");
  }
  await audit(s, `APPOINTMENT_${op.toUpperCase()}`, "Appointment", a.id);
  revalidatePath("/admin/appointments");
}

export async function rescheduleAppointment(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("appointments:manage");
  const a = await db.appointment.findUnique({ where: { id: str(fd, "id") } });
  if (!a || !["CONFIRMED", "REQUESTED"].includes(a.status)) return { error: await msg("onlyActive") };
  const date = str(fd, "date"), time = str(fd, "time");
  if (!(await availableSlots(a.doctorId, date)).includes(time)) return { error: await msg("slotUnavailable") };
  try {
    await db.appointment.update({ where: { id: a.id }, data: { date, time, slotKey: slotKey(a.doctorId, date, time), reminderSentAt: null } });
  } catch (e) { if (isUnique(e)) return { error: await msg("slotTaken") }; throw e; }
  const full = await db.appointment.findUniqueOrThrow({ where: { id: a.id }, include: APPT_INCLUDE });
  await sendAppointmentEmail(full, "rescheduled");
  await audit(s, "APPOINTMENT_RESCHEDULED", "Appointment", a.id, { date, time });
  revalidatePath("/admin/appointments");
  return { message: await msg("rescheduled") };
}

export async function receptionBook(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("appointments:manage");
  const mobile = normaliseMobile(str(fd, "mobile"));
  const doctorId = str(fd, "doctorId"), date = str(fd, "date"), time = str(fd, "time");
  const system = str(fd, "system"), service = str(fd, "service"), mode = str(fd, "mode");
  if (!mobile || !str(fd, "firstName")) return { error: await msg("nameMobile") };
  if (!(system in SYSTEMS) || !(service in SERVICES) || !(mode in MODES)) return { error: await msg("chooseService") };
  const doctor = await db.doctor.findUnique({ where: { id: doctorId }, include: { locations: { where: { active: true }, orderBy: { createdAt: "asc" } } } });
  if (!doctor || !isBookable(doctor)) return { error: await msg("chooseVerified") };
  if (!doctor.systems.split(",").includes(system)) return { error: await msg("serviceNotOffered") };
  if (!(await bookingLive(doctor.countryCode, system))) return { error: await msg("bookingOff") };
  const locationId = mode === "IN_PERSON" ? doctor.locations[0]?.id : undefined;
  if (mode === "IN_PERSON" && !locationId) return { error: await msg("noLocation") };
  if (!(await availableSlots(doctorId, date)).includes(time)) return { error: await msg("slotUnavailable") };
  let patient = await db.patient.findUnique({ where: { mobile } });
  if (!patient) patient = await db.patient.create({ data: { patientCode: await nextPatientCode(), mobile, firstName: str(fd, "firstName"), lastName: str(fd, "lastName"), createdById: s.uid, registrationMethod: "ADMIN" } });
  try {
    const a = await db.appointment.create({
      data: {
        ref: bookingRef(), doctorId, patientId: patient.id, mobileVerified: true, system, service, mode, date, time, slotKey: slotKey(doctorId, date, time), locationId,
        status: "CONFIRMED", concern: optStr(fd, "concern"), fee: feeFor(doctor, mode, service),
      },
      include: APPT_INCLUDE,
    });
    await sendAppointmentEmail(a, "confirmed");
    await audit(s, "APPOINTMENT_BOOKED_RECEPTION", "Appointment", a.id);
    revalidatePath("/admin/appointments");
    return { message: await msg("booked", { ref: a.ref, name: patient.firstName, code: patient.patientCode }) };
  } catch (e) { if (isUnique(e)) return { error: await msg("slotTaken") }; throw e; }
}

export async function adminSlots(doctorId: string, date: string) {
  await requirePermission("appointments:manage");
  return availableSlots(doctorId, date);
}

/** Email setup check: validates configuration, checks the Resend API key and sends a test message to the signed-in admin. */
export async function sendTestEmail(_: FormState, __: FormData): Promise<FormState> {
  const s = await requirePermission("clinic:manage");
  const { checkEmailConfig, sendEmail } = await import("@/lib/email");
  const { notification } = await import("@/lib/email-templates");
  const problems = await checkEmailConfig({ connect: true });
  if (problems.length) return { error: await msg("emailNotReady", { problems: problems.join("; ") }) };
  const me = await db.user.findUnique({ where: { id: s.uid }, select: { email: true, locale: true } });
  if (!me?.email) return { error: await msg("noEmailForTest") };
  const r = await sendEmail(me.email, await (async () => { const tr = await getTFor(me.locale); const { emailLang } = await import("@/lib/email"); return notification(tr("messages.email.testSubject"), tr("messages.email.test"), await emailLang(me.locale)); })(), { tag: "test" });
  await audit(s, "EMAIL_TEST", "User", s.uid, { ok: r.ok });
  return r.ok ? { message: await msg("testSent", { email: me.email, id: r.id ?? "" }) } : { error: await msg("sendFailed", { error: String(r.error) }) };
}

/**
 * Account access for patients from before email verification (or registered at reception) who have no usable
 * email: after checking the patient's identity, staff set the email on the record. If the patient has a portal
 * account, a single-use 6-digit code to set a password is sent to that address (valid 5 minutes; after that the patient
 * asks for a new one under Forgot password) – using it proves the patient controls the email (and confirms it).
 * Staff never see or set the password, or the code.
 */
export async function sendPatientAccessLink(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("patients:create");
  const { normaliseEmail } = await import("@/lib/otp");
  const { issueCode, codeRateLimited, CODE_TTL_MIN } = await import("@/lib/tokens");
  const { emailConfigured, emailLang, maskEmail, sendCodeEmail, sendSecurityNotice } = await import("@/lib/email");
  const code = str(fd, "patientCode").toUpperCase();
  const email = normaliseEmail(str(fd, "email"));
  if (fd.get("identityChecked") !== "on") return { error: await msg("confirmIdentity") };
  if (!email) return { error: await msg("validEmail") };
  const p = await db.patient.findUnique({ where: { patientCode: code }, include: { user: true } });
  if (!p) return { error: await msg("noPatient") };
  const owner = await db.user.findUnique({ where: { email }, select: { id: true } });
  if (owner && owner.id !== p.userId) return { error: await msg("emailUsed") };
  if (!p.user) {
    await db.patient.update({ where: { id: p.id }, data: { email } });
    await audit(s, "PATIENT_EMAIL_SET_BY_STAFF", "Patient", p.id);
    return { message: await msg("emailSavedRegister", { email, code: p.patientCode }) };
  }
  if (p.user.role !== "PATIENT" || !p.user.active) return { error: await msg("portalInactive") };
  if (!emailConfigured()) return { error: await msg("emailNotConfigured") };
  // Security audit 2026-12-12: replacing a CONFIRMED login email hands the account to whoever owns the new address,
  // so only a Super Admin may do it, the old address is told, and every existing sign-in ends.
  const oldEmail = p.user.email, replacing = !!oldEmail && oldEmail !== email;
  if (replacing && p.user.emailVerifiedAt && s.role !== "SUPER_ADMIN") return { error: await msg("superOnlyEmailChange") };
  if (await codeRateLimited(p.user.id, "RESET_PASSWORD")) return { error: await msg("linkRecent") };
  await db.$transaction([
    // The address is unconfirmed until the patient uses the code.
    db.user.update({ where: { id: p.user.id }, data: { email, ...(replacing ? { emailVerifiedAt: null, sessionVersion: { increment: 1 } } : {}) } }),
    db.patient.update({ where: { id: p.id }, data: { email } }),
  ]);
  const { code: resetCode, id } = await issueCode(p.user.id, "RESET_PASSWORD", email);
  const r = await sendCodeEmail(email, "RESET_PASSWORD", resetCode, CODE_TTL_MIN, { idempotencyKey: `code-${id}`, locale: p.user.locale });
  if (!r.ok) {
    await db.authToken.update({ where: { id }, data: { usedAt: new Date() } });
    return { error: await msg("couldNotSend", { error: String(r.error) }) };
  }
  await db.notification.create({ data: { userId: p.user.id, email, channel: "EMAIL", subject: "RESET_PASSWORD", message: "Account access code sent by staff (code not stored).", status: "SENT", providerMessageId: r.id } });
  if (replacing && oldEmail) {
    const { t } = await emailLang(p.user.locale);
    await sendSecurityNotice(oldEmail, t("emails.security.emailChangedTitle"), t("emails.security.emailChangedBody", { email: maskEmail(email) }), p.user.locale);
  }
  await audit(s, "PATIENT_ACCESS_LINK_SENT", "Patient", p.id, { emailReplaced: replacing });
  return { message: await msg("linkSent", { email, minutes: CODE_TTL_MIN }) };
}
