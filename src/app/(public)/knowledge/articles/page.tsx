import { LibraryList, libraryMetadata } from "@/components/library-list";

export const dynamic = "force-dynamic";
type P = { searchParams: Promise<{ q?: string }> };

export async function generateMetadata({ searchParams }: P) {
  return libraryMetadata("EDUCATION", (await searchParams).q);
}

/** /knowledge/articles (URL SRS): daily wellness articles (general wellness education). */
export default async function Page({ searchParams }: P) {
  return <LibraryList system="EDUCATION" q={(await searchParams).q} />;
}
