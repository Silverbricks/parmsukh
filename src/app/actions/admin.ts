"use server";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { nextDoctorCode, nextPatientCode, bookingRef } from "@/lib/ids";
import { normaliseMobile } from "@/lib/otp";
import { availableSlots, slotKey } from "@/lib/slots";
import { cancelOrderAndRestock } from "@/lib/orders";
import { notify } from "@/lib/notify";
import { ORDER_STATUSES, SERVICES, SYSTEMS, MODES } from "@/lib/constants";
import { AGE_SUITABILITY, HANDLE_TYPES, PRODUCT_ACTIONS, REVIEWED_FIELDS, SUPPORT_LEVELS, checkProductAction, productProblems, type ProductAction } from "@/lib/catalog";
import { can } from "@/lib/rbac";
import { fmtDate, num, optStr, str } from "@/lib/format";
import type { Role } from "@/lib/session";
import type { FormState } from "./auth";

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const isUnique = (e: unknown) => e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";

// ───────────── Doctors ─────────────

export async function createDoctor(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("doctors:manage");
  const name = str(fd, "name"), email = str(fd, "email").toLowerCase(), password = str(fd, "password");
  if (!name || !email) return { error: "Name and email are required." };
  if (password.length < 10) return { error: "Initial password must be at least 10 characters." };
  const mobile = optStr(fd, "mobile") ? normaliseMobile(str(fd, "mobile")) : null;
  let doctorId: string;
  try {
    const user = await db.user.create({ data: { role: "DOCTOR", name, email, mobile, passwordHash: await bcrypt.hash(password, 10) } });
    const d = await db.doctor.create({
      data: {
        userId: user.id, code: await nextDoctorCode(), slug: `${slugify(name)}-${Math.random().toString(36).slice(2, 6)}`,
        qualifications: str(fd, "qualifications") || "To be verified", specialisations: str(fd, "specialisations"),
        systems: fd.getAll("systems").map(String).filter((x) => x in SYSTEMS).join(",") || "GENERAL",
        fee: num(fd, "fee") ?? 500, followUpFee: num(fd, "followUpFee") ?? 0, slotMinutes: num(fd, "slotMinutes") ?? 20,
        experienceYears: num(fd, "experienceYears") ?? 0, languages: str(fd, "languages") || "English, Hindi, Punjabi", bio: str(fd, "bio"),
        availability: { create: [1, 2, 3, 4, 5, 6].map((weekday) => ({ weekday, startTime: "10:00", endTime: "13:00" })) },
      },
    });
    doctorId = d.id;
  } catch (e) {
    if (isUnique(e)) return { error: "Email or mobile already in use." };
    throw e;
  }
  await audit(s, "DOCTOR_CREATED", "Doctor", doctorId);
  redirect(`/admin/doctors/${doctorId}`);
}

export async function updateDoctor(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("doctors:manage");
  const id = str(fd, "id");
  const d = await db.doctor.findUnique({ where: { id } });
  if (!d) return { error: "Doctor not found." };
  await db.doctor.update({
    where: { id },
    data: {
      qualifications: str(fd, "qualifications"), registrationNo: optStr(fd, "registrationNo"), registrationBody: optStr(fd, "registrationBody"),
      specialisations: str(fd, "specialisations"), systems: fd.getAll("systems").map(String).filter((x) => x in SYSTEMS).join(",") || "GENERAL",
      experienceYears: num(fd, "experienceYears") ?? 0, languages: str(fd, "languages"), fee: num(fd, "fee") ?? d.fee, followUpFee: num(fd, "followUpFee") ?? 0,
      slotMinutes: Math.max(10, Math.min(120, num(fd, "slotMinutes") ?? 20)), clinicLocation: str(fd, "clinicLocation"), bio: str(fd, "bio"),
      onlineAvailable: fd.get("onlineAvailable") === "on", inPersonAvailable: fd.get("inPersonAvailable") === "on", phoneAvailable: fd.get("phoneAvailable") === "on",
      verified: fd.get("verified") === "on", active: fd.get("active") === "on",
    },
  });
  await db.user.update({ where: { id: d.userId }, data: { active: fd.get("active") === "on", name: str(fd, "name") || undefined } });
  await audit(s, "DOCTOR_UPDATED", "Doctor", id);
  revalidatePath(`/admin/doctors/${id}`);
  return { message: "Doctor profile saved." };
}

