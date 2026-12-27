"use server";
import { redirect } from "next/navigation";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { accessExpiryReminders } from "@/lib/members";

/**
 * Customers › Members: send the due expiry reminders now instead of waiting for the six-hourly job. Each grant still
 * gets at most one reminder (the job and this button share the same claim), and reminders are in-app only.
 */
export async function sendMemberRemindersNow(): Promise<void> {
  const s = await requirePermission("library:premium");
  const n = await accessExpiryReminders();
  await audit(s, "MEMBER_REMINDERS_SENT", "LibraryAccess", "-", { sent: n });
  redirect(`/admin/members?f=expiring&sent=${n}`);
}
