import Link from "next/link";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { AskForm } from "./form";
import { PrivacyNote, PrivacyPromise } from "@/components/privacy-note";
import { getT } from "@/i18n/server";
import { Rich } from "@/i18n/rich";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("ask.title"), description: t("ask.description") };
}

export default async function Ask({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const sp = await searchParams;
  const t = await getT();
  const s = await getSession();
  const p = s?.role === "PATIENT" ? await db.patient.findUnique({ where: { userId: s.uid }, select: { firstName: true, lastName: true, email: true } }) : null;
  return (
    <div className="container-p max-w-3xl py-10">
      <h1 className="text-4xl font-semibold">{t("ask.title")}</h1>
      <p className="mt-2 text-sm text-charcoal-600">{t("ask.intro")}</p>
      <p className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"><Rich text={t("ask.notEmergency")} tags={{ b: (c) => <b>{c}</b>, link: (c) => <Link href="/appointments/book" className="underline">{c}</Link> }} /></p>
      <div className="card mt-6"><AskForm name={p ? `${p.firstName} ${p.lastName}`.trim() : undefined} email={p?.email ?? undefined} topic={sp.topic} /></div>
      <div className="mt-4"><PrivacyPromise /></div>
      <div className="mt-4"><PrivacyNote /></div>
    </div>
  );
}