export async function saveAvailability(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("doctors:manage");
  const doctorId = str(fd, "doctorId");
  const blocks: { weekday: number; startTime: string; endTime: string }[] = [];
  for (let wd = 0; wd < 7; wd++) {
    for (const b of [0, 1]) {
      const st = str(fd, `s_${wd}_${b}`), en = str(fd, `e_${wd}_${b}`);
      if (/^\d{2}:\d{2}$/.test(st) && /^\d{2}:\d{2}$/.test(en) && st < en) blocks.push({ weekday: wd, startTime: st, endTime: en });
    }
  }
  await db.$transaction([db.doctorAvailability.deleteMany({ where: { doctorId } }), db.doctorAvailability.createMany({ data: blocks.map((b) => ({ ...b, doctorId })) })]);
  await audit(s, "DOCTOR_AVAILABILITY_UPDATED", "Doctor", doctorId);
  revalidatePath(`/admin/doctors/${doctorId}`);
  return { message: "Working hours saved." };
}

export async function addLeave(fd: FormData) {
  const s = await requirePermission("doctors:manage");
  const doctorId = str(fd, "doctorId"), date = str(fd, "date");
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) await db.doctorLeave.create({ data: { doctorId, date, reason: optStr(fd, "reason") } });
  await audit(s, "DOCTOR_LEAVE_ADDED", "Doctor", doctorId, { date });
  revalidatePath(`/admin/doctors/${doctorId}`);
}

export async function removeLeave(fd: FormData) {
  await requirePermission("doctors:manage");
  const l = await db.doctorLeave.delete({ where: { id: str(fd, "id") } });
  revalidatePath(`/admin/doctors/${l.doctorId}`);
}

// ───────────── Staff ─────────────

const STAFF_ROLES: Role[] = ["DOCTOR_ADMIN", "RECEPTIONIST", "STORE_MANAGER", "ORDER_MANAGER", "CONTENT_REVIEWER", "SUPER_ADMIN"];

export async function createStaff(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("staff:manage");
  const role = str(fd, "role") as Role;
  if (!STAFF_ROLES.includes(role)) return { error: "Choose a role." };
  if (role === "SUPER_ADMIN" && s.role !== "SUPER_ADMIN") return { error: "Only a Super Admin can create another Super Admin." };
  const password = str(fd, "password");
  if (password.length < 10) return { error: "Initial password must be at least 10 characters." };
  try {
    const u = await db.user.create({ data: { role, name: str(fd, "name"), email: str(fd, "email").toLowerCase(), passwordHash: await bcrypt.hash(password, 10) } });
    await audit(s, "STAFF_CREATED", "User", u.id, { role });
  } catch (e) {
    if (isUnique(e)) return { error: "Email already in use." };
    throw e;
  }
  revalidatePath("/admin/staff");
  return { message: "Staff account created." };
}

export async function toggleUser(fd: FormData) {
  const s = await requirePermission("staff:manage");
  const u = await db.user.findUnique({ where: { id: str(fd, "id") } });
  if (!u || u.id === s.uid || u.role === "PATIENT") return;
  if (u.role === "SUPER_ADMIN" && s.role !== "SUPER_ADMIN") return;
  await db.user.update({ where: { id: u.id }, data: { active: !u.active } });
  if (u.role === "DOCTOR") await db.doctor.updateMany({ where: { userId: u.id }, data: { active: !u.active } });
  await audit(s, u.active ? "USER_DEACTIVATED" : "USER_ACTIVATED", "User", u.id);
  revalidatePath("/admin/staff");
}

export async function resetStaffPassword(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("staff:manage");
  const password = str(fd, "password");
  if (password.length < 10) return { error: "Password must be at least 10 characters." };
  const u = await db.user.findUnique({ where: { id: str(fd, "id") } });
  if (!u || u.role === "PATIENT" || (u.role === "SUPER_ADMIN" && s.role !== "SUPER_ADMIN")) return { error: "Not allowed." };
  await db.user.update({ where: { id: u.id }, data: { passwordHash: await bcrypt.hash(password, 10) } });
  await audit(s, "PASSWORD_RESET", "User", u.id);
  return { message: `Password reset for ${u.name}.` };
}

// ───────────── Clinic settings & coupons ─────────────

