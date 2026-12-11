import { EquipmentStore, equipmentMetadata } from "@/components/equipment-store";

export const dynamic = "force-dynamic";
export const generateMetadata = equipmentMetadata;
type SP = Record<string, string | undefined>;

/** /shop/walking-aids (URL SRS): the "walking-sticks" equipment category. */
export default function Page({ searchParams }: { searchParams: Promise<SP> }) {
  return <EquipmentStore searchParams={searchParams.then((sp) => ({ ...sp, category: "walking-sticks" }))} />;
}
