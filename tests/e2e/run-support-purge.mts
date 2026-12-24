// Runs the support retention job once against the e2e database (called from support.spec.ts).
const { purgeExpiredSupport } = await import("../../src/lib/support.ts");
console.log(JSON.stringify(await purgeExpiredSupport()));
