import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { nextStatus, parseResendEvent, verifyResendSignature } from "@/lib/resend-webhook";

export const dynamic = "force-dynamic";

/**
 * Resend delivery events → the email delivery log (/admin/email). Off (503) until RESEND_WEBHOOK_SECRET is set; requests
 * without a valid Svix signature are refused. The body is never logged: it contains recipient addresses.
 */
export async function POST(req: Request) {
  const secret = process.env.RESEND_WEBHOOK_SECRET?.trim() || "";
  if (!secret) return NextResponse.json({ error: "webhook not configured" }, { status: 503 });
  const body = await req.text();
  if (body.length > 64 * 1024) return NextResponse.json({ error: "too large" }, { status: 413 });
  const ok = verifyResendSignature(secret, {
    id: req.headers.get("svix-id"), timestamp: req.headers.get("svix-timestamp"), signature: req.headers.get("svix-signature"),
  }, body, Math.floor(Date.now() / 1000));
  if (!ok) return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  const ev = parseResendEvent(body);
  if (!ev) return NextResponse.json({ ok: true, ignored: "unrecognised event" });
  const row = await db.emailDelivery.findFirst({ where: { providerMessageId: ev.emailId } });
  if (!row) return NextResponse.json({ ok: true, ignored: "unknown email" });
  const status = nextStatus(row.status, ev.type);
  await db.emailDelivery.update({
    where: { id: row.id },
    data: {
      lastEvent: ev.type, lastEventAt: ev.at ?? new Date(),
      ...(status ? { status } : {}),
      ...(status && ev.reason ? { error: ev.reason } : {}),
    },
  });
  // Communication Centre (P3): the same outcome on the message's recipient row (Delivered, or Failed for a bounce/complaint).
  if (status === "DELIVERED") await db.commRecipient.updateMany({ where: { providerMessageId: ev.emailId, status: "SENT" }, data: { status: "DELIVERED", deliveredAt: ev.at ?? new Date() } });
  if (status === "BOUNCED" || status === "COMPLAINED") {
    await db.commRecipient.updateMany({ where: { providerMessageId: ev.emailId }, data: { status: "FAILED", error: status } });
    // Marketing Centre (P4): an address that bounced or complained is never marketed to again (kept by hash only).
    await db.marketingSuppression.upsert({ where: { emailHash: row.toHash }, create: { emailHash: row.toHash, reason: status }, update: {} });
  }
  return NextResponse.json({ ok: true });
}
