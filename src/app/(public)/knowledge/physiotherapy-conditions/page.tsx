import { sectionMetadata } from "@/components/knowledge/section-page";
import { PhysioSection } from "@/components/knowledge/physio-section";

export const dynamic = "force-dynamic";
type P = { searchParams: Promise<{ level?: string }> };

export async function generateMetadata() {
  return sectionMetadata("PHYSIOTHERAPY", "conditions");
}

/** /knowledge/physiotherapy-conditions (URL SRS): Physiotherapy conditions, the Physiotherapy "conditions" section. */
export default async function Page({ searchParams }: P) {
  return <PhysioSection section="conditions" level={(await searchParams).level} />;
}
