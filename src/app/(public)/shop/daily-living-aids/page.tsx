import { EquipmentStore, equipmentMetadata } from "@/components/equipment-store";

export const dynamic = "force-dynamic";
export const generateMetadata = equipmentMetadata;
type SP = Record<string, string | undefined>;

/** /shop/daily-living-aids (URL SRS): the "daily-living-aids" equipment category. */
export default function Page({ searchParams }: { searchParams: Promise<SP> }) {
  return <EquipmentStore searchParams={searchParams.then((sp) => ({ ...sp, category: "daily-living-aids" }))} />;
}
