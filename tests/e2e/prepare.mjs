// Prepares an isolated database for the browser tests (never touches dev or production data).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve("tmp-e2e");
fs.rmSync(root, { recursive: true, force: true });
fs.mkdirSync(path.join(root, "mail"), { recursive: true });
fs.mkdirSync(path.join(root, "storage"), { recursive: true });
const url = `file:${path.join(root, "e2e.db").split(path.sep).join("/")}`;
process.env.DATABASE_URL = url;
execFileSync(process.execPath, ["node_modules/prisma/build/index.js", "db", "push", "--skip-generate"], { env: process.env, stdio: "pipe" });

const { PrismaClient } = await import("@prisma/client");
const db = new PrismaClient({ datasources: { db: { url } } });
const docUser = await db.user.create({ data: { role: "DOCTOR", name: "Dr Test", email: "dr.test@example.com" } });
const doctor = await db.doctor.create({ data: { userId: docUser.id, code: "DOC-E2E", slug: "dr-test", qualifications: "BHMS", specialisations: "Homoeopathy", systems: "HOMOEOPATHY", fee: 500, verified: true, status: "APPROVED", registrationNo: "HOM-E2E-1", registrationBody: "Test Board of Homoeopathy" } });
await db.practitionerLocation.create({ data: { doctorId: doctor.id, name: "Test Clinic", address: "1 Test Road", city: "Ahmedabad", pinCode: "380001" } });
// Open every day so the booking tests find slots whatever day they run.
await db.doctorAvailability.createMany({ data: [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({ doctorId: doctor.id, weekday, startTime: "09:00", endTime: "17:00" })) });

// An account from before email verification: no password, email never confirmed, with clinical data.
const legacy = await db.user.create({ data: { role: "PATIENT", name: "Legacy Patient", email: "legacy@example.com", mobile: "9811100001" } });
const lp = await db.patient.create({ data: { patientCode: "PAR-LEG001", userId: legacy.id, firstName: "Legacy", lastName: "Patient", mobile: "9811100001", email: "legacy@example.com", dob: "1980-01-01" } });
await db.appointment.create({ data: { ref: "APT-LEGACY1", doctorId: doctor.id, patientId: lp.id, system: "GENERAL", service: "INITIAL", mode: "IN_PERSON", date: "2030-01-15", time: "10:00", fee: 500, status: "CONFIRMED", mobileVerified: true } });

// An old account with no email at all: only clinic staff can restore access.
const noEmail = await db.user.create({ data: { role: "PATIENT", name: "No Email", mobile: "9811100003" } });
await db.patient.create({ data: { patientCode: "PAR-NOMAIL1", userId: noEmail.id, firstName: "No", lastName: "Email", mobile: "9811100003" } });
const bcrypt = (await import("bcryptjs")).default;
await db.user.create({ data: { role: "RECEPTIONIST", name: "Front Desk", email: "reception@example.com", passwordHash: await bcrypt.hash("reception test passphrase", 10) } });

// A clinic record (registered at reception) whose mobile someone else might try to claim.
await db.patient.create({ data: { patientCode: "PAR-CLINIC1", firstName: "Clinic", lastName: "Patient", mobile: "9811100002", email: "clinic.patient@example.com" } });

await db.$disconnect();

// Scope v1.2 and v1.3 fixtures: reference data, staff for the approval workflows, demo equipment and library, test products.
execFileSync(process.execPath, ["node_modules/tsx/dist/cli.mjs", "tests/e2e/seed-scope.ts"], { env: process.env, stdio: "inherit" });
console.log(`e2e database ready: ${url}`);
