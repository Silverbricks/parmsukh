import { PractitionerList, practitionersMetadata } from "./practitioner-list";

export const dynamic = "force-dynamic";
export const generateMetadata = () => practitionersMetadata(false);
type SP = { type?: string; system?: string; q?: string; city?: string; language?: string; mode?: string };

/** /find-care/practitioners (URL SRS). */
export default function Page({ searchParams }: { searchParams: Promise<SP> }) {
  return <PractitionerList searchParams={searchParams} />;
}
