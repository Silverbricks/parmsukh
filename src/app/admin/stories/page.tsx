import Link from "next/link";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { ActionForm } from "@/components/action-form";
import { Empty, PageHeader, Stat } from "@/components/ui";
import { fmtDateTime, label } from "@/lib/format";
import { CATEGORIES, CLASSIFICATIONS, STORY_CONSENT_VERSION, storiesPublic } from "@/lib/stories";
import { createStory, setStoriesPublic } from "@/app/actions/admin-stories";
import { CLASS_LABEL, STATUS_LABEL, STORY_PERMS } from "./shared";

export const dynamic = "force-dynamic";
export const metadata = { title: "Patient stories" };

const TABS: [string, string][] = [
  ["dashboard", "Dashboard"], ["submissions", "Submissions"], ["consents", "Consent register"], ["drafts", "Drafts"], ["privacy", "Privacy review"], ["clinical", "Clinical review"],
  ["editorial", "Editorial & final approval"], ["media", "Media permissions"], ["published", "Published"], ["withdrawn", "Withdrawn"], ["corrections", "Correction requests"],
  ["removals", "Removal requests"], ["history", "Publication history"], ["audit", "Audit logs"],
];
const TAB_STATUS: Record<string, string[]> = {
  drafts: ["DRAFT"], privacy: ["CONSENT_CHECK", "PRIVACY_REVIEW"], clinical: ["CLINICAL_REVIEW"], editorial: ["EDITORIAL_REVIEW", "FINAL_APPROVAL", "APPROVED", "SCHEDULED"],
  published: ["PUBLISHED"], withdrawn: ["WITHDRAWN", "REJECTED", "ARCHIVED"],
};

/**
 * Admin › Patient stories (Master Development Command §6). Lists never show who a patient is: names, contact details and
 * the original story live only in the restricted submission and consent register (stories:source, audited).
 */
