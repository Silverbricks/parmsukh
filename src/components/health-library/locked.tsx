import Link from "next/link";
import { db } from "@/lib/db";
import type { SessionPayload } from "@/lib/session";
import { ActionForm } from "@/components/action-form";
import { requestLibraryAccess } from "@/app/actions/health-library";
import { getT } from "@/i18n/server";

/**
 * The locked preview of a premium entry: what the complete guide contains (section names only, never their text) and
 * how to unlock it. Online payments are off (owner decision 23 Dec 2026), so members ask for access and the PARMSUKH team
 * grants it; visitors sign in first.
 */
export async function LockedPreview({ c, sections, session, path }: { c: { id: string; name: string }; sections: string[]; session: SessionPayload | null; path: string }) {
  const t = await getT();
  const open = session?.role === "PATIENT" ? await db.libraryAccessRequest.findFirst({ where: { userId: session.uid, status: "OPEN" } }) : null;
  return (
    <section id="premium" className="scroll-mt-24 rounded-xl border border-gold-300 bg-gold-50 p-5" data-testid="premium-locked">
      <h2 className="text-xl font-semibold text-forest-800">{t("healthLibrary.locked.title")}</h2>
      <p className="mt-1 text-sm text-charcoal-700">{t("healthLibrary.locked.intro", { name: c.name })}</p>
      <ul className="mt-3 grid gap-1 text-sm text-charcoal-700 sm:grid-cols-2">{sections.map((x) => <li key={x}>🔒 {x}</li>)}</ul>
      <p className="mt-3 text-xs text-charcoal-600">{t("healthLibrary.locked.safetyFree")}</p>
      <div className="mt-4">
        {!session ? (
          <Link href={`/login?next=${encodeURIComponent(path)}`} className="btn-primary" data-testid="premium-signin">{t("healthLibrary.locked.signIn")}</Link>
        ) : session.role !== "PATIENT" ? (
          <p className="text-sm text-charcoal-600">{t("healthLibrary.locked.membersOnly")}</p>
        ) : open ? (
          <p className="text-sm font-medium text-forest-800" data-testid="premium-requested">{t("healthLibrary.locked.requested")}</p>
        ) : (
          <ActionForm action={requestLibraryAccess} submit={t("healthLibrary.locked.unlock")} className="space-y-2" id="premium-request">
            <input type="hidden" name="conditionId" value={c.id} />
            <label className="block text-sm">{t("healthLibrary.locked.noteLabel")}<textarea name="note" className="textarea mt-1 text-sm" rows={2} maxLength={500} /></label>
            <p className="text-xs text-charcoal-500">{t("healthLibrary.locked.howItWorks")}</p>
          </ActionForm>
        )}
      </div>
    </section>
  );
}