export async function saveSettings(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("clinic:manage");
  for (const key of ["clinic_name", "clinic_address", "clinic_phone", "clinic_email", "opening_hours", "holidays", "invoice_prefix", "gstin"]) {
    await db.clinicSetting.upsert({ where: { key }, create: { key, value: str(fd, key) }, update: { value: str(fd, key) } });
  }
  await audit(s, "SETTINGS_UPDATED", "ClinicSetting");
  revalidatePath("/admin/settings");
  return { message: "Settings saved." };
}

export async function createCoupon(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("products:manage");
  const code = str(fd, "code").toUpperCase();
  const pct = num(fd, "percentOff") ?? 0;
  if (!/^[A-Z0-9]{3,20}$/.test(code) || pct < 1 || pct > 90) return { error: "Code (3–20 letters/numbers) and 1–90% discount required." };
  try {
    await db.coupon.create({ data: { code, percentOff: pct, maxOff: num(fd, "maxOff"), appliesTo: str(fd, "appliesTo") || "ALL", expiresAt: optStr(fd, "expiresAt") } });
  } catch (e) { if (isUnique(e)) return { error: "Coupon code exists." }; throw e; }
  await audit(s, "COUPON_CREATED", "Coupon", code);
  revalidatePath("/admin/coupons");
  return { message: "Coupon created." };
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
  if (!data.name || !data.categoryId || !data.packSize || !data.mrp || !data.price) return { error: "Name, category, pack size, MRP and price are required." };
  if (data.price > data.mrp) return { error: "Selling price cannot exceed MRP." };
  if (data.heightMinCm && data.heightMaxCm && data.heightMinCm > data.heightMaxCm) return { error: "Minimum height cannot be more than maximum height." };
  const category = await db.category.findUnique({ where: { id: data.categoryId } });
  if (!category) return { error: "Choose a category." };
  if (category.kind !== data.kind) return { error: `“${category.name}” is not a category of the ${data.kind === "EQUIPMENT" ? "equipment" : "natural products"} store.` };
  if (data.requiresPrescription) data.restricted = true; // kept for old records; such products can never be published
  try {
    if (id) {
      const before = await db.product.findUnique({ where: { id } });
      if (!before) return { error: "Product not found." };
      // Changing anything that was reviewed sends the product back to the review queue and takes it off sale.
      const reviewed = ["SUBMITTED", "UNDER_REVIEW", "APPROVED", "PUBLISHED", "PAUSED"].includes(before.status);
      const changed = REVIEWED_FIELDS.filter((f) => String(before[f] ?? "") !== String(data[f] ?? ""));
      const resubmit = reviewed && changed.length > 0;
      await db.product.update({ where: { id }, data: { ...data, ...(resubmit ? { status: "SUBMITTED", submittedById: s.uid, submittedAt: new Date(), reviewedById: null, reviewedAt: null } : {}) } });
      await audit(s, "PRODUCT_UPDATED", "Product", id, resubmit ? { resubmitted: true, fields: changed } : undefined);
      revalidatePath(`/admin/products/${id}`);
      return { message: resubmit ? "Saved. The changes need review, so the product is off sale until it is approved again." : "Product saved." };
    }
    const p = await db.product.create({ data: { ...data, status: "DRAFT", sku: str(fd, "sku") || `PS-${Date.now().toString(36).toUpperCase()}`, slug: `${slugify(data.name)}-${Math.random().toString(36).slice(2, 6)}` } });
    await audit(s, "PRODUCT_CREATED", "Product", p.id);
    redirect(`/admin/products/${p.id}`);
  } catch (e) {
    if (isUnique(e)) return { error: "SKU already exists." };
    throw e;
  }
}

/** Moves a product through the approval workflow (SRS v4.1 §8). Every step is audited. */
export async function productTransition(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("admin:access");
  const id = str(fd, "id"), action = str(fd, "action") as ProductAction, note = str(fd, "note").slice(0, 1000);
  if (!(action in PRODUCT_ACTIONS)) return { error: "Unknown action." };
  const p = await db.product.findUnique({ where: { id }, include: { category: true } });
  if (!p) return { error: "Product not found." };
  if ((action === "REJECT" || action === "RECALL" || action === "PAUSE") && !note) return { error: "Give a reason." };
  if (action === "APPROVE" && fd.get("checked") !== "on") return { error: "Confirm that you checked the classification, registration and claims for India." };
  const problems = productProblems({ ...p, categorySlug: p.category.slug, categoryKind: p.category.kind });
  const err = checkProductAction(action, p, { id: s.uid, perms: (perm) => can(s.role, perm) }, problems);
  if (err) return { error: err };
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
  if (res.count === 0) return { error: "The product was changed by someone else. Reload and try again." };
  await audit(s, `PRODUCT_${action}`, "Product", id, { from: p.status, to: t.to });
  if (action === "RECALL") await notifyRecall(p.id, p.name);
  revalidatePath(`/admin/products/${id}`);
  revalidatePath("/admin/approvals");
  return { message: `${t.label}: done. Status is now ${t.to.toLowerCase().replace("_", " ")}.` };
}

