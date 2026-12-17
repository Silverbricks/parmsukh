import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { ActionForm } from "@/components/action-form";
import { Notice, PageHeader } from "@/components/ui";
import { fmtDateTime, label } from "@/lib/format";
import { CATEGORIES, CHANNELS, RISK_CHECKS, canSignStep, clinicalSourceFor, publishProblems, requiredSteps, liveProblems, type Step } from "@/lib/stories";
import { storyMediaAction, storyWorkflow, suggestFictionalAction, updateStory, uploadStoryMedia } from "@/app/actions/admin-stories";
import { CLASS_LABEL, STATUS_LABEL, STORY_PERMS } from "../shared";

export const dynamic = "force-dynamic";
export const metadata = { title: "Patient story" };

const RISK_LABEL: Record<string, string> = {
  names: "Names (the patient, family, practitioners, other people)", datesAges: "Exact dates, ages and birthdays", locations: "Town, suburb, workplace, school, hospital or clinic",
  occupation: "Occupation or employer", family: "Family details (number of children, partner, relatives)", rareCondition: "Rare or unusual condition that could identify the person",
  rareTreatment: "Rare or unusual treatment", photosVideos: "Photos and videos (faces, tattoos, backgrounds, reflections)", documentsMetadata: "Documents and file metadata (names, numbers, GPS, dates)",
  otherCircumstances: "Any other unusual circumstance someone could recognise",
};

