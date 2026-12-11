import { BookPage, bookMetadata } from "../book/book-page";

export const dynamic = "force-dynamic";
export const generateMetadata = bookMetadata;
type SP = { doctor?: string; service?: string };

/** /appointments/physiotherapy (URL SRS): booking with physiotherapy chosen. */
export default function Page({ searchParams }: { searchParams: Promise<SP> }) {
  return <BookPage searchParams={searchParams.then((sp) => ({ ...sp, system: "PHYSIOTHERAPY" }))} />;
}
