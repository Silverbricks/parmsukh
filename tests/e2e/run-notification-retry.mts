// Runs the failed-email retry job once against the e2e database (called from control-centre.spec.ts).
const { retryFailedNotifications } = await import("../../src/lib/notification-retry.ts");
console.log(JSON.stringify(await retryFailedNotifications()));
