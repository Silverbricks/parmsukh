// Runs the announcement delivery job once against the e2e database (called from announcements.spec.ts).
const { deliverDueAnnouncements } = await import("../../src/lib/announcements.ts");
console.log(JSON.stringify(await deliverDueAnnouncements()));