/** Emails everyone who bought a recalled product. The message names the product only – no health details. */
async function notifyRecall(productId: string, name: string) {
  const orders = await db.order.findMany({
    where: { items: { some: { productId } }, status: { notIn: ["CANCELLED"] } },
    select: { userId: true, email: true, user: { select: { email: true } } },
  });
  const seen = new Set<string>();
  for (const o of orders) {
    const email = o.user?.email ?? o.email;
    if (!email || seen.has(email)) continue;
    seen.add(email);
    await notify({
      userId: o.userId ?? undefined, email, channel: "EMAIL", subject: "Product recall notice",
      message: `${name}, which you bought from PARMSUKH, has been recalled. Please stop using it and contact us for a refund or return. You can see your orders by signing in.`,
    });
  }
}

export async function addBatch(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("products:manage");
  const productId = str(fd, "productId"), batchNo = str(fd, "batchNo"), mfgDate = str(fd, "mfgDate"), expiryDate = str(fd, "expiryDate");
  const quantity = num(fd, "quantity") ?? 0;
  if (!batchNo || !mfgDate || !expiryDate || quantity <= 0) return { error: "Batch number, manufacturing date, expiry date and quantity are mandatory." };
  if (expiryDate <= mfgDate) return { error: "Expiry must be after manufacturing date." };
  try {
    const b = await db.productBatch.create({ data: { productId, batchNo, mfgDate, expiryDate, quantity } });
    await db.stockMovement.create({ data: { productId, batchId: b.id, change: quantity, reason: "PURCHASE", userId: s.uid } });
  } catch (e) { if (isUnique(e)) return { error: "This batch number already exists for the product." }; throw e; }
  await audit(s, "BATCH_ADDED", "Product", productId, { batchNo, quantity });
  revalidatePath(`/admin/products/${productId}`);
  return { message: "Batch added." };
}

export async function adjustStock(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("products:manage");
  const batch = await db.productBatch.findUnique({ where: { id: str(fd, "batchId") } });
  const change = num(fd, "change") ?? 0;
  const reason = ["ADJUSTMENT", "EXPIRED", "RETURN"].includes(str(fd, "reason")) ? str(fd, "reason") : "ADJUSTMENT";
  if (!batch || !change) return { error: "Choose a batch and a non-zero quantity." };
  if (batch.quantity + change < 0) return { error: "Stock cannot go below zero." };
  await db.productBatch.update({ where: { id: batch.id }, data: { quantity: { increment: change } } });
  await db.stockMovement.create({ data: { productId: batch.productId, batchId: batch.id, change, reason, userId: s.uid } });
  await audit(s, "STOCK_ADJUSTED", "ProductBatch", batch.id, { change, reason });
  revalidatePath(`/admin/products/${batch.productId}`);
  return { message: "Stock updated." };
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
  const o = await db.order.findUnique({ where: { id: str(fd, "id") } });
  if (!o) return { error: "Order not found." };
  const status = str(fd, "status");
  if (!(ORDER_STATUSES as readonly string[]).includes(status)) return { error: "Invalid status." };
  if (status === "CANCELLED") {
    await cancelOrderAndRestock(o.id, s.uid, str(fd, "note") || "Cancelled by store");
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
    if (status !== o.status && ["DISPATCHED", "DELIVERED"].includes(status))
      await notify({ mobile: o.mobile, email: o.email ?? undefined, channel: "SMS", subject: `Order ${status.toLowerCase()}`, message: `PARMSUKH: order ${o.number} is ${status.toLowerCase()}.`, template: "ORDER_STATUS", vars: { number: o.number, status: status.toLowerCase() } });
  }
  await audit(s, "ORDER_UPDATED", "Order", o.id, { status });
  revalidatePath(`/admin/orders/${o.id}`);
  return { message: "Order updated." };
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
  if (op === "cancel") await db.appointment.update({ where: { id: a.id }, data: { status: "CANCELLED", slotKey: null, cancelReason: "Cancelled by clinic", paymentStatus: a.paymentStatus === "PAID" ? "REFUND_REQUESTED" : a.paymentStatus } });
  if (op === "paid") {
    await db.appointment.update({ where: { id: a.id }, data: { paymentStatus: "PAID" } });
    await db.payment.create({ data: { kind: "APPOINTMENT", refId: a.id, amount: a.fee - a.discount, method: "CLINIC_COUNTER", status: "PAID" } });
  }
  if (op === "refunded" && a.paymentStatus === "REFUND_REQUESTED") await db.appointment.update({ where: { id: a.id }, data: { paymentStatus: "REFUNDED" } });
  if (op === "confirm") await db.appointment.update({ where: { id: a.id }, data: { status: "CONFIRMED" } });
  if (op === "no_show") await db.appointment.update({ where: { id: a.id }, data: { status: "NO_SHOW" } });
  if (op === "cancel") {
    const p = a.patientId ? await db.patient.findUnique({ where: { id: a.patientId } }) : null;
    const mobile = a.guestMobile ?? p?.mobile ?? undefined, email = a.guestEmail ?? p?.email ?? undefined;
    if (mobile || email) await notify({ mobile, email, channel: "SMS", subject: "Booking cancelled", message: `PARMSUKH: booking ${a.ref} has been cancelled by the clinic. Please call us to rebook.`, template: "BOOKING_CANCELLED", vars: { ref: a.ref } });
  }
  await audit(s, `APPOINTMENT_${op.toUpperCase()}`, "Appointment", a.id);
  revalidatePath("/admin/appointments");
}

