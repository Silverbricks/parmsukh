import { getT } from "@/i18n/server";

/** The cart page is a client component: its tab title comes from here. Not indexed. */
export async function generateMetadata() {
  return { title: (await getT())("cart.title"), robots: { index: false, follow: true } };
}

export default function CartLayout({ children }: { children: React.ReactNode }) {
  return children;
}
