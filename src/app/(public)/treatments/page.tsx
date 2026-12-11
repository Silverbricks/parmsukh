import { NavHub, navHubMetadata } from "@/components/nav-hub";

export const dynamic = "force-dynamic";
export const generateMetadata = () => navHubMetadata("treatments");

/** /treatments (URL SRS): the section hub. */
export default function Hub() {
  return <NavHub sectionKey="treatments" />;
}