export async function rescheduleAppointment(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("appointments:manage");
  const a = await db.appointment.findUnique({ where: { id: str(fd, "id") } });
  if (!a || !["CONFIRMED", "REQUESTED"].includes(a.status)) return { error: "Only active bookings can be rescheduled." };
  const date = str(fd, "date"), time = str(fd, "time");
  if (!(await availableSlots(a.doctorId, date)).includes(time)) return { error: "That slot is not available." };
  try {
    await db.appointment.update({ where: { id: a.id }, data: { date, time, slotKey: slotKey(a.doctorId, date, time) } });
  } catch (e) { if (isUnique(e)) return { error: "Slot was just taken." }; throw e; }
  await audit(s, "APPOINTMENT_RESCHEDULED", "Appointment", a.id, { date, time });
  revalidatePath("/admin/appointments");
  return { message: "Rescheduled." };
}

export async function receptionBook(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("appointments:manage");
  const mobile = normaliseMobile(str(fd, "mobile"));
  const doctorId = str(fd, "doctorId"), date = str(fd, "date"), time = str(fd, "time");
  const system = str(fd, "system"), service = str(fd, "service"), mode = str(fd, "mode");
  if (!mobile || !str(fd, "firstName")) return { error: "Patient name and mobile are required." };
  if (!(system in SYSTEMS) || !(service in SERVICES) || !(mode in MODES)) return { error: "Choose therapy, service and mode." };
  const doctor = await db.doctor.findUnique({ where: { id: doctorId } });
  if (!doctor) return { error: "Choose a doctor." };
  if (!(await availableSlots(doctorId, date)).includes(time)) return { error: "That slot is not available." };
  let patient = await db.patient.findUnique({ where: { mobile } });
  if (!patient) patient = await db.patient.create({ data: { patientCode: await nextPatientCode(), mobile, firstName: str(fd, "firstName"), lastName: str(fd, "lastName"), createdById: s.uid } });
  try {
    const a = await db.appointment.create({
      data: {
        ref: bookingRef(), doctorId, patientId: patient.id, mobileVerified: true, system, service, mode, date, time, slotKey: slotKey(doctorId, date, time),
        status: "CONFIRMED", concern: optStr(fd, "concern"), fee: service === "FOLLOW_UP" && doctor.followUpFee ? doctor.followUpFee : doctor.fee,
      },
    });
    await notify({ mobile, email: patient.email ?? undefined, channel: "SMS", subject: "Booking confirmed", message: `PARMSUKH: consultation ${a.ref} confirmed for ${fmtDate(date)} at ${time}.`, template: "BOOKING_CONFIRMED", vars: { ref: a.ref, date: fmtDate(date), time } });
    await audit(s, "APPOINTMENT_BOOKED_RECEPTION", "Appointment", a.id);
    revalidatePath("/admin/appointments");
    return { message: `Booked ${a.ref} for ${patient.firstName} (${patient.patientCode}).` };
  } catch (e) { if (isUnique(e)) return { error: "Slot was just taken." }; throw e; }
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
  if (problems.length) return { error: `Email is not ready: ${problems.join("; ")}.` };
  const me = await db.user.findUnique({ where: { id: s.uid }, select: { email: true } });
  if (!me?.email) return { error: "Your account has no email address to send the test to." };
  const r = await sendEmail(me.email, notification("Test email", "This is a test email from PARMSUKH. Email delivery through Resend is working."), { tag: "test" });
  await audit(s, "EMAIL_TEST", "User", s.uid, { ok: r.ok });
  return r.ok ? { message: `Configuration OK. Test email sent to ${me.email} (Resend id ${r.id}) – check that it arrived and not in spam.` } : { error: `Sending failed: ${r.error}. If Resend says the domain is not verified, finish the DNS setup for the sender domain in Resend.` };
}

