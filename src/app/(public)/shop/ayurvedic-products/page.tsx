import { StoreList, storeMetadata } from "@/components/store-list";

export const dynamic = "force-dynamic";
export const generateMetadata = storeMetadata;
type SP = { category?: string; q?: string };

/** /shop/ayurvedic-products (URL SRS): ayurveda products. */
export default function Page({ searchParams }: { searchParams: Promise<SP> }) {
  return <StoreList base="/shop/ayurvedic-products" searchParams={searchParams.then((sp) => ({ ...sp, system: "AYURVEDA" }))} />;
}
