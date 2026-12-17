import { notFound } from "next/navigation";
import { storiesPublic } from "@/lib/stories";
import { submitPrivacyRequest } from "@/app/actions/privacy";
import { ActionForm } from "@/components/action-form";
import { PageHero } from "@/components/page-hero";
import { PrivacyPromise } from "@/components/privacy-note";
import { getT } from "@/i18n/server";
import { Statement } from "../parts";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("stories.privacy.title") };
}
type P = { searchParams: Promise<{ story?: string }> };

/** Story privacy: the statement, the promise, and a correction or removal request (opens a Privacy Centre case). */
export default async function StoryPrivacy({ searchParams }: P) {
  if (!(await storiesPublic())) notFound();
  const [t, { story }] = await Promise.all([getT(), searchParams]);
  return (
    <div className="container-p max-w-3xl py-8">
      <PageHero section="knowledge" trail={[{ name: t("stories.list.title"), href: "/health-stories" }]} title={t("stories.privacy.title")} />
      <div className="mt-6"><PrivacyPromise /></div>
      <Statement t={t} />
      <section className="card mt-6" id="request" data-testid="story-request">
        <h2 className="text-xl font-semibold">{t("stories.privacy.request")}</h2>
        <p className="mt-1 text-sm text-charcoal-700">{t("stories.privacy.requestIntro")}</p>
        <ActionForm action={submitPrivacyRequest} submit={t("stories.privacy.send")} resetOnSuccess className="mt-4 space-y-3">
          <input type="text" name="website_url" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
          <label className="block"><span className="label">{t("stories.privacy.kind")}</span>
            <select className="input" name="kind" defaultValue="STORY_CORRECTION">
              <option value="STORY_CORRECTION">{t("stories.privacy.kCorrection")}</option>
              <option value="STORY_REMOVAL">{t("stories.privacy.kRemoval")}</option>
            </select>
          </label>
          <label className="block"><span className="label">{t("stories.privacy.story")}</span><input className="input" name="story" maxLength={300} defaultValue={story ? `/health-stories/${story.replace(/[^a-z0-9-]/g, "")}` : ""} /></label>
          <label className="block"><span className="label">{t("privacy.request.name")}</span><input className="input" name="name" required maxLength={120} /></label>
          <label className="block"><span className="label">{t("privacy.request.email")}</span><input className="input" type="email" name="email" required maxLength={200} /></label>
          <label className="block"><span className="label">{t("stories.privacy.details")}</span><textarea className="textarea" name="details" rows={4} required maxLength={5000} /></label>
        </ActionForm>
      </section>
    </div>
  );
}
