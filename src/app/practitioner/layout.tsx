import { requireDoctor } from "@/lib/auth";
import { PanelShell } from "@/components/panel";
import { getT } from "@/i18n/server";

export const dynamic = "force-dynamic";

// Booking management, plus clinical records for patients the practitioner is treating (Clinical Management SRS
// 2026-12-13). Every clinical page and action re-checks permission, treating relationship and consent server-side.
const NAV = [
  { href: "/practitioner", key: "dashboard", exact: true },
  { href: "/practitioner/patients", key: "patients" },
  { href: "/practitioner/appointments", key: "appointments" },
  { href: "/practitioner/private-enquiries", key: "privateEnquiries" },
  { href: "/practitioner/availability", key: "availability" },
  { href: "/practitioner/locations", key: "locations" },
  { href: "/practitioner/profile", key: "profile" },
];

export default async function PractitionerLayout({ children }: { children: React.ReactNode }) {
  const { session, doctor } = await requireDoctor();
  const t = await getT();
  const nav = NAV.map(({ key, ...n }) => ({ ...n, label: t(`practitionerPortal.nav.${key}`) }));
  return <PanelShell portal={doctor.practiceType === "PHYSIOTHERAPY" ? t("practitionerPortal.physioPortal") : t("practitionerPortal.portal")} nav={nav} user={{ name: session.name, sub: doctor.code }}>{children}</PanelShell>;
}
