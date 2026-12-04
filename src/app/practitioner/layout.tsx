import { requireDoctor } from "@/lib/auth";
import { PanelShell } from "@/components/panel";

export const dynamic = "force-dynamic";

// SRS v1.3: booking management only. No patient records, consultation notes or prescriptions.
const NAV = [
  { href: "/practitioner", label: "Dashboard", exact: true },
  { href: "/practitioner/appointments", label: "Appointments" },
  { href: "/practitioner/availability", label: "Availability" },
  { href: "/practitioner/locations", label: "Clinic locations" },
  { href: "/practitioner/profile", label: "Profile & verification" },
];

export default async function PractitionerLayout({ children }: { children: React.ReactNode }) {
  const { session, doctor } = await requireDoctor();
  return <PanelShell portal={doctor.practiceType === "PHYSIOTHERAPY" ? "Physiotherapist Portal" : "Practitioner Portal"} nav={NAV} user={{ name: session.name, sub: doctor.code }}>{children}</PanelShell>;
}
