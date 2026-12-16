"use client";
import { useT } from "@/i18n/client";

/**
 * Admin error state (CMS Phase 0 verification): a page that fails to load shows a plain message and a retry button
 * instead of a blank screen. No technical detail is shown; the reference lets the team find the server log entry.
 */
export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useT();
  return (
    <div className="card space-y-3" role="alert" data-testid="admin-error">
      <h1 className="section-title">{t("adminCms.error.title")}</h1>
      <p className="text-sm text-charcoal-700">{t("adminCms.error.body")}</p>
      {error.digest && <p className="text-xs text-charcoal-500">{t("adminCms.error.ref", { ref: error.digest })}</p>}
      <button type="button" className="btn-primary" onClick={reset}>{t("adminCms.error.retry")}</button>
    </div>
  );
}
