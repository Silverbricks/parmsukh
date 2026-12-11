import { NavHub, navHubMetadata } from "@/components/nav-hub";

export const dynamic = "force-dynamic";
export const generateMetadata = () => navHubMetadata("knowledge");

/** /knowledge (URL SRS): the section hub. */
export default function Hub() {
  return <NavHub sectionKey="knowledge" />;
}
