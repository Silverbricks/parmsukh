import { StoreList, storeMetadata } from "@/components/store-list";

export const dynamic = "force-dynamic";
export const generateMetadata = storeMetadata;
type SP = { category?: string; q?: string };

/** /shop/natural-products (URL SRS): all natural products. */
export default function Page({ searchParams }: { searchParams: Promise<SP> }) {
  return <StoreList base="/shop/natural-products" searchParams={searchParams} />;
}
