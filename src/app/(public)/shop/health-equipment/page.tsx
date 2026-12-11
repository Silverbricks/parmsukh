import { EquipmentStore, equipmentMetadata } from "@/components/equipment-store";

export const dynamic = "force-dynamic";
export const generateMetadata = equipmentMetadata;
type SP = Record<string, string | undefined>;

/** /shop/health-equipment (URL SRS): all health equipment, filterable by ?category=. */
export default function Page({ searchParams }: { searchParams: Promise<SP> }) {
  return <EquipmentStore searchParams={searchParams} />;
}
