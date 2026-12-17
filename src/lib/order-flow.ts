/**
 * Order workflow (Release 2): the status changes staff may make. Cancelling returns stock (src/lib/orders.ts);
 * cancelling a paid online order marks it for a refund. An online order is confirmed only by its payment, never by
 * hand, and cannot be processed or dispatched before it is paid.
 */
const NEXT: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "DISPATCHED", "CANCELLED"],
  PROCESSING: ["DISPATCHED", "CANCELLED"],
  DISPATCHED: ["DELIVERED", "RETURNED"],
  DELIVERED: ["RETURN_REQUESTED", "RETURNED"],
  RETURN_REQUESTED: ["RETURNED", "DELIVERED"],
  RETURNED: [],
  CANCELLED: [],
};
const ONLINE = ["RAZORPAY", "STRIPE", "PAYPAL", "BANK_TRANSFER", "PAYID"]; // confirmed by payment, never by hand

export function allowedNextStatuses(o: { status: string; paymentMethod: string; paymentStatus: string }): string[] {
  const next = NEXT[o.status] ?? [];
  const onlineUnpaid = ONLINE.includes(o.paymentMethod) && (o.paymentStatus === "PENDING" || o.paymentStatus === "FAILED");
  return onlineUnpaid ? next.filter((s) => s === "CANCELLED") : next;
}
