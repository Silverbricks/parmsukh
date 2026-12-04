// Seeds the scope v1.2 fixtures for the browser tests (run by prepare.mjs through tsx). Isolated e2e database only.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { seedDemoV41, seedReferenceData } from "../../prisma/seed-v41";

const db = new PrismaClient({ datasources: { db: { url: process.env.DATABASE_URL! } } });
const staff = async (role: string, name: string, email: string) =>
  db.user.create({ data: { role, name, email, passwordHash: await bcrypt.hash(`${role.toLowerCase()} test passphrase`, 10) } });

async function main() {
await seedReferenceData(db);
const admin = await staff("SUPER_ADMIN", "Super Admin", "super@example.com");
const reviewer = await staff("CONTENT_REVIEWER", "Content Reviewer", "reviewer@example.com");
await staff("STORE_MANAGER", "Store Manager", "store@example.com");
await seedDemoV41(db, admin.id, reviewer.id);

const herbal = await db.category.create({ data: { slug: "herbal-supplements", name: "Herbal Supplements", kind: "NATURAL", sort: 1 } });
const base = {
  categoryId: herbal.id, system: "AYURVEDA", brand: "TestBrand", manufacturer: "Test Herbals Pvt Ltd", packSize: "60 capsules",
  mrp: 500, price: 450, ingredients: "Withania somnifera root extract", description: "Herbal supplement for the browser tests.",
  usage: "Read the label before use.", warnings: "Not for pregnant women. Keep out of reach of children.",
  regulatoryInfo: "AYUSH licence TEST-123", permittedClaims: "Traditionally used to support general wellbeing.",
};
const withStock = async (data: Record<string, unknown>) => {
  const p = await db.product.create({ data: data as never });
  const b = await db.productBatch.create({ data: { productId: p.id, batchNo: `B-${p.sku}`, mfgDate: "2026-01-01", expiryDate: "2029-01-01", quantity: 20 } });
  await db.stockMovement.create({ data: { productId: p.id, batchId: b.id, change: 20, reason: "PURCHASE" } });
  return p;
};
await withStock({ ...base, sku: "E2E-PUB", slug: "published-herbal", name: "Published Herbal Capsules", status: "PUBLISHED" });
await withStock({ ...base, sku: "E2E-RX", slug: "prescription-only-tablets", name: "Prescription Only Tablets", status: "PUBLISHED", requiresPrescription: true, restricted: true });
await withStock({ ...base, sku: "E2E-DRAFT", slug: "draft-herbal", name: "Draft Herbal Capsules", status: "DRAFT" });
await withStock({ ...base, sku: "E2E-FLOW", slug: "approval-flow-herbal", name: "Approval Flow Herbal Tea", status: "DRAFT", packSize: "100 g" });
}

main().finally(() => db.$disconnect()).catch((e) => { console.error(e); process.exit(1); });
