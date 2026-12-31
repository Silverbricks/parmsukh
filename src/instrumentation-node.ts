import { checkEmailConfig } from "./lib/email";
import { ensureReferenceData } from "./lib/reference-data";

// Launch countries and allowed equipment categories (create-only; never overwrites admin changes).
// Awaited by instrumentation.ts so the first request already sees them.
export const ready = ensureReferenceData().catch((e) => {
  const err = e as { name?: string; code?: string };
  console.error(`[startup] Reference data not created: ${err.name ?? "Error"}${err.code ? ` ${err.code}` : ""}`);
});

// Marketing Centre (P4): starter marketing templates as unapproved drafts, and patients who already said yes to marketing
// on the list (create-only; never changes an unsubscribe). Counts only in the log.
void ready.then(async () => {
  try {
    const r = await (await import("./lib/marketing-seed")).seedMarketing();
    if (r.templates || r.contacts) console.log(`[marketing] Start-up: ${r.templates} draft template(s), ${r.contacts} existing yes answer(s) added to the list.`);
  } catch (e) {
    console.error(`[marketing] Start-up step failed: ${(e as Error).name}`);
  }
});

// Report email configuration problems early (never prints secrets).
if (process.env.NODE_ENV === "production") {
  if (process.env.RATE_LIMIT_MULTIPLIER && Number(process.env.RATE_LIMIT_MULTIPLIER) > 1)
    console.error("[config] WARNING: RATE_LIMIT_MULTIPLIER is set – abuse limits are loosened. Remove it on the live site.");
  checkEmailConfig({ connect: true }).then((problems) => {
    if (problems.length) console.error(`[config] Email is NOT ready – patients cannot register, confirm their email or reset passwords:\n  - ${problems.join("\n  - ")}`);
    // A sending-only key cannot read the domain list, so a verified sender domain is only proven by an accepted email
    // (Admin › Email delivery shows the real result). Do not claim more than was checked.
    else console.log("[config] Email settings present and the Resend key is recognised. Sender domain not confirmed until an email is accepted – see Admin › Email delivery.");
  }, (e) => console.error(`[config] Email check failed: ${(e as Error).message}`));
}

// Appointment reminders (SRS v1.3): every 15 minutes, email patients whose confirmed booking is about 24 hours away.
// Follow-up reminders (Clinical Management) run in the same cycle: date and practitioner name only.
// Each reminder is claimed in the database first, so several server instances never send the same one twice.
// REMINDER_INTERVAL_MINUTES=0 turns it off (the browser tests do this). Only counts are logged, never patient details.
const minutes = Number(process.env.REMINDER_INTERVAL_MINUTES ?? 15);
if (Number.isFinite(minutes) && minutes > 0) {
  const run = () => import("./lib/appointments").then((m) => m.sendDueReminders()).then(
    (r) => { if (r.sent) console.log(`[reminders] Sent ${r.sent} appointment reminder(s).`); },
    (e) => console.error(`[reminders] Run failed: ${(e as Error).name}`),
  ).then(() => import("./lib/care-reminders")).then((m) => m.sendFollowUpReminders()).then(
    (r) => { if (r?.sent) console.log(`[reminders] Sent ${r.sent} follow-up reminder(s).`); },
    (e) => console.error(`[reminders] Follow-up run failed: ${(e as Error).name}`),
  );
  setTimeout(run, 60_000).unref?.();
  setInterval(run, minutes * 60_000).unref?.();
}

// Online payments (Release 2): every 5 minutes, unpaid online orders past their 30-minute hold are checked with the
// provider one last time, then cancelled and their stock returned. PAYMENT_EXPIRY_INTERVAL_MINUTES=0 turns it off
// (the browser tests run it on demand). Only counts are logged.
const payMinutes = Number(process.env.PAYMENT_EXPIRY_INTERVAL_MINUTES?.trim() || 5); // empty = default
if (Number.isFinite(payMinutes) && payMinutes > 0) {
  const expire = () => import("./lib/payments/service").then((m) => m.expireUnpaidOrders()).then(
    (r) => { if (r.cancelled) console.log(`[payments] Released ${r.cancelled} unpaid order(s).`); },
    (e) => console.error(`[payments] Expiry run failed: ${(e as Error).name}`),
  );
  setInterval(expire, payMinutes * 60_000).unref?.();
}

// Guest health-guidance answers are not linked to anyone and are kept for at most a day (promised on /privacy).
// Guidance also clears them when it is used; this hourly run makes sure it happens even on quiet days. Logs counts only.
const purgeGuests = () => import("./lib/db").then(({ db }) =>
  db.guidanceSession.deleteMany({ where: { userId: null, createdAt: { lt: new Date(Date.now() - 24 * 3600 * 1000) } } }),
).then((r) => { if (r.count) console.log(`[privacy] Removed ${r.count} guest guidance session(s) older than 24 hours.`); },
  (e) => console.error(`[privacy] Guest guidance cleanup failed: ${(e as Error).name}`));
