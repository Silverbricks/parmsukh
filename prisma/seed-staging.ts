// Staging TEST data (owner-approved 17 Dec 2026). Runs ONLY when PARMSUKH_ENV=staging; refuses anywhere else.
// Everything it creates is labelled TEST: "TEST …" names, TEST- SKUs, test-…@example.com accounts. No real people,
// no clinical content, no real products. Idempotent (upserts), so it can be run again after each staging deploy.
//   docker compose -f ops/staging/docker-compose.staging.yml exec app ./node_modules/.bin/tsx prisma/seed-staging.ts
// Staff and customer passwords come from STAGING_TEST_PASSWORD (generated on the server, never printed).
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

if (process.env.PARMSUKH_ENV !== "staging") {
  console.error("seed-staging: refused – PARMSUKH_ENV is not 'staging'. This script never runs on production.");
  process.exit(1);
}
const password = process.env.STAGING_TEST_PASSWORD ?? "";
if (password.length < 12) {
  console.error("seed-staging: STAGING_TEST_PASSWORD must be set (12+ characters).");
  process.exit(1);
}

const db = new PrismaClient();
const ymd = (days: number) => { const d = new Date(); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10); };

const STAFF: [string, string][] = [
  ["DOCTOR_ADMIN", "Clinic Admin"], ["RECEPTIONIST", "Front Desk"], ["STORE_MANAGER", "Store Manager"],
  ["ORDER_MANAGER", "Order Manager"], ["CONTENT_REVIEWER", "Content Reviewer"], ["ENQUIRY_COORDINATOR", "Enquiry Coordinator"],
  ["PLATFORM_ADMIN", "Platform Admin"], ["VERIFICATION_TEAM", "Verification Team"], ["CONTENT_WRITER", "Content Writer"],
  ["CONTENT_ADMIN", "Content Admin"], ["SEO_MANAGER", "SEO Manager"], ["PRIVACY_OFFICER", "Privacy Officer"],
  ["CUSTOMER_SUPPORT", "Customer Support"], ["MARKETING_MANAGER", "Marketing Team"],
];

type TestProduct = { sku: string; name: string; cat: string; system: string; kind?: string; mrp: number; price: number; batches: [string, number, number][]; prescription?: boolean };
// batches: [batchNo, quantity, days until expiry]
const PRODUCTS: TestProduct[] = [
  { sku: "TEST-HB-001", name: "TEST Herbal Tea (staging sample)", cat: "herbal-products", system: "HERBAL", mrp: 250, price: 220, batches: [["TB-A", 40, 400]] },
  { sku: "TEST-AY-001", name: "TEST Ayurvedic Churna (staging sample)", cat: "ayurvedic-medicines", system: "AYURVEDA", mrp: 180, price: 160, batches: [["TB-B", 3, 300]] },
  { sku: "TEST-HO-001", name: "TEST Homoeopathic Dilution (staging sample)", cat: "homoeopathic-medicines", system: "HOMOEOPATHY", mrp: 120, price: 110, batches: [["TB-C1", 5, 20], ["TB-C2", 25, 600]] },
  { sku: "TEST-PC-001", name: "TEST Herbal Soap (staging sample)", cat: "personal-care", system: "HERBAL", mrp: 90, price: 80, batches: [["TB-D", 1, 365]] },
  { sku: "TEST-RX-001", name: "TEST Prescription-only Item (staging sample)", cat: "ayurvedic-medicines", system: "AYURVEDA", mrp: 300, price: 280, batches: [["TB-E", 10, 365]], prescription: true },
  { sku: "TEST-EQ-001", name: "TEST Walking Stick (staging sample)", cat: "", system: "OTHER", kind: "EQUIPMENT", mrp: 900, price: 750, batches: [["TB-F", 8, 3650]] },
];

async function main() {
  const hash = await bcrypt.hash(password, 12);
  for (const [role, name] of STAFF) {
    const email = `test-${role.toLowerCase().replace(/_/g, "-")}@example.com`;
    await db.user.upsert({ where: { email }, update: {}, create: { role, name: `TEST ${name}`, email, passwordHash: hash, emailVerifiedAt: new Date() } });
  }
  const customer = await db.user.upsert({
    where: { email: "test-customer@example.com" }, update: {},
    create: { role: "PATIENT", name: "TEST Customer", email: "test-customer@example.com", mobile: "9000000001", passwordHash: hash, emailVerifiedAt: new Date() },
  });
  // A customer account needs its registry entry (registration details only, no clinical record).
  await db.patient.upsert({
    where: { patientCode: "PAR-TEST01" }, update: {},
    create: { patientCode: "PAR-TEST01", userId: customer.id, firstName: "TEST", lastName: "Customer", mobile: "9000000001", email: "test-customer@example.com", city: "Bathinda", state: "Punjab" },
  });

  const equipmentCat = await db.category.findFirst({ where: { kind: "EQUIPMENT" }, orderBy: { sort: "asc" } });
  let products = 0;
  for (const p of PRODUCTS) {
    const cat = p.cat ? await db.category.findUnique({ where: { slug: p.cat } }) : equipmentCat;
    if (!cat) { console.warn(`seed-staging: category ${p.cat || "EQUIPMENT"} missing, ${p.sku} skipped`); continue; }
    const slug = p.sku.toLowerCase();
    const prod = await db.product.upsert({
      where: { sku: p.sku }, update: {},
      create: {
        sku: p.sku, slug, name: p.name, brand: "TEST", manufacturer: "TEST – not a real product", categoryId: cat.id, system: p.system,
        kind: p.kind ?? "NATURAL", status: "PUBLISHED", mrp: p.mrp, price: p.price, packSize: "1 unit",
        description: "Staging test item. Not a real product and not for sale.", requiresPrescription: !!p.prescription,
        regulatoryInfo: "TEST DATA – staging only",
      },
    });
    for (const [batchNo, quantity, days] of p.batches) {
      const existing = await db.productBatch.findUnique({ where: { productId_batchNo: { productId: prod.id, batchNo } } });
      if (existing) continue;
      const b = await db.productBatch.create({ data: { productId: prod.id, batchNo, mfgDate: ymd(-30), expiryDate: ymd(days), quantity } });
      await db.stockMovement.create({ data: { productId: prod.id, batchId: b.id, change: quantity, reason: "PURCHASE", refId: "staging-seed" } });
    }
    products++;
  }
  // Online payments on staging: India uses Razorpay (TEST keys only on staging) unless a provider was already chosen.
  await db.country.updateMany({ where: { code: "IN", paymentProvider: "" }, data: { paymentProvider: "RAZORPAY" } });
  await db.coupon.upsert({ where: { code: "TEST10" }, update: {}, create: { code: "TEST10", percentOff: 10, maxOff: 100, appliesTo: "STORE" } });
  console.log(`seed-staging: ${STAFF.length} TEST staff, 1 TEST customer, ${products} TEST products, coupon TEST10. Passwords: STAGING_TEST_PASSWORD.`);
}

main().finally(() => db.$disconnect());
