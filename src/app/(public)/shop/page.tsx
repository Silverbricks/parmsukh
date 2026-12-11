import { NavHub, navHubMetadata } from "@/components/nav-hub";

export const dynamic = "force-dynamic";
export const generateMetadata = () => navHubMetadata("shop");

/** /shop (URL SRS): the shop hub. Products are listed on /shop/natural-products and the equipment pages. */
export default function ShopHub() {
  return <NavHub sectionKey="shop" />;
}
