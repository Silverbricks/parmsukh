import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { audit } from "@/lib/audit";
import { readSealedUpload } from "@/lib/files";

/**
 * A customer's bank transfer / PayID proof (encrypted at rest). Staff with orders:manage only; every view is audited.
 * The proof helps staff find the transfer; the order is marked paid only from the bank statement.
 */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await getSession();
  if (!s || !can(s.role, "orders:manage")) return new NextResponse("Not found", { status: 404 });
  const p = await db.payment.findUnique({ where: { id }, select: { id: true, refId: true, proofName: true, proofMime: true } });
  if (!p?.proofName) return new NextResponse("Not found", { status: 404 });
  const buf = await readSealedUpload(p.proofName).catch(() => null);
  if (!buf) return new NextResponse("Unavailable", { status: 503 });
  await audit(s, "PAYMENT_PROOF_VIEWED", "Order", p.refId, { payment: p.id });
  const mime = p.proofMime ?? "application/octet-stream";
  return new NextResponse(new Uint8Array(buf), {
    headers: {
      "Content-Type": mime,
      // PDFs are downloaded, never opened on this site, so a crafted PDF cannot act as the signed-in staff member.
      "Content-Disposition": `${mime === "application/pdf" ? "attachment" : "inline"}; filename="payment-proof-${p.id}.${mime === "application/pdf" ? "pdf" : mime.split("/")[1]}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
