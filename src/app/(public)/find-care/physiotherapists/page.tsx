import { PractitionerList, practitionersMetadata } from "../practitioners/practitioner-list";

export const dynamic = "force-dynamic";
export const generateMetadata = () => practitionersMetadata(true);
type SP = { type?: string; system?: string; q?: string; city?: string; language?: string; mode?: string };

/** /find-care/physiotherapists (URL SRS): physiotherapists only. */
export default function Page({ searchParams }: { searchParams: Promise<SP> }) {
  return <PractitionerList searchParams={searchParams.then((sp) => ({ ...sp, type: "PHYSIOTHERAPY" }))} />;
}
