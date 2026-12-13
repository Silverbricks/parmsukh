import { LibraryList, libraryMetadata } from "@/components/library-list";

export const dynamic = "force-dynamic";
type P = { searchParams: Promise<{ q?: string; letter?: string }> };

export async function generateMetadata({ searchParams }: P) {
  const sp = await searchParams;
  return libraryMetadata("HERBAL", sp.q || sp.letter);
}

/** /treatments/herbal-care (URL SRS): herbal medicine. The Herbal Library module will build on this page. */
export default async function Page({ searchParams }: P) {
  const sp = await searchParams;
  return <LibraryList system="HERBAL" q={sp.q} letter={sp.letter} />;
}