export default async function AdminStory({ params }: { params: Promise<{ id: string }> }) {
  const s = await requireAnyPermission(STORY_PERMS);
  const { id } = await params;
  const st = await db.story.findUnique({ where: { id }, include: { media: { orderBy: { createdAt: "asc" } }, events: { orderBy: { createdAt: "desc" }, take: 100 } } });
  if (!st) notFound();
  const consent = st.consentId ? await db.storyConsent.findUnique({ where: { id: st.consentId } }) : null;
  const subId = st.submissionId ?? consent?.submissionId ?? null;
  const clinical = subId && (can(s.role, "stories:edit") || can(s.role, "stories:clinical")) ? await clinicalSourceFor(subId) : null;
  const userIds = [st.createdById, st.privacyById, st.clinicalById, st.editorialById, st.finalById, ...st.events.map((e) => e.userId)].filter(Boolean) as string[];
  const users = new Map((await db.user.findMany({ where: { id: { in: userIds } }, select: { id: true, name: true } })).map((u) => [u.id, u.name]));
  const who = (uid: string | null) => (uid ? users.get(uid) ?? "staff" : "—");
  const draft = st.status === "DRAFT";
  const problems = publishProblems(st, consent, st.media);
  const live = st.live ? liveProblems(st, consent) : null;
  const step = (requiredSteps(st.classification) as string[]).includes(st.status) ? (st.status as Step) : null;
  const mayEdit = can(s.role, "stories:edit") && draft;
  const channels = st.channels.split(",");
  return (
    <div className="space-y-6" data-testid="story-admin">
      <PageHeader title={`${st.ref} · ${st.title}`} sub={`${CLASS_LABEL[st.classification]} · ${STATUS_LABEL[st.status] ?? st.status}${st.live ? " · LIVE" : ""}`} />
      <p className="text-sm"><Link href="/admin/stories" className="underline">← Patient stories</Link></p>
      {st.live && <Notice tone={live?.length ? "error" : "ok"}>{live?.length ? `The live copy fails a rule (${live.join(", ")}) and is hidden from the public; the hourly check will take it down.` : `Live at /health-stories/${st.slug} (version ${st.version - 1}).`}</Notice>}

      <section className="card" data-testid="story-steps">
        <h2 className="section-title">Approvals</h2>
        <p className="mt-1 text-sm text-charcoal-600">Required for this classification: {requiredSteps(st.classification).map((x) => STATUS_LABEL[x]).join(" → ")} → Published.</p>
        <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
          <li>Written by: {who(st.createdById)}</li>
          <li>Privacy / identity risk: {st.privacyById ? `${who(st.privacyById)} · ${fmtDateTime(st.privacyAt)}` : "—"}</li>
          <li>Clinical: {st.clinicalById ? `${who(st.clinicalById)} · ${fmtDateTime(st.clinicalAt)}` : "—"}</li>
          <li>Editorial: {st.editorialById ? `${who(st.editorialById)} · ${fmtDateTime(st.editorialAt)}` : "—"}</li>
          <li>Final approval: {st.finalById ? `${who(st.finalById)} · ${fmtDateTime(st.finalAt)}` : "—"}</li>
        </ul>
        {problems.length > 0 && <div className="mt-3 text-sm" data-testid="story-problems"><b>Not publishable yet:</b> {problems.join(", ")}</div>}
      </section>

      {consent && (
        <section className="card text-sm" data-testid="story-consent">
          <h2 className="section-title">Patient consent {consent.ref}</h2>
          <p className="mt-1">Status <b>{label(consent.status)}</b> · version {consent.formVersion} · {label(consent.method)} · identity {consent.identityVerified ? "verified" : <b className="text-red-700">NOT verified</b>}
            {consent.onBehalf !== "SELF" && <> · signed by a {label(consent.onBehalf).toLowerCase()} (authority {consent.authorityChecked ? "checked" : <b className="text-red-700">NOT checked</b>})</>}
            {consent.expiresAt && <> · expires {fmtDateTime(consent.expiresAt)}</>}</p>
          <p className="mt-1">Named as: <b>{label(consent.attribution)}</b>. Allowed: {(["condition", "treatment", "outcomes", "website", "articles", "social", "marketing", "photos", "videos", "documents"] as const).filter((k) => consent[k]).join(", ") || "nothing"}.</p>
          {can(s.role, "stories:source") && <Link href={`/admin/stories/consents?id=${consent.id}`} className="mt-2 inline-block underline">Open in the consent register</Link>}
        </section>
      )}

      {clinical && (
        <section className="card text-sm" data-testid="story-clinical-source">
          <h2 className="section-title">Patient&apos;s account (de-identified)</h2>
          <p className="text-xs text-charcoal-500">Name and contact details are not shown here. Use only what the consent allows.</p>
          <dl className="mt-2 space-y-2"><dt className="font-semibold">Concern</dt><dd className="whitespace-pre-line">{clinical.concern}</dd><dt className="font-semibold">Symptoms and history</dt><dd className="whitespace-pre-line">{clinical.symptoms}</dd>
            <dt className="font-semibold">Treatment</dt><dd className="whitespace-pre-line">{clinical.treatment}</dd><dt className="font-semibold">Outcome</dt><dd className="whitespace-pre-line">{clinical.outcome}</dd></dl>
        </section>
      )}

      <section className="card" data-testid="story-edit">
        <h2 className="section-title">Working copy {draft ? "" : "(locked – only drafts can be edited)"}</h2>
        {mayEdit ? (
          <ActionForm action={updateStory} submit="Save draft" className="mt-3 grid gap-3">
            <input type="hidden" name="id" value={st.id} />
            <label className="block"><span className="label">Title</span><input className="input" name="title" defaultValue={st.title} required maxLength={160} /></label>
            <label className="block"><span className="label">Web address (until first published)</span><input className="input" name="slug" defaultValue={st.slug} disabled={!!st.publishedAt} maxLength={80} /></label>
            <label className="block"><span className="label">Summary</span><textarea className="textarea" name="summary" rows={2} defaultValue={st.summary} maxLength={600} /></label>
            <label className="block"><span className="label">Story (plain text; blank line between paragraphs)</span><textarea className="textarea" name="body" rows={12} defaultValue={st.body} maxLength={20000} /></label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block"><span className="label">Category</span><select className="input" name="category" defaultValue={st.category}>{CATEGORIES.map((c) => <option key={c} value={c}>{label(c)}</option>)}</select></label>
              {st.classification !== "GENUINE_ANONYMOUS" && <>
                <label className="block"><span className="label">{st.classification === "GENUINE_REAL_NAME" ? "Name shown (as the patient agreed)" : "Fictional name shown"}</span><input className="input" name="displayName" defaultValue={st.displayName} maxLength={80} /></label>
                <label className="block"><span className="label">{st.classification === "GENUINE_REAL_NAME" ? "Place shown (optional)" : "Fictional place shown"}</span><input className="input" name="displayPlace" defaultValue={st.displayPlace} maxLength={80} /></label>
              </>}
              <label className="block"><span className="label">Restricted case-study reference (never published)</span><input className="input" name="caseStudyRef" defaultValue={st.caseStudyRef} maxLength={60} /></label>
              <label className="block"><span className="label">SEO title</span><input className="input" name="seoTitle" defaultValue={st.seoTitle} maxLength={70} /></label>
              <label className="block"><span className="label">SEO description</span><input className="input" name="seoDescription" defaultValue={st.seoDescription} maxLength={170} /></label>
            </div>
            <fieldset className="text-sm"><legend className="label">Channels (each needs the patient&apos;s separate consent)</legend>
              {CHANNELS.map((c) => <label key={c} className="mr-4 inline-flex items-center gap-1"><input type="checkbox" name={`ch_${c}`} defaultChecked={channels.includes(c)} /> {label(c)}</label>)}</fieldset>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="mentionsTreatment" defaultChecked={st.mentionsTreatment} /> The story describes treatment</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="mentionsOutcomes" defaultChecked={st.mentionsOutcomes} /> The story describes progress or outcomes</label>
          </ActionForm>
        ) : (
          <div className="mt-2 text-sm"><p><b>{st.title}</b></p><p className="mt-1 text-charcoal-700">{st.summary}</p><p className="mt-2 whitespace-pre-line">{st.body}</p>
            <p className="mt-2 text-xs text-charcoal-500">Shown as: {st.displayName || "(no name)"}{st.displayPlace ? `, ${st.displayPlace}` : ""} · channels {st.channels}</p></div>
        )}
        {mayEdit && st.classification !== "GENUINE_REAL_NAME" && st.classification !== "GENUINE_ANONYMOUS" && (
          <div className="mt-3" data-testid="suggest-fictional"><ActionForm action={suggestFictionalAction} submit="Suggest a fictional name and place" submitClass="btn-outline btn-sm" className="space-y-1"><input type="hidden" name="id" value={st.id} /></ActionForm></div>
        )}
      </section>

      <section className="card" data-testid="story-media-admin">
        <h2 className="section-title">Photos, videos and documents</h2>
        <p className="mt-1 text-xs text-charcoal-500">Each kind needs its own patient permission. Photo location data is removed on upload; a privacy reviewer must still check faces, names and backgrounds.</p>
        <ul className="mt-2 space-y-2 text-sm">
          {st.media.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center gap-3">
              <a href={`/api/admin/stories/file?kind=media&id=${m.id}`} className="underline" target="_blank" rel="noreferrer">{label(m.kind)}{m.caption ? ` – ${m.caption}` : ""}</a>
              <span>{m.removedAt ? `removed ${fmtDateTime(m.removedAt)}` : m.metadataChecked ? "checked" : <b className="text-red-700">not checked</b>}</span>
              {!m.removedAt && !m.metadataChecked && can(s.role, "stories:privacy") && <ActionForm action={storyMediaAction} submit="Mark checked" submitClass="btn-outline btn-sm" className="inline"><input type="hidden" name="mediaId" value={m.id} /><input type="hidden" name="op" value="check" /></ActionForm>}
              {!m.removedAt && (can(s.role, "stories:edit") || can(s.role, "stories:privacy")) && <ActionForm action={storyMediaAction} submit="Remove" submitClass="btn-outline btn-sm" className="inline"><input type="hidden" name="mediaId" value={m.id} /><input type="hidden" name="op" value="remove" /></ActionForm>}
            </li>
          ))}
          {!st.media.length && <li className="text-charcoal-500">None.</li>}
        </ul>
        {mayEdit && (
          <ActionForm action={uploadStoryMedia} submit="Upload" className="mt-3 grid gap-2 sm:grid-cols-3">
            <input type="hidden" name="id" value={st.id} />
            <select className="input" name="kind" aria-label="Kind"><option value="PHOTO">Photo</option><option value="VIDEO">Video (MP4)</option><option value="DOCUMENT">Document</option></select>
            <input className="input" type="file" name="file" aria-label="File" required />
            <input className="input" name="caption" placeholder="Caption (no names)" maxLength={200} aria-label="Caption" />
          </ActionForm>
        )}
      </section>

      <section className="card space-y-4" data-testid="story-workflow">
        <h2 className="section-title">Workflow</h2>
        {draft && can(s.role, "stories:edit") && <div data-testid="wf-submit"><ActionForm action={storyWorkflow} submit="Send for review" className="space-y-1"><input type="hidden" name="id" value={st.id} /><input type="hidden" name="op" value="submit" /></ActionForm></div>}
        {step && canSignStep(s.role, step) && (
          <div data-testid="wf-approve" className="rounded-lg border border-forest-200 p-3">
            <h3 className="font-semibold">Sign off: {STATUS_LABEL[step]}</h3>
            <ActionForm action={storyWorkflow} submit={`Approve ${STATUS_LABEL[step].toLowerCase()}`} className="mt-2 space-y-2">
              <input type="hidden" name="id" value={st.id} /><input type="hidden" name="op" value="approve" />
              {step === "PRIVACY_REVIEW" && <fieldset className="space-y-1 text-sm"><legend className="label">Identity-risk checklist: confirm each is absent or removed</legend>
                {RISK_CHECKS.map((k) => <label key={k} className="flex items-start gap-2"><input type="checkbox" name={`risk_${k}`} className="mt-1" /> {RISK_LABEL[k]}</label>)}</fieldset>}
              {step === "CLINICAL_REVIEW" && <label className="block"><span className="label">How the clinical facts were verified (source, records checked)</span><textarea className="textarea" name="clinicalSource" rows={3} defaultValue={st.clinicalSource} maxLength={1000} /></label>}
              {step === "CONSENT_CHECK" && <p className="text-sm text-charcoal-600">Checks: consent active, not expired or withdrawn, identity verified, authority checked for a representative, and the classification matches the patient&apos;s naming choice.</p>}
              <label className="block"><span className="label">Note (optional)</span><input className="input" name="note" maxLength={500} /></label>
            </ActionForm>
            <ActionForm action={storyWorkflow} submit="Return to draft" submitClass="btn-outline btn-sm" className="mt-3 space-y-2">
              <input type="hidden" name="id" value={st.id} /><input type="hidden" name="op" value="return" />
              <label className="block"><span className="label">Reason</span><input className="input" name="note" maxLength={500} /></label>
            </ActionForm>
          </div>
        )}
        {(st.status === "APPROVED" || st.status === "SCHEDULED") && can(s.role, "stories:publish") && (
          <div data-testid="wf-publish"><ActionForm action={storyWorkflow} submit={st.live ? "Publish correction" : "Publish"} className="space-y-2">
            <input type="hidden" name="id" value={st.id} /><input type="hidden" name="op" value="publish" />
            <label className="block"><span className="label">Schedule for (optional, your local time)</span><input className="input" type="datetime-local" name="when" /></label>
          </ActionForm></div>
        )}
        {st.status === "PUBLISHED" && can(s.role, "stories:edit") && (
          <div data-testid="wf-correction"><ActionForm action={storyWorkflow} submit="Start a correction" submitClass="btn-outline" className="space-y-2">
            <input type="hidden" name="id" value={st.id} /><input type="hidden" name="op" value="correction" />
            <label className="block"><span className="label">What needs correcting</span><input className="input" name="note" maxLength={500} /></label>
          </ActionForm></div>
        )}
        {(st.live || st.status === "SCHEDULED") && (can(s.role, "stories:publish") || can(s.role, "privacy:cases")) && (
          <div data-testid="wf-unpublish" className="rounded-lg border border-red-200 p-3"><ActionForm action={storyWorkflow} submit="Take down now" submitClass="btn-outline border-red-300 text-red-800" className="space-y-2">
            <input type="hidden" name="id" value={st.id} /><input type="hidden" name="op" value="unpublish" />
            <label className="block"><span className="label">Reason (recorded)</span><input className="input" name="note" required maxLength={300} /></label>
            <p className="text-xs text-charcoal-600">Removes the story and its media from the site at once. Then follow the removal process for copies shared elsewhere (social posts, newsletters); copies made by others cannot be recalled.</p>
          </ActionForm></div>
        )}
        {step && canSignStep(s.role, step) && (
          <ActionForm action={storyWorkflow} submit="Reject story" submitClass="btn-outline btn-sm" className="space-y-2">
            <input type="hidden" name="id" value={st.id} /><input type="hidden" name="op" value="reject" />
            <label className="block"><span className="label">Reason for rejecting</span><input className="input" name="note" maxLength={500} /></label>
          </ActionForm>
        )}
      </section>

      <section className="card" data-testid="story-events">
        <h2 className="section-title">History</h2>
        <ul className="mt-2 space-y-1 text-sm">{st.events.map((e) => <li key={e.id}><span className="text-xs text-charcoal-500">{fmtDateTime(e.createdAt)}</span> · {label(e.action)} · {e.fromStatus || "—"} → {e.toStatus} · {who(e.userId)}{e.note ? ` · ${e.note}` : ""}</li>)}</ul>
      </section>
    </div>
  );
}