/**
 * Account access for patients from before email verification (or registered at reception) who have no usable
 * email: after checking the patient's identity, staff set the email on the record. If the patient has a portal
 * account, a single-use "set your password" link is sent to that address – opening it proves the patient
 * controls the email (and confirms it). Staff never see or set the password.
 */
export async function sendPatientAccessLink(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("patients:create");
  const { normaliseEmail } = await import("@/lib/otp");
  const { issueToken, linkRateLimited, TOKEN_TTL_MIN } = await import("@/lib/tokens");
  const { emailConfigured, sendLinkEmail } = await import("@/lib/email");
  const code = str(fd, "patientCode").toUpperCase();
  const email = normaliseEmail(str(fd, "email"));
  if (fd.get("identityChecked") !== "on") return { error: "Confirm that you have checked the patient's identity." };
  if (!email) return { error: "Enter a valid email address." };
  const p = await db.patient.findUnique({ where: { patientCode: code }, include: { user: true } });
  if (!p) return { error: "No patient with that Patient ID." };
  const owner = await db.user.findUnique({ where: { email }, select: { id: true } });
  if (owner && owner.id !== p.userId) return { error: "That email address is already used by another account." };
  if (!p.user) {
    await db.patient.update({ where: { id: p.id }, data: { email } });
    await audit(s, "PATIENT_EMAIL_SET_BY_STAFF", "Patient", p.id);
    return { message: `Email saved. Ask the patient to register online with ${email}; their existing record (${p.patientCode}) will be linked once they confirm the address.` };
  }
  if (p.user.role !== "PATIENT" || !p.user.active) return { error: "This portal account is not active." };
  if (!emailConfigured()) return { error: "Email is not configured – see Clinic settings › Email delivery." };
  if (await linkRateLimited(p.user.id, "RESET_PASSWORD")) return { error: "A link was sent very recently. Please wait a minute (max 3 links every 15 minutes)." };
  await db.$transaction([
    // The address is unconfirmed until the patient opens the link.
    db.user.update({ where: { id: p.user.id }, data: { email, ...(p.user.email !== email ? { emailVerifiedAt: null } : {}) } }),
    db.patient.update({ where: { id: p.id }, data: { email } }),
  ]);
  const { token, id } = await issueToken(p.user.id, "RESET_PASSWORD", email);
  const r = await sendLinkEmail(email, "RESET_PASSWORD", token, TOKEN_TTL_MIN, { idempotencyKey: `link-${id}` });
  if (!r.ok) {
    await db.authToken.update({ where: { id }, data: { usedAt: new Date() } });
    return { error: `The email could not be sent: ${r.error}` };
  }
  await db.notification.create({ data: { userId: p.user.id, email, channel: "EMAIL", subject: "RESET_PASSWORD", message: "Account access link sent by staff (link not stored).", status: "SENT", providerMessageId: r.id } });
  await audit(s, "PATIENT_ACCESS_LINK_SENT", "Patient", p.id);
  return { message: `A link to set a password was emailed to ${email}. It works once and expires in ${TOKEN_TTL_MIN} minutes.` };
}