setTimeout(purgeGuests, 90_000).unref?.();
setInterval(purgeGuests, 3600_000).unref?.();

// Manage Practitioners: PAR-PR numbers for practitioners created before 2026-12-12 (once), then registration expiry
// alerts to administrators every 6 hours (one in-app notice per practitioner). Logs counts only.
const practitionerJobs = () => import("./lib/practitioner-admin").then(async (m) => {
  const numbered = await m.backfillPractitionerNumbers();
  if (numbered) console.log(`[practitioners] Assigned ${numbered} practitioner number(s).`);
  const alerts = await m.registrationExpiryAlerts();
  if (alerts) console.log(`[practitioners] ${alerts} registration expiry alert(s) raised.`);
}).catch((e) => console.error(`[practitioners] Run failed: ${(e as Error).name}`));
setTimeout(practitionerJobs, 30_000).unref?.();
// Growth Centre phase 4: one in-app reminder to members whose premium library access ends within 14 days. Counts only.
const memberJobs = () => import("./lib/members").then(async (m) => {
  const n = await m.accessExpiryReminders();
  if (n) console.log(`[members] ${n} premium access expiry reminder(s) sent.`);
}).catch((e) => console.error(`[members] Reminder run failed: ${(e as Error).name}`));
setTimeout(memberJobs, 45_000).unref?.();
setInterval(memberJobs, 6 * 3600_000).unref?.();
// Growth Centre phase 6: visit totals are kept about 13 months, then deleted. Counts only in the log.
const visitJobs = () => import("./lib/visits").then(async (m) => {
  const n = await m.purgeOldVisits();
  if (n) console.log(`[visits] ${n} old daily total(s) deleted.`);
}).catch((e) => console.error(`[visits] Clean-up failed: ${(e as Error).name}`));
setTimeout(visitJobs, 110_000).unref?.();
setInterval(visitJobs, 24 * 3600_000).unref?.();
setInterval(practitionerJobs, 6 * 3600_000).unref?.();

// Patient stories (Privacy release P1): every hour, expire lapsed story consents, take down any published story whose
// consent or approvals no longer allow it, and publish scheduled stories whose time has come (after re-checking every
// rule). Public pages re-check on every read as well, so nothing waits for this run to disappear. Logs counts only.
const storyMinutes = Number(process.env.STORY_ENFORCE_INTERVAL_MINUTES?.trim() || 60);
if (Number.isFinite(storyMinutes) && storyMinutes > 0) {
  const enforce = () => import("./lib/stories").then((m) => m.enforceStoryConsents()).then(
    (r) => { if (r.expired || r.removed || r.published) console.log(`[stories] ${r.expired} consent(s) expired, ${r.removed} story(ies) taken down, ${r.published} scheduled story(ies) published.`); },
    (e) => console.error(`[stories] Consent enforcement failed: ${(e as Error).name}`),
  );
  setTimeout(enforce, 120_000).unref?.();
  setInterval(enforce, storyMinutes * 60_000).unref?.();
}

// Communication Centre (P3): messages are sent in the background right after they are queued; this run picks up anything
// left over (for example after a restart mid-send: recipients still "sending" are retried once more as queued). Counts only.
const commMinutes = Number(process.env.COMM_QUEUE_INTERVAL_MINUTES?.trim() || 2);
if (Number.isFinite(commMinutes) && commMinutes > 0) {
  const run = async () => {
    try {
      const { db } = await import("./lib/db");
      // A recipient left "sending" for over 10 minutes was interrupted: Resend's idempotency key (comm-<id>) stops a double send.
      await db.commRecipient.updateMany({ where: { status: "SENDING", createdAt: { lt: new Date(Date.now() - 10 * 60_000) }, sentAt: null }, data: { status: "QUEUED" } });
      const n = await (await import("./lib/comms")).processCommQueue();
      if (n) console.log(`[comms] ${n} message(s) sent from the queue.`);
    } catch (e) {
      console.error(`[comms] Queue run failed: ${(e as Error).name}`);
    }
  };
  setTimeout(run, 60_000).unref?.();
  setInterval(run, commMinutes * 60_000).unref?.();
}

// Addendum AD P1: failed email notifications are retried (up to 3 times, sooner for urgent ones), each claimed first so it
// is never sent twice. NOTIFY_RETRY_INTERVAL_MINUTES=0 turns it off (the browser tests do this). Counts only.
const retryMinutes = Number(process.env.NOTIFY_RETRY_INTERVAL_MINUTES?.trim() || 1);
if (Number.isFinite(retryMinutes) && retryMinutes > 0) {
  const run = () => import("./lib/notification-retry").then((m) => m.retryFailedNotifications()).then(
    (r) => { if (r.sent || r.failed) console.log(`[notify] Retried ${r.sent + r.failed} failed email notification(s): ${r.sent} sent, ${r.failed} failed again.`); },
    (e) => console.error(`[notify] Retry run failed: ${(e as Error).name}`),
  );
  setTimeout(run, 75_000).unref?.();
  setInterval(run, retryMinutes * 60_000).unref?.();
}

