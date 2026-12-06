import Link from "next/link";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { AskForm } from "./form";
import { PrivacyNote } from "@/components/privacy-note";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ask Parmsukh", description: "Questions about appointments, practitioners, orders or your account? Send us a message and we will reply within one working day." };

export default async function Ask({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const sp = await searchParams;
  const s = await getSession();
  const p = s?.role === "PATIENT" ? await db.patient.findUnique({ where: { userId: s.uid }, select: { firstName: true, lastName: true, email: true } }) : null;
  return (
    <div className="container-p max-w-3xl py-10">
      <h1 className="text-4xl font-semibold">Ask Parmsukh</h1>
      <p className="mt-2 text-sm text-charcoal-600">Help with appointments, finding a practitioner, orders or your account. We usually reply within one working day.</p>
      <p className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">This is not an emergency service and we cannot give medical advice by message. In an emergency call <b>112</b>. For advice about your health, <Link href="/book" className="underline">book an appointment</Link>.</p>
      <div className="card mt-6"><AskForm name={p ? `${p.firstName} ${p.lastName}`.trim() : undefined} email={p?.email ?? undefined} topic={sp.topic} /></div>
      <div className="mt-4"><PrivacyNote /></div>
    </div>
  );
}
