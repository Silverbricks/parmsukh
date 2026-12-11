import { notFound } from "next/navigation";
import { sectionMetadata } from "@/components/knowledge/section-page";
import { PhysioSection } from "@/components/knowledge/physio-section";
import { PHYSIO_TREATMENT_SECTIONS } from "@/lib/url-map";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ section: string }>; searchParams: Promise<{ level?: string }> };
const served = (s: string) => (PHYSIO_TREATMENT_SECTIONS as readonly string[]).includes(s);

export async function generateMetadata({ params }: P) {
  const { section } = await params;
  return served(section) ? sectionMetadata("PHYSIOTHERAPY", section) : {};
}

/** A Physiotherapy section (/treatments/physiotherapy/posture …). Conditions and exercises are Knowledge pages. */
export default async function PhysioSectionPage({ params, searchParams }: P) {
  const [{ section }, { level }] = await Promise.all([params, searchParams]);
  if (!served(section)) notFound();
  return <PhysioSection section={section} level={level} />;
}
