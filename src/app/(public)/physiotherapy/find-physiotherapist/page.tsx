import { redirect } from "next/navigation";

/** /physiotherapy/find-physiotherapist uses the shared practitioner search (no second directory). */
export default async function FindPhysiotherapist({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const keep = new URLSearchParams({ type: "PHYSIOTHERAPY" });
  for (const k of ["q", "city", "language", "mode"]) if (sp[k]) keep.set(k, String(sp[k]).slice(0, 80));
  redirect(`/practitioners?${keep.toString()}`);
}