export default async function AdminStories({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const s = await requireAnyPermission(STORY_PERMS);
  const want = (await searchParams).tab;
  const tab = TABS.some(([k]) => k === want) ? want! : "dashboard";
  const source = can(s.role, "stories:source"), cases = can(s.role, "privacy:cases");
  const [byStatus, pendingMedia, isPublic, approval, newSubs] = await Promise.all([
    db.story.groupBy({ by: ["status"], _count: { _all: true } }),
    db.storyMedia.count({ where: { removedAt: null, metadataChecked: false } }),
    storiesPublic(),
    db.clinicSetting.findUnique({ where: { key: "stories.public.approval" } }),
    source ? db.storySubmission.count({ where: { status: "NEW" } }) : Promise.resolve(0),
  ]);
  const n = (st: string[]) => byStatus.filter((b) => st.includes(b.status)).reduce((a, b) => a + b._count._all, 0);
  const tabs = TABS.filter(([k]) => (k === "submissions" || k === "consents" ? source : k === "corrections" || k === "removals" ? cases : k === "audit" ? can(s.role, "audit:view") : true));

  return (
    <div className="space-y-6">
      <PageHeader title="Patient stories" sub="Consent-based, privacy-reviewed and clinically checked stories. Nothing is published without every approval." />
      <nav className="flex flex-wrap gap-2" data-testid="story-tabs">
        {tabs.map(([k, l]) => k === "consents"
          ? <Link key={k} href="/admin/stories/consents" className="rounded-full border border-ivory-200 bg-white px-3 py-1 text-sm">{l}</Link>
          : <Link key={k} href={`/admin/stories?tab=${k}`} aria-current={tab === k ? "page" : undefined} className={`rounded-full border px-3 py-1 text-sm ${tab === k ? "border-forest-700 bg-forest-700 text-white" : "border-ivory-200 bg-white"}`}>{l}</Link>)}
      </nav>

      {tab === "dashboard" && (
        <>
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {source && <Stat label="New submissions" value={newSubs} href="/admin/stories?tab=submissions" />}
            <Stat label="Drafts" value={n(TAB_STATUS.drafts)} href="/admin/stories?tab=drafts" />
            <Stat label="Privacy review" value={n(TAB_STATUS.privacy)} href="/admin/stories?tab=privacy" tone="gold" />
            <Stat label="Clinical review" value={n(TAB_STATUS.clinical)} href="/admin/stories?tab=clinical" tone="gold" />
            <Stat label="Editorial / final" value={n(TAB_STATUS.editorial)} href="/admin/stories?tab=editorial" tone="gold" />
            <Stat label="Published" value={n(TAB_STATUS.published)} href="/admin/stories?tab=published" />
            <Stat label="Media to check" value={pendingMedia} href="/admin/stories?tab=media" tone={pendingMedia ? "red" : "forest"} />
          </div>
          <section className="card" data-testid="stories-switch">
            <h2 className="section-title">Public Health Stories section</h2>
            <p className="mt-1 text-sm">Status: <b data-testid="stories-public-state">{isPublic ? "PUBLIC" : "HIDDEN"}</b>. While hidden, /health-stories and story submission answer “not found”; consent withdrawal links always work.</p>
            {approval && <p className="mt-1 text-xs text-charcoal-500">Last approval recorded: {approval.value}</p>}
            {s.role === "SUPER_ADMIN" ? (
              <div className="mt-3"><ActionForm action={setStoriesPublic} submit={isPublic ? "Hide Health Stories" : "Make Health Stories public"} className="space-y-2">
                <input type="hidden" name="value" value={isPublic ? "off" : "on"} />
                {!isPublic && <>
                  <p className="text-sm text-charcoal-700">Only switch on after the owner has approved the story consent form (version {STORY_CONSENT_VERSION}), the statement, the Privacy Promise and the Privacy Policy changes, following the Australian legal review.</p>
                  <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="legalApproved" className="mt-1" /> The owner approved the legal wording in writing.</label>
                  <label className="block"><span className="label">Approval reference (who approved which wording, and when)</span><input className="input" name="approval" maxLength={300} /></label>
                </>}
              </ActionForm></div>
            ) : <p className="mt-2 text-xs text-charcoal-500">Only the Super Admin can change this.</p>}
          </section>
          {can(s.role, "stories:edit") && (
            <section className="card" data-testid="new-story">
              <h2 className="section-title">New story</h2>
              <p className="mt-1 text-sm text-charcoal-600">A genuine story starts from the patient&apos;s submission (SUB-…) or consent (CON-…) reference; its classification comes from the patient&apos;s own choice. Reconstructed and illustrative stories need no reference and are always labelled as such.</p>
              <ActionForm action={createStory} submit="Create draft" className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className="block"><span className="label">Working title</span><input className="input" name="title" required maxLength={160} /></label>
                <label className="block"><span className="label">Submission or consent reference (genuine stories)</span><input className="input" name="sourceRef" maxLength={12} placeholder="SUB-… or CON-…" /></label>
                <label className="block"><span className="label">Classification (when there is no reference)</span>
                  <select className="input" name="classification" defaultValue="ILLUSTRATIVE">{CLASSIFICATIONS.map((c) => <option key={c} value={c}>{CLASS_LABEL[c]}</option>)}</select></label>
                <label className="block"><span className="label">Category</span><select className="input" name="category">{CATEGORIES.map((c) => <option key={c} value={c}>{label(c)}</option>)}</select></label>
              </ActionForm>
            </section>
          )}
        </>
      )}

      {TAB_STATUS[tab] && <StoryTable status={TAB_STATUS[tab]} />}
      {tab === "submissions" && source && <Submissions />}
      {tab === "media" && <PendingMedia />}
      {(tab === "corrections" || tab === "removals") && cases && <StoryCases kinds={tab === "corrections" ? ["STORY_CORRECTION"] : ["STORY_REMOVAL", "STORY_WITHDRAWAL", "CONSENT_WITHDRAWAL"]} />}
      {tab === "history" && <History />}
      {tab === "audit" && can(s.role, "audit:view") && <StoryAudit />}
    </div>
  );
}

async function StoryTable({ status }: { status: string[] }) {
  const rows = await db.story.findMany({ where: { status: { in: status } }, orderBy: { updatedAt: "desc" }, take: 200, select: { id: true, ref: true, title: true, classification: true, status: true, live: true, updatedAt: true, scheduledAt: true } });
  if (!rows.length) return <Empty>No stories here.</Empty>;
  return (
    <div className="card overflow-x-auto"><table className="table" data-testid="story-table"><thead><tr><th>Reference</th><th>Title</th><th>Classification</th><th>Stage</th><th>Updated</th></tr></thead>
      <tbody>{rows.map((r) => <tr key={r.id}><td className="font-mono"><Link href={`/admin/stories/${r.id}`} className="underline">{r.ref}</Link></td><td>{r.title}</td><td>{CLASS_LABEL[r.classification]}</td>
        <td>{STATUS_LABEL[r.status] ?? r.status}{r.live && r.status !== "PUBLISHED" ? " (previous version live)" : ""}{r.scheduledAt ? ` · ${fmtDateTime(r.scheduledAt)}` : ""}</td><td>{fmtDateTime(r.updatedAt)}</td></tr>)}</tbody></table></div>
  );
}

async function Submissions() {
  const rows = await db.storySubmission.findMany({ orderBy: { createdAt: "desc" }, take: 200, select: { id: true, ref: true, category: true, status: true, createdAt: true } });
  const consents = await db.storyConsent.findMany({ where: { submissionId: { in: rows.map((r) => r.id) } }, select: { submissionId: true, ref: true, status: true, identityVerified: true } });
  if (!rows.length) return <Empty>No submissions yet.</Empty>;
  return (
    <div className="card overflow-x-auto"><table className="table" data-testid="submission-table"><thead><tr><th>Reference</th><th>Category</th><th>Status</th><th>Consent</th><th>Received</th></tr></thead>
      <tbody>{rows.map((r) => { const c = consents.find((x) => x.submissionId === r.id); return (
        <tr key={r.id}><td className="font-mono"><Link href={`/admin/stories/submissions/${r.id}`} className="underline">{r.ref}</Link></td><td>{label(r.category)}</td><td>{label(r.status)}</td>
          <td>{c ? `${c.ref} · ${label(c.status)}${c.identityVerified ? " · identity verified" : " · identity NOT verified"}` : "—"}</td><td>{fmtDateTime(r.createdAt)}</td></tr>); })}</tbody></table></div>
  );
}

async function PendingMedia() {
  const rows = await db.storyMedia.findMany({ where: { removedAt: null }, orderBy: { createdAt: "desc" }, take: 200, include: { story: { select: { id: true, ref: true, status: true, consentId: true } } } });
  if (!rows.length) return <Empty>No story media.</Empty>;
  return (
    <div className="card overflow-x-auto"><table className="table" data-testid="media-table"><thead><tr><th>Story</th><th>Kind</th><th>Caption</th><th>Metadata checked</th><th>Added</th></tr></thead>
      <tbody>{rows.map((m) => <tr key={m.id}><td className="font-mono"><Link href={`/admin/stories/${m.story.id}`} className="underline">{m.story.ref}</Link></td><td>{label(m.kind)}</td><td>{m.caption}</td><td>{m.metadataChecked ? "Yes" : <b className="text-red-700">No</b>}</td><td>{fmtDateTime(m.createdAt)}</td></tr>)}</tbody></table></div>
  );
}

async function StoryCases({ kinds }: { kinds: string[] }) {
  const rows = await db.privacyCase.findMany({ where: { kind: { in: kinds } }, orderBy: { createdAt: "desc" }, take: 200, select: { id: true, ref: true, kind: true, status: true, storyId: true, createdAt: true, dueAt: true } });
  if (!rows.length) return <Empty>No requests.</Empty>;
  return (
    <div className="card overflow-x-auto"><table className="table"><thead><tr><th>Case</th><th>Kind</th><th>Status</th><th>Story</th><th>Due</th></tr></thead>
      <tbody>{rows.map((c) => <tr key={c.id}><td className="font-mono"><Link href={`/admin/privacy/${c.id}`} className="underline">{c.ref}</Link></td><td>{label(c.kind)}</td><td>{label(c.status)}</td>
        <td>{c.storyId ? <Link href={`/admin/stories/${c.storyId}`} className="underline">open</Link> : "—"}</td><td>{c.dueAt ? fmtDateTime(c.dueAt) : "—"}</td></tr>)}</tbody></table></div>
  );
}

async function History() {
  const rows = await db.storyEvent.findMany({ orderBy: { createdAt: "desc" }, take: 200, include: { story: { select: { id: true, ref: true } } } });
  const users = new Map((await db.user.findMany({ where: { id: { in: rows.map((r) => r.userId).filter(Boolean) as string[] } }, select: { id: true, name: true } })).map((u) => [u.id, u.name]));
  if (!rows.length) return <Empty>No events yet.</Empty>;
  return (
    <div className="card overflow-x-auto"><table className="table" data-testid="story-history"><thead><tr><th>When</th><th>Story</th><th>Event</th><th>From → to</th><th>By</th></tr></thead>
      <tbody>{rows.map((e) => <tr key={e.id}><td>{fmtDateTime(e.createdAt)}</td><td className="font-mono"><Link href={`/admin/stories/${e.story.id}`} className="underline">{e.story.ref}</Link></td><td>{label(e.action)}</td>
        <td>{e.fromStatus} → {e.toStatus}</td><td>{e.userId ? users.get(e.userId) ?? "staff" : "system"}</td></tr>)}</tbody></table></div>
  );
}

async function StoryAudit() {
  const rows = await db.auditLog.findMany({ where: { entity: { in: ["Story", "StoryConsent", "StorySubmission", "StoryMedia"] } }, orderBy: { createdAt: "desc" }, take: 200, include: { user: { select: { name: true } } } });
  if (!rows.length) return <Empty>No audit entries yet.</Empty>;
  return (
    <div className="card overflow-x-auto"><table className="table"><thead><tr><th>When</th><th>Action</th><th>Record</th><th>By</th></tr></thead>
      <tbody>{rows.map((l) => <tr key={l.id}><td>{fmtDateTime(l.createdAt)}</td><td>{label(l.action)}</td><td className="font-mono">{l.entity}:{l.entityId?.slice(-8)}</td><td>{l.user?.name ?? "system / patient"}</td></tr>)}</tbody></table></div>
  );
}
