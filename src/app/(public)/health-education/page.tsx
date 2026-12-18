import { permanentRedirect } from "next/navigation";

/** P5: Health Education is the Health Library (general wellness education); this address leads there. */
export default function HealthEducation() {
  permanentRedirect("/knowledge/health-library");
}
