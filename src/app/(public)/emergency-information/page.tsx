import { notFound } from "next/navigation";
import { ManagedBlocks, managedPageText } from "@/components/cms/managed-page-body";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const text = await managedPageText("EMERGENCY_INFORMATION");
  return text ? { title: text.title } : {};
}

/**
 * Managed page (Addendum AD phase 6; owner answer 22 Dec 2026: reinstated as a CMS page). It exists publicly only once a
 * version has been approved and published in Admin › CMS › Pages; until then the address answers "not found". PARMSUKH
 * never writes this page's content.
 */
export default async function ManagedPublicPage() {
  const text = await managedPageText("EMERGENCY_INFORMATION");
  if (!text) notFound();
  return (
    <div className="container-p max-w-3xl py-12">
      <h1 className="text-4xl font-semibold" lang={text.lang}>{text.title}</h1>
      <div className="mt-6"><ManagedBlocks body={text.body} lang={text.lang} testid="managed-page-EMERGENCY_INFORMATION" /></div>
    </div>
  );
}
