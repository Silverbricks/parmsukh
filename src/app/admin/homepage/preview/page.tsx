import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { getHomeDraft, getHomeLayout } from "@/lib/homepage";
import { HomeSections } from "@/components/home-sections";
import { getT } from "@/i18n/server";

export const dynamic = "force-dynamic";

/** Preview of the homepage draft (or of the published layout when there is no draft), for staff only. */
export default async function HomepagePreview() {
  await requirePermission("site:manage");
  const [t, draft, live] = await Promise.all([getT(), getHomeDraft(), getHomeLayout()]);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-gold-50 p-3 text-sm" role="status" data-testid="home-preview-banner">
        <span>{draft ? t("homepage.previewDraft") : t("homepage.previewLive")}</span>
        <Link href="/admin/homepage" className="btn-outline btn-sm">{t("homepage.backToManager")}</Link>
      </div>
      <div className="overflow-hidden rounded-xl border border-ivory-200 bg-ivory-50 pb-10" data-testid="home-preview">
        <HomeSections layout={draft ?? live} />
      </div>
    </div>
  );
}
