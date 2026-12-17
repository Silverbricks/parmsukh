"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { str } from "@/lib/format";
import { createHash } from "crypto";
import { expireUnpaidOrders, reconcilePayment, refundOrder, verifyManualPayment } from "@/lib/payments/service";
import { BANK_FIELDS, bankDetails, MANUAL_HOLD_DEFAULT, PAYID_FIELDS, payIdDetails, saveManualDetails } from "@/lib/payments/methods";
import { ORDER_ALERT_KEY } from "@/lib/staff-alerts";
import { EMAIL_SHAPE, securityAlert } from "@/lib/security-alerts";
import type { FormState } from "./auth";
import { getT } from "@/i18n/server";

/** Refund through the payment provider (Order Manager, Super Admin). The amount is in whole rupees. */
export async function refundOrderAction(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("orders:manage");
  const t = await getT();
  const orderId = str(fd, "orderId");
  const amount = Number(str(fd, "amount"));
  const reason = str(fd, "reason");
  if (!reason) return { error: t("payments.admin.err.reason") };
  const r = await refundOrder(orderId, amount, reason, { uid: s.uid, role: s.role }, str(fd, "reference"));
  revalidatePath(`/admin/orders/${orderId}`);
  if (!r.ok) {
    if (r.error === "amount") return { error: t("payments.admin.err.amount", { left: r.left ?? 0 }) };
    if (r.error === "noPayment") return { error: t("payments.admin.err.noPayment") };
    if (r.error === "reference") return { error: t("payments.admin.err.refundReference") };
    return { error: t("payments.admin.err.provider", { detail: r.detail ?? "" }) };
  }
  return { message: r.processed ? t("payments.admin.refundDone", { amount }) : t("payments.admin.refundPending", { amount }) };
}

/** Ask the provider for the current state of one payment and apply it. */
export async function reconcileAction(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("orders:manage");
  const p = await db.payment.findUnique({ where: { id: str(fd, "paymentId") } });
  if (!p) return { error: (await getT())("payments.admin.err.noPayment") };
  const outcome = await reconcilePayment(p.id);
  await audit(s, "PAYMENT_CHECKED", "Order", p.refId, { outcome });
  revalidatePath(`/admin/orders/${p.refId}`);
  revalidatePath("/admin/payments");
  return { message: (await getT())("payments.admin.checked", { outcome }) };
}

/** Check every open payment and pending refund of the last 14 days, then release overdue unpaid orders. */
export async function reconcileAllAction(_: FormState, __: FormData): Promise<FormState> {
  const s = await requirePermission("orders:manage");
  const since = new Date(Date.now() - 14 * 86400_000);
  const open = await db.payment.findMany({
    where: { createdAt: { gt: since }, provider: { in: ["RAZORPAY", "STRIPE", "PAYPAL"] }, OR: [{ status: "CREATED" }, { refunds: { some: { status: "PENDING" } } }] },
    select: { id: true }, take: 100,
  });
  let changed = 0;
  for (const p of open) { const o = await reconcilePayment(p.id); if (/^paid|refund\(s\) updated/.test(o)) changed++; }
  const expired = await expireUnpaidOrders();
  await audit(s, "PAYMENTS_RECONCILED", "Payment", "all", { checked: open.length, changed, cancelled: expired.cancelled });
  revalidatePath("/admin/payments");
  return { message: (await getT())("payments.admin.reconciled", { checked: open.length, changed, cancelled: expired.cancelled }) };
}

/**
 * Bank transfer and PayID details, the manual-payment hold and the store-alert address (Release 3). Super Admin only:
 * these decide where customers send money. Every change is audited (fields named, values fingerprinted) and raises a
 * security alert.
 */
export async function saveManualSettingsAction(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("clinic:manage");
  const t = await getT();
  if (s.role !== "SUPER_ADMIN") return { error: t("payments.admin.err.superOnly") };
  const days = Number(str(fd, "holdDays") || MANUAL_HOLD_DEFAULT);
  if (!Number.isInteger(days) || days < 1 || days > 14) return { error: t("payments.admin.err.holdDays") };
  const alertTo = str(fd, "alertEmail");
  if (alertTo && !EMAIL_SHAPE.test(alertTo)) return { error: t("payments.admin.err.alertEmail") };
  const bank = Object.fromEntries(BANK_FIELDS.map((f) => [f, str(fd, `bank_${f}`)]));
  const payId = Object.fromEntries(PAYID_FIELDS.map((f) => [f, str(fd, `payid_${f}`)]));
  const before = JSON.stringify([await bankDetails(), await payIdDetails()]);
  await saveManualDetails(bank, payId, days);
  await db.clinicSetting.upsert({ where: { key: ORDER_ALERT_KEY }, update: { value: alertTo }, create: { key: ORDER_ALERT_KEY, value: alertTo } });
  const after = JSON.stringify([await bankDetails(), await payIdDetails()]);
  const fp = (x: string) => createHash("sha256").update(x).digest("hex").slice(0, 12);
  await audit(s, "PAYMENT_DETAILS_SAVED", "Setting", "payments", { changed: before !== after, before: fp(before), after: fp(after), holdDays: days });
  if (before !== after) await securityAlert("bank / PayID details changed", `The bank transfer or PayID details customers pay to were changed by ${s.name} (${s.role}).`);
  revalidatePath("/admin/payments");
  return { message: t("payments.admin.manualSaved") };
}

/** Staff confirm a bank transfer / PayID payment found on the bank statement. */
export async function verifyManualPaymentAction(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requirePermission("orders:manage");
  const t = await getT();
  const orderId = str(fd, "orderId");
  const r = await verifyManualPayment(orderId, { amount: Number(str(fd, "amount")), bankReference: str(fd, "bankReference"), receivedOn: str(fd, "receivedOn"), note: str(fd, "note") }, { uid: s.uid, role: s.role });
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin/payments");
  if (!r.ok) return { error: r.error === "amount" ? t("payments.admin.err.verifyAmount", { amount: r.expected ?? 0 }) : t(`payments.admin.err.${r.error}`) };
  return { message: r.lateForCancelled ? t("payments.admin.verifiedLate") : t("payments.admin.verified") };
}
