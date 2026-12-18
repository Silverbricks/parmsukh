// Seeds the scope v1.2 and v1.3 fixtures for the browser tests (run by prepare.mjs through tsx). Isolated e2e database only.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { seedDemoV41, seedReferenceData } from "../../prisma/seed-v41";
import { seedDemoHealthHub } from "../../prisma/seed-health-hub";
import { seedKnowledge } from "../../prisma/seed-knowledge";

const db = new PrismaClient({ datasources: { db: { url: process.env.DATABASE_URL! } } });
const staff = async (role: string, name: string, email: string) =>
  db.user.create({ data: { role, name, email, passwordHash: await bcrypt.hash(`${role.toLowerCase()} test passphrase`, 10) } });

async function main() {
await seedReferenceData(db);
const admin = await staff("SUPER_ADMIN", "Super Admin", "super@example.com");
const reviewer = await staff("CONTENT_REVIEWER", "Content Reviewer", "reviewer@example.com");
await staff("STORE_MANAGER", "Store Manager", "store@example.com");
await staff("ENQUIRY_COORDINATOR", "Enquiry Coordinator", "coordinator@example.com");
await staff("VERIFICATION_TEAM", "Verification Officer", "verify@example.com");
await staff("PLATFORM_ADMIN", "Platform Admin", "platform@example.com");
await staff("CONTENT_WRITER", "Content Writer", "writer@example.com");
await staff("CONTENT_ADMIN", "Content Administrator", "contentadmin@example.com");
await staff("SEO_MANAGER", "SEO Manager", "seo@example.com");
await staff("PRIVACY_OFFICER", "Privacy Officer", "privacy@example.com");
await staff("CUSTOMER_SUPPORT", "Customer Support", "support@example.com");
await staff("MARKETING_MANAGER", "Marketing Team", "marketing@example.com");
await seedDemoV41(db, admin.id, reviewer.id);
await seedKnowledge(db, { publish: true, reviewerId: reviewer.id, reviewerName: reviewer.name });
await seedDemoHealthHub(db, admin.id, reviewer.id);
// Demo and test databases: all languages switched on (production starts with Hindi and Punjabi off).
for (const code of ["en", "hi", "pa"]) await db.language.upsert({ where: { code }, update: { active: true }, create: { code, active: true } });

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

// SRS v1.3: a verified physiotherapist who accepts or declines each request, a practitioner still waiting for
// verification (never listed or bookable), and a verified patient with a family member.
const practitioner = async (o: { email: string; name: string; code: string; slug: string; practiceType: string; systems: string; status: string; verified: boolean; bookingMode: string }) => {
  const u = await db.user.create({ data: { role: "DOCTOR", name: o.name, email: o.email, emailVerifiedAt: new Date(), passwordHash: await bcrypt.hash("doctor test passphrase", 10) } });
  const d = await db.doctor.create({ data: {
    userId: u.id, code: o.code, slug: o.slug, practiceType: o.practiceType, systems: o.systems, status: o.status, verified: o.verified, bookingMode: o.bookingMode,
    qualifications: o.practiceType === "PHYSIOTHERAPY" ? "BPT" : "BAMS", specialisations: "Back care", registrationNo: `REG-${o.code}`, registrationBody: "Test Council", fee: 600,
  } });
  await db.practitionerLocation.create({ data: { doctorId: d.id, name: `${o.name} Clinic`, address: "2 Test Road", city: "Ahmedabad", pinCode: "380002" } });
  await db.doctorAvailability.createMany({ data: [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({ doctorId: d.id, weekday, startTime: "09:00", endTime: "17:00" })) });
  return d;
};
await practitioner({ email: "physio@example.com", name: "Physio Tester", code: "DOC-PHY", slug: "physio-tester", practiceType: "PHYSIOTHERAPY", systems: "PHYSIOTHERAPY", status: "APPROVED", verified: true, bookingMode: "REQUEST" });
await practitioner({ email: "pending@example.com", name: "Pending Practitioner", code: "DOC-PEN", slug: "pending-practitioner", practiceType: "NATURAL", systems: "AYURVEDA", status: "SUBMITTED", verified: false, bookingMode: "INSTANT" });

const pu = await db.user.create({ data: { role: "PATIENT", name: "Booking Patient", email: "booker@example.com", mobile: "9833300001", emailVerifiedAt: new Date(), passwordHash: await bcrypt.hash("booking patient passphrase", 10) } });
const patient = await db.patient.create({ data: { patientCode: "PAR-BOOK01", userId: pu.id, firstName: "Booking", lastName: "Patient", mobile: "9833300001", email: "booker@example.com", dob: "1985-01-01" } });
await db.familyMember.create({ data: { patientId: patient.id, firstName: "Kiran", lastName: "Patient", dob: "2015-06-01", relationship: "CHILD" } });
}

main().finally(() => db.$disconnect()).catch((e) => { console.error(e); process.exit(1); });
