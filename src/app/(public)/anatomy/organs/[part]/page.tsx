import { notFound } from "next/navigation";
import { anatomyPage } from "@/lib/anatomy";
import { AnatomyPageView } from "@/components/anatomy/page-view";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ part: string }> }) {
  const data = await anatomyPage("PART", (await params).part);
  return data ? { title: data.page.title, description: data.page.summary.slice(0, 160) } : {};
}

/** /anatomy/organs/{part}: a published organ or body-part page. */
export default async function AnatomyPartPage({ params }: { params: Promise<{ part: string }> }) {
  const data = await anatomyPage("PART", (await params).part);
  if (!data) notFound();
  return <AnatomyPageView data={data} />;
}
