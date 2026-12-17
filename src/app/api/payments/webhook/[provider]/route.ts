import { NextResponse } from "next/server";
import { handleWebhook } from "@/lib/payments/service";

export const dynamic = "force-dynamic";

/**
 * Payment provider webhooks: /api/payments/webhook/razorpay and /api/payments/webhook/stripe.
 * The raw body is checked against the provider's signature before anything is read; repeated deliveries are
 * acknowledged without changing anything. Only the outcome word is logged – never the payload.
 */
export async function POST(req: Request, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  const name = provider === "razorpay" ? "RAZORPAY" : provider === "stripe" ? "STRIPE" : null;
  if (!name) return NextResponse.json({ error: "unknown provider" }, { status: 404 });
  const raw = await req.text();
  if (raw.length > 1_000_000) return NextResponse.json({ error: "too large" }, { status: 413 });
  try {
    const r = await handleWebhook(name, raw, req.headers);
    if (r.status !== 200) console.error(`[payments] ${name} webhook refused: ${r.outcome}`);
    return NextResponse.json({ received: r.status === 200, outcome: r.outcome }, { status: r.status });
  } catch (e) {
    // 500 makes the provider retry later; the event row is not kept, so the retry is processed.
    console.error(`[payments] ${name} webhook failed: ${(e as Error).name}`);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
