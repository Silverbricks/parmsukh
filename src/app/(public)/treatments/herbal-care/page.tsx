import { LibraryList, libraryMetadata } from "@/components/library-list";

export const dynamic = "force-dynamic";
type P = { searchParams: Promise<{ q?: string }> };

export async function generateMetadata({ searchParams }: P) {
  return libraryMetadata("HERBAL", (await searchParams).q);
}

/** /treatments/herbal-care (URL SRS): herbal medicine. The Herbal Library module will build on this page. */
export default async function Page({ searchParams }: P) {
  return <LibraryList system="HERBAL" q={(await searchParams).q} />;
}
