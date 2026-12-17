import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { ActionForm } from "@/components/action-form";
import { Empty, PageHeader } from "@/components/ui";
import { fmtDateTime, label } from "@/lib/format";
import { STORY_CONSENT_VERSION, openJson } from "@/lib/stories";
import { recordPaperConsent, staffWithdrawConsent, verifyConsent } from "@/app/actions/admin-stories";

export const dynamic = "force-dynamic";
export const metadata = { title: "Consent register" };

const Q = ["condition", "treatment", "outcomes", "website", "articles", "social", "marketing", "photos", "videos", "documents"] as const;

/**
 * Consent register (Master Development Command §4): every story consent with its version, method, identity and
 * authority checks, recorder, expiry and withdrawal. stories:source only; opening one consent is audited.
 */
export default async function Consents({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const s = await requirePermission("stories:source");
  const { id } = await searchParams;
  const rows = await db.storyConsent.findMany({ orderBy: { createdAt: "desc" }, take: 300 });
  const one = id ? rows.find((r) => r.id === id) ?? await db.storyConsent.findUnique({ where: { id } }) : null;
  if (one) await audit(s, "STORY_CONSENT_VIEWED", "StoryConsent", one.id);
  const signer = openJson<{ name?: string; email?: string; mobile?: string; typedSignature?: string; onBehalfName?: string; relationship?: string; signedAt?: string }>(one?.sealedSigner);
  const users = new Map((await db.user.findMany({ where: { id: { in: [one?.verifiedById, one?.recordedById].filter(Boolean) as string[] } }, select: { id: true, name: true } })).map((u) => [u.id, u.name]));
  const stories = one ? await db.story.findMany({ where: { consentId: one.id }, select: { id: true, ref: true, status: true, live: true } }) : [];
  return (
    <div className="space-y-6" data-testid="consent-register">
      <PageHeader title="Consent register" sub={`Patient story consents (current form version ${STORY_CONSENT_VERSION}). Separate from the Terms, registration and treatment consent.`} />
      <p className="text-sm"><Link href="/admin/stories" className="underline">← Patient stories</Link></p>
      {one && (
        <section className="card space-y-3 text-sm" data-testid="consent-detail">
          <h2 className="section-title">{one.ref} · {label(one.status)}</h2>
          <dl className="grid gap-1 sm:grid-cols-2">
            <dt>Signer</dt><dd>{signer?.name} · {signer?.email} {signer?.mobile ? `· ${signer.mobile}` : ""}</dd>
            <dt>Signature</dt><dd>{signer?.typedSignature} · {signer?.signedAt ?? fmtDateTime(one.createdAt)}</dd>
            <dt>Method</dt><dd>{label(one.method)}{one.paperDoc && <> · <a className="underline" href={`/api/admin/stories/file?kind=paper&id=${one.id}`} target="_blank" rel="noreferrer">signed form</a></>}{one.recordedById && <> · recorded by {users.get(one.recordedById) ?? "staff"}</>}</dd>
            <dt>Form version</dt><dd>{one.formVersion}</dd>
            <dt>For</dt><dd>{one.onBehalf === "SELF" ? "Themselves (adult)" : `${label(one.onBehalf)} for ${signer?.onBehalfName} (${signer?.relationship}) · authority ${one.authorityChecked ? "checked" : "NOT checked"}`}</dd>
            <dt>Email confirmed</dt><dd>{one.emailConfirmedAt ? fmtDateTime(one.emailConfirmedAt) : "No"}</dd>
            <dt>Identity</dt><dd>{one.identityVerified ? `Verified (${one.identityMethod}) by ${users.get(one.verifiedById ?? "") ?? "staff"}` : "NOT verified"}</dd>
            <dt>Named as</dt><dd>{label(one.attribution)}</dd>
            <dt>Expires</dt><dd>{one.expiresAt ? fmtDateTime(one.expiresAt) : "When withdrawn"}</dd>
            {one.withdrawnAt && <><dt>Withdrawn</dt><dd>{fmtDateTime(one.withdrawnAt)} · {one.withdrawReason}</dd></>}
          </dl>
          <ul className="grid gap-1 sm:grid-cols-2">{Q.map((k) => <li key={k}>{label(k)}: <b>{one[k] ? "Yes" : "No"}</b></li>)}</ul>
          <p>Refusal does not affect treatment: {one.refusalUnderstood ? "confirmed" : "NOT confirmed"}</p>
          <p>Stories using this consent: {stories.length ? stories.map((x) => <Link key={x.id} href={`/admin/stories/${x.id}`} className="mr-2 underline">{x.ref} ({label(x.status)}{x.live ? ", live" : ""})</Link>) : "none"}</p>
          <a className="btn-outline btn-sm" href={`/api/admin/stories/consent-receipt?id=${one.id}`}>Download receipt</a>
          {one.status === "ACTIVE" && !one.identityVerified && (
            <div data-testid="verify-consent"><ActionForm action={verifyConsent} submit="Record identity verification" className="space-y-2">
              <input type="hidden" name="id" value={one.id} />
              <label className="block"><span className="label">How was the identity verified?</span><input className="input" name="method" required maxLength={200} placeholder="e.g. video call with photo ID; matched to patient record PAR-…" /></label>
              {one.onBehalf !== "SELF" && <label className="flex items-start gap-2"><input type="checkbox" name="authority" className="mt-1" /> I checked the representative&apos;s authority (parental responsibility, guardianship order or power of attorney).</label>}
            </ActionForm></div>
          )}
          {one.status !== "WITHDRAWN" && (
            <div data-testid="staff-withdraw" className="rounded-lg border border-red-200 p-3"><ActionForm action={staffWithdrawConsent} submit="Withdraw on the patient's request" submitClass="btn-outline border-red-300 text-red-800" className="space-y-2">
              <input type="hidden" name="id" value={one.id} />
              <label className="block"><span className="label">How the patient asked (date, channel, case reference)</span><input className="input" name="reason" required maxLength={300} /></label>
            </ActionForm></div>
          )}
        </section>
      )}
      <section className="card">
        <h2 className="section-title">All consents</h2>
        {rows.length ? (
          <table className="table mt-2" data-testid="consent-table"><thead><tr><th>Reference</th><th>Method</th><th>Status</th><th>Identity</th><th>Named as</th><th>Signed</th><th>Expires</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r.id}><td className="font-mono"><Link href={`/admin/stories/consents?id=${r.id}`} className="underline">{r.ref}</Link></td><td>{label(r.method)}</td><td>{label(r.status)}</td>
              <td>{r.identityVerified ? "verified" : "not verified"}</td><td>{label(r.attribution)}</td><td>{fmtDateTime(r.createdAt)}</td><td>{r.expiresAt ? fmtDateTime(r.expiresAt) : "—"}</td></tr>)}</tbody></table>
        ) : <Empty>No story consents yet.</Empty>}
      </section>
      <section className="card" data-testid="paper-consent">
        <h2 className="section-title">Record a signed paper consent form</h2>
        <p className="mt-1 text-sm text-charcoal-600">Use the printed form version {STORY_CONSENT_VERSION} only. Tick only what the patient ticked on paper. Someone else must then verify the signer&apos;s identity.</p>
        <ActionForm action={recordPaperConsent} submit="Record consent" className="mt-3 grid gap-3 sm:grid-cols-2">
          <input type="hidden" name="formVersion" value={STORY_CONSENT_VERSION} />
          <label className="block"><span className="label">Signer&apos;s full name</span><input className="input" name="name" required maxLength={120} /></label>
          <label className="block"><span className="label">Email (for the receipt and withdrawal link)</span><input className="input" type="email" name="email" maxLength={200} /></label>
          <label className="block"><span className="label">Mobile</span><input className="input" name="mobile" maxLength={30} /></label>
          <label className="block"><span className="label">Signed on</span><input className="input" type="date" name="signedOn" required /></label>
          <label className="block"><span className="label">Submission reference (optional)</span><input className="input" name="submissionRef" maxLength={12} /></label>
          <label className="block"><span className="label">Signed for</span><select className="input" name="onBehalf"><option value="SELF">Themselves (adult)</option><option value="PARENT_GUARDIAN">As parent or guardian</option><option value="AUTHORISED_REPRESENTATIVE">As authorised representative</option></select></label>
          <label className="block"><span className="label">Patient&apos;s name (if signed for someone)</span><input className="input" name="behalfName" maxLength={120} /></label>
          <label className="block"><span className="label">Relationship</span><input className="input" name="relationship" maxLength={80} /></label>
          <label className="block"><span className="label">Named as</span><select className="input" name="attribution" required defaultValue=""><option value="" disabled>—</option><option value="REAL">Real name</option><option value="ANONYMOUS">Anonymous</option><option value="FICTIONAL">Fictional name and place</option></select></label>
          <label className="block"><span className="label">Expires after</span><select className="input" name="years" defaultValue="2"><option value="0">When withdrawn</option><option value="1">1 year</option><option value="2">2 years</option><option value="5">5 years</option></select></label>
          <fieldset className="text-sm sm:col-span-2"><legend className="label">Permissions ticked on the form</legend>
            {Q.map((k) => <label key={k} className="mr-4 inline-flex items-center gap-1"><input type="checkbox" name={k} /> {label(k)}</label>)}</fieldset>
          <label className="flex items-start gap-2 text-sm sm:col-span-2"><input type="checkbox" name="refusal" className="mt-1" /> The form states, and the patient confirmed, that refusing does not affect their treatment.</label>
          <label className="block sm:col-span-2"><span className="label">Scan of the signed form (PDF or image)</span><input className="input" type="file" name="paper" required accept=".pdf,.jpg,.jpeg,.png,.webp" /></label>
        </ActionForm>
      </section>
    </div>
  );
}
