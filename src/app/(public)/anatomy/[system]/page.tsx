import { notFound } from "next/navigation";
import { anatomyPage } from "@/lib/anatomy";
import { AnatomyPageView } from "@/components/anatomy/page-view";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ system: string }> }) {
  const data = await anatomyPage("SYSTEM", (await params).system);
  return data ? { title: data.page.title, description: data.page.summary.slice(0, 160) } : {};
}

/** /anatomy/{system}: a published body system page. */
export default async function AnatomySystemPage({ params }: { params: Promise<{ system: string }> }) {
  const data = await anatomyPage("SYSTEM", (await params).system);
  if (!data) notFound();
  return <AnatomyPageView data={data} />;
}
