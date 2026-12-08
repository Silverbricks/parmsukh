import { SystemPage } from "@/components/system-page";
import { getT } from "@/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("systems.HOMOEOPATHY.title") };
}

export default function Homoeopathy() {
  return <SystemPage system="HOMOEOPATHY" />;
}
