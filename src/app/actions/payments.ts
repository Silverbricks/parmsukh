"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { str } from "@/lib/format";
import { expireUnpaidOrders, reconcilePayment, refundOrder } from "@/lib/payments/service";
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
  const r = await refundOrder(orderId, amount, reason, { uid: s.uid, role: s.role });
  revalidatePath(`/admin/orders/${orderId}`);
  if (!r.ok) {
    if (r.error === "amount") return { error: t("payments.admin.err.amount", { left: r.left ?? 0 }) };
    if (r.error === "noPayment") return { error: t("payments.admin.err.noPayment") };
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
    where: { createdAt: { gt: since }, provider: { in: ["RAZORPAY", "STRIPE"] }, OR: [{ status: "CREATED" }, { refunds: { some: { status: "PENDING" } } }] },
    select: { id: true }, take: 100,
  });
  let changed = 0;
  for (const p of open) { const o = await reconcilePayment(p.id); if (/^paid|refund\(s\) updated/.test(o)) changed++; }
  const expired = await expireUnpaidOrders();
  await audit(s, "PAYMENTS_RECONCILED", "Payment", "all", { checked: open.length, changed, cancelled: expired.cancelled });
  revalidatePath("/admin/payments");
  return { message: (await getT())("payments.admin.reconciled", { checked: open.length, changed, cancelled: expired.cancelled }) };
}
