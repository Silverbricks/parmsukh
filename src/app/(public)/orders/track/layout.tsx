import { getT } from "@/i18n/server";

/** The order tracker is a client component: its tab title comes from here. */
export async function generateMetadata() {
  return { title: (await getT())("cart.track.title") };
}

export default function TrackLayout({ children }: { children: React.ReactNode }) {
  return children;
}
