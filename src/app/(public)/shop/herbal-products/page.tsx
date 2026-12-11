import { StoreList, storeMetadata } from "@/components/store-list";

export const dynamic = "force-dynamic";
export const generateMetadata = storeMetadata;
type SP = { category?: string; q?: string };

/** /shop/herbal-products (URL SRS): herbal products. */
export default function Page({ searchParams }: { searchParams: Promise<SP> }) {
  return <StoreList base="/shop/herbal-products" searchParams={searchParams.then((sp) => ({ ...sp, system: "HERBAL" }))} />;
}
