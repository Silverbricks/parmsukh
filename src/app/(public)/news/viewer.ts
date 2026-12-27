import { getSession } from "@/lib/auth";
import { isAdminPortalRole } from "@/lib/session";
import { moduleOpen } from "@/lib/features";

/** Health News is built switched off (Growth Centre phase 7): open only when the module is Active, or to staff. */
export async function newsOpen(): Promise<boolean> {
  const s = await getSession().catch(() => null);
  return moduleOpen("news", !s ? "GUEST" : isAdminPortalRole(s.role) ? "STAFF" : "MEMBER");
}
