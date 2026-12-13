// Runs the follow-up reminder job once against the e2e database (called from care-portal.spec.ts).
const { sendFollowUpReminders } = await import("../../src/lib/care-reminders.ts");
console.log(JSON.stringify(await sendFollowUpReminders()));
