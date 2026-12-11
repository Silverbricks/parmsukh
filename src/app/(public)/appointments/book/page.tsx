import { BookPage, bookMetadata } from "./book-page";

export const dynamic = "force-dynamic";
export const generateMetadata = bookMetadata;
type SP = { doctor?: string; system?: string; service?: string };

/** /appointments/book (URL SRS). */
export default function Page({ searchParams }: { searchParams: Promise<SP> }) {
  return <BookPage searchParams={searchParams} />;
}
