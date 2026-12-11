import { SystemPage } from "@/components/system-page";
import { getT } from "@/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("systems.AYURVEDA.title") };
}

export default function Ayurveda() {
  return <SystemPage system="AYURVEDA" />;
}
