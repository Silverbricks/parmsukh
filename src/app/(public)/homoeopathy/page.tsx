import { SystemPage } from "@/components/system-page";
import { getT } from "@/i18n/server";
import { KnowledgeTeaser } from "@/components/knowledge/teaser";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("systems.HOMOEOPATHY.title"), description: t("knowledge.hub.metaDescription") };
}

export default function Homoeopathy() {
  return <SystemPage system="HOMOEOPATHY"><KnowledgeTeaser /></SystemPage>;
}
