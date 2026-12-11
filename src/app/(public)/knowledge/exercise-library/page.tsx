import { sectionMetadata } from "@/components/knowledge/section-page";
import { PhysioSection } from "@/components/knowledge/physio-section";

export const dynamic = "force-dynamic";
type P = { searchParams: Promise<{ level?: string }> };

export async function generateMetadata() {
  return sectionMetadata("PHYSIOTHERAPY", "exercises");
}

/** /knowledge/exercise-library (URL SRS): Exercise library, the Physiotherapy "exercises" section. */
export default async function Page({ searchParams }: P) {
  return <PhysioSection section="exercises" level={(await searchParams).level} />;
}
