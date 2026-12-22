import Link from "next/link";
import { getSession } from "@/lib/auth";
import { isAdminPortalRole } from "@/lib/session";
import { featureAt } from "@/lib/features";
import { effectiveStatus, gate, switchable } from "@/lib/modules";
import { getPathname, getT } from "@/i18n/server";

/**
 * Under the header on a module's pages (Feature Control Centre): its announcement and feedback request, and for staff a
 * reminder when visitors cannot see the module (staff always can, to check it in production).
 */
export async function ModuleAnnouncement() {
  const hit = await featureAt(await getPathname()).catch(() => null);
  if (!hit || !switchable(hit.module)) return null;
  const { module: m, state: st } = hit;
  const [s, t] = await Promise.all([getSession(), getT()]);
  const status = effectiveStatus(m, st);
  const staff = isAdminPortalRole(s?.role);
  const staffNote = staff && (status !== "ACTIVE" || st.audience !== "PUBLIC");
  // Visitors who get the notice page instead see the announcement there, not twice.
  if (!staff && gate(m, st, s ? "MEMBER" : "GUEST")) return null;
  if (!staffNote && !st.announcement && !st.feedback) return null;
  const shown = status !== "ACTIVE" ? status : st.audience === "STAFF" ? "STAFF_ONLY" : st.audience === "MEMBERS" ? "MEMBERS_ONLY" : status;
  return (
    <div className="border-b border-gold-300 bg-gold-50 text-sm text-charcoal-800" data-testid="module-announcement">
      <div className="container-p flex flex-wrap items-center gap-x-4 gap-y-1 py-2">
        {staffNote && <span className="font-medium" data-testid="module-staff-note">{t("home.notice.staffPreview", { status: t(`home.notice.status.${shown}`) })}</span>}
        {st.announcement && <span className="whitespace-pre-line">{st.announcement}</span>}
        {st.feedback && <Link href="/contact" className="font-medium text-forest-700 underline">{t("home.notice.feedback")}</Link>}
      </div>
    </div>
  );
}