// Marketing Centre (P4): approved campaigns whose scheduled time has come are sent (consent and suppression re-checked at
// sending). A campaign left "sending" by a restart stays so for a person to look at: it is never resent automatically.
const campaignMinutes = Number(process.env.CAMPAIGN_INTERVAL_MINUTES?.trim() || 5);
if (Number.isFinite(campaignMinutes) && campaignMinutes > 0) {
  const run = async () => {
    try {
      const n = await (await import("./lib/marketing")).runDueCampaigns();
      if (n) console.log(`[marketing] ${n} campaign email(s) sent.`);
    } catch (e) {
      console.error(`[marketing] Campaign run failed: ${(e as Error).name}`);
    }
  };
  setTimeout(run, 90_000).unref?.();
  setInterval(run, campaignMinutes * 60_000).unref?.();
}

// Addendum AD P4: approved members and group announcements send their in-app notification once when they go live (each
// claimed first, so it is never sent twice). ANNOUNCEMENT_INTERVAL_MINUTES=0 turns it off (the browser tests). Counts only.
const announceMinutes = Number(process.env.ANNOUNCEMENT_INTERVAL_MINUTES?.trim() || 1);
if (Number.isFinite(announceMinutes) && announceMinutes > 0) {
  const run = () => import("./lib/announcements").then((m) => m.deliverDueAnnouncements()).then(
    (r) => { if (r.announcements) console.log(`[announcements] ${r.announcements} announcement(s) delivered to ${r.people} member(s).`); },
    (e) => console.error(`[announcements] Delivery run failed: ${(e as Error).name}`),
  );
  setTimeout(run, 80_000).unref?.();
  setInterval(run, announceMinutes * 60_000).unref?.();
}

// Addendum AD P5 (AD-M8): closed support conversations past the retention period (default 90 days) are deleted, unless on
// legal hold; the audit log keeps only the reference and dates. Every 6 hours; SUPPORT_PURGE_INTERVAL_MINUTES=0 turns it off.
const supportMinutes = Number(process.env.SUPPORT_PURGE_INTERVAL_MINUTES?.trim() || 360);
if (Number.isFinite(supportMinutes) && supportMinutes > 0) {
  const run = () => import("./lib/support").then((m) => m.purgeExpiredSupport()).then(
    (r) => { if (r.deleted) console.log(`[support] Deleted ${r.deleted} closed conversation(s) past the ${r.retentionDays}-day retention period.`); },
    (e) => console.error(`[support] Retention run failed: ${(e as Error).name}`),
  );
  setTimeout(run, 100_000).unref?.();
  setInterval(run, supportMinutes * 60_000).unref?.();
}

// Stored-file removal (PBS-SRS-REMEDIATION-001 Workstream 4): failed removals are retried hourly, and a weekly report
// lists stored files no record uses. The report never removes anything. FILE_REMOVAL_INTERVAL_MINUTES=0 and
// ORPHAN_REPORT_INTERVAL_HOURS=0 turn them off (the browser tests do this and use Admin › Settings instead). Counts only.
const fileRetryMinutes = Number(process.env.FILE_REMOVAL_INTERVAL_MINUTES?.trim() || 60);
if (Number.isFinite(fileRetryMinutes) && fileRetryMinutes > 0) {
  const run = () => import("./lib/file-removal").then((m) => m.retryQueuedRemovals()).then(
    (r) => { if (r.removed || r.waiting) console.log(`[files] Removal retry: ${r.removed} removed, ${r.waiting} still waiting.`); },
    (e) => console.error(`[files] Removal retry failed: ${(e as Error).name}`),
  );
  setTimeout(run, 150_000).unref?.();
  setInterval(run, fileRetryMinutes * 60_000).unref?.();
}
const orphanHours = Number(process.env.ORPHAN_REPORT_INTERVAL_HOURS?.trim() || 168);
if (Number.isFinite(orphanHours) && orphanHours > 0) {
  const run = () => import("./lib/file-removal").then((m) => m.runOrphanReport()).then(
    (r) => console.log(`[files] Orphan report: ${r.files} stored file(s), ${r.orphanCount} not used by any record (report only).`),
    (e) => console.error(`[files] Orphan report failed: ${(e as Error).name}`),
  );
  setTimeout(run, 600_000).unref?.();
  setInterval(run, orphanHours * 3_600_000).unref?.();
}
