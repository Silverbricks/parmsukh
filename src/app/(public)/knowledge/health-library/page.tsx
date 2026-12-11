import { LibraryList, libraryMetadata } from "@/components/library-list";

export const dynamic = "force-dynamic";
type P = { searchParams: Promise<{ q?: string }> };

export async function generateMetadata({ searchParams }: P) {
  return libraryMetadata(undefined, (await searchParams).q);
}

/** /knowledge/health-library (URL SRS): every Health Library entry. */
export default async function Page({ searchParams }: P) {
  return <LibraryList q={(await searchParams).q} />;
}
