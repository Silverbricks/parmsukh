// Owner decisions of 13 Dec 2026, in the browser: configurable condition groups; the six-state clinical content
// workflow (changes requested, approval separate from publication); Verification Team requests evidence and escalates;
// patients see their treatment plan's status, reasons and history, read-only. Synthetic accounts and records only.
import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { staffLogin } from "./staff";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.describe.configure({ mode: "serial" });
test.afterAll(async () => { await db.$disconnect(); });

async function doctor(email: string, name: string, code: string, extra: Record<string, unknown>) {
  const u = await db.user.create({ data: { role: "DOCTOR", name, email, emailVerifiedAt: new Date(), passwordHash: await bcrypt.hash("doctor test passphrase", 10) } });
  return (await db.doctor.create({ data: {
    userId: u.id, code, slug: code.toLowerCase(), qualifications: "Test", specialisations: "", registrationNo: `REG-${code}`, registrationBody: "Test Council", fee: 500,
    registrationExpiry: "2099-12-31", category: "HERBAL", systems: "HERBAL", practiceType: "NATURAL", active: true, ...extra,
  } })).id;
}

test("condition groups are added, translated and switched off in admin, without code changes", async ({ page }) => {
  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto("/admin/conditions/groups");
  await expect(page.getByTestId("groups-GENERAL").locator("input[name=name]")).toHaveCount(10);
  await expect(page.getByTestId("groups-DIGESTIVE").locator("input[name=name]")).toHaveCount(8);
  await expect(page.getByTestId("groups-JOINTS").locator("input[name=name]")).toHaveCount(6);
  const add = page.getByTestId("new-group");
  await add.locator("select[name=category]").selectOption("SKIN_HAIR");
  await add.locator("input[name=name]").fill("Acne and spots");
  await add.locator("input[name=key]").fill("Bad Key");
  await add.getByRole("button", { name: "Add group" }).click();
  await expect(add).toContainText("lowercase letters");
  await add.locator("input[name=key]").fill("acne-and-spots");
  await add.locator("input[name=nameHi]").fill("मुँहासे");
  await add.getByRole("button", { name: "Add group" }).click();
  await expect(add).toContainText("Group saved.");
  const g = await db.conditionGroup.findUniqueOrThrow({ where: { category_key: { category: "SKIN_HAIR", key: "acne-and-spots" } } });
  expect(g.nameHi).toBe("मुँहासे");
  await page.goto("/admin/conditions/new");
  await expect(page.locator("select[name=subgroup] option[value=acne-and-spots]")).toHaveCount(1);
  // Switched off: no longer offered for new pages.
  await page.goto("/admin/conditions/groups");
  const row = page.getByTestId("groups-SKIN_HAIR").locator("form").first();
  await row.locator("input[name=active]").uncheck();
  await row.getByRole("button", { name: "Save" }).click();
  await expect(row).toContainText("Group saved.");
  await page.goto("/admin/conditions/new");
  await expect(page.locator("select[name=subgroup] option[value=acne-and-spots]")).toHaveCount(0);
  expect(await db.auditLog.count({ where: { action: { in: ["CONDITION_GROUP_CREATED", "CONDITION_GROUP_UPDATED"] } } })).toBeGreaterThanOrEqual(2);
});

test("clinical content: reviewer requests changes, author revises, reviewer approves, then publishes", async ({ page }) => {
  const author = await db.user.findUniqueOrThrow({ where: { email: "super@example.com" } });
  const c = await db.healthCondition.create({ data: {
    slug: "workflow-test-indigestion", name: "Workflow Test Indigestion", category: "DIGESTIVE", subgroup: "stomach",
    summary: "Indigestion is discomfort in the upper tummy, often with burning or bloating after meals.", causes: "Large meals.", symptoms: "Burning after eating.",
    selfCare: "Smaller meals.", seekHelp: "If it lasts more than a few weeks.", emergencySigns: "Vomiting blood.", sources: "A source", status: "IN_REVIEW", authorId: author.id, submittedAt: new Date(),
  } });
  await staffLogin(page, "reviewer@example.com", "CONTENT_REVIEWER", /\/admin/);
  await page.goto("/admin/approvals");
  await expect(page.getByTestId("content-queue")).toContainText("Workflow Test Indigestion");
  await page.goto(`/admin/conditions/${c.id}`);
  const wf = page.getByTestId("condition-workflow");
  const ask = wf.locator("form", { has: page.getByRole("button", { name: "Request changes" }) });
  await ask.locator("textarea[name=note]").fill("Add who is more likely to be affected.");
  await ask.getByRole("button", { name: "Request changes" }).click();
  await expect(wf).toContainText("Changes requested");
  // The author is told (in the app and by email): title and reviewer only, never the note.
  const toAuthor = await db.notification.findMany({ where: { userId: author.id, subject: "Review decision on your content", message: { contains: "Workflow Test Indigestion" } } });
  expect(toAuthor.map((n) => n.channel).sort()).toEqual(["EMAIL", "IN_APP"]);
  expect(toAuthor[0].message).toContain("Workflow Test Indigestion");
  expect(toAuthor[0].message).not.toContain("more likely to be affected");

  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto(`/admin/conditions/${c.id}`);
  await page.locator("textarea[name=riskFactors]").fill("More common in adults who smoke.");
  await page.locator("textarea[name=ayurvedaInfo]").fill("Classical texts describe it as weak digestive fire; this is traditional use, not proof.");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText("Draft saved")).toBeVisible();
  await page.getByTestId("condition-workflow").getByRole("button", { name: "Submit for review" }).click();
  await expect(page.getByTestId("condition-workflow")).toContainText("Under review");
  await expect(page.getByTestId("condition-workflow").getByRole("button", { name: "Approve", exact: true })).toHaveCount(0); // own work
  const reviewer = await db.user.findUniqueOrThrow({ where: { email: "reviewer@example.com" } });
  expect(await db.notification.count({ where: { userId: reviewer.id, channel: "IN_APP", subject: "Content waiting for clinical review", message: { contains: "Workflow Test Indigestion" } } })).toBe(1);
  expect(await db.notification.count({ where: { userId: author.id, subject: "Content waiting for clinical review", message: { contains: "Workflow Test Indigestion" } } })).toBe(0); // not told about their own submission

  await staffLogin(page, "reviewer@example.com", "CONTENT_REVIEWER", /\/admin/);
  await page.goto(`/admin/conditions/${c.id}`);
  await page.getByTestId("condition-workflow").getByRole("button", { name: "Approve", exact: true }).click();
  await expect(page.getByTestId("condition-workflow")).toContainText("Approved");
  expect((await page.goto(`/conditions/${c.slug}`))?.status()).toBe(404); // approved is not yet public
  await page.goto(`/admin/conditions/${c.id}`);
  await page.getByTestId("condition-workflow").getByRole("button", { name: "Publish", exact: true }).click();
  await expect(page.getByTestId("condition-workflow")).toContainText("Published");
  await db.anatomyPage.create({ data: { kind: "PART", slug: "workflow-test-stomach", system: "digestive", title: "Workflow Test Stomach", status: "PUBLISHED", relatedConditions: `${c.slug},another-condition` } });
  await page.goto(`/conditions/${c.slug}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Workflow Test Indigestion");
  await expect(page.getByTestId("condition-ayurveda")).toContainText("weak digestive fire");
  await expect(page.getByTestId("condition-homoeopathy")).toHaveCount(0);
  await expect(page.getByTestId("condition-anatomy").getByRole("link", { name: "Workflow Test Stomach" })).toHaveAttribute("href", "/anatomy/organs/workflow-test-stomach");
  const after = await db.healthCondition.findUniqueOrThrow({ where: { id: c.id } });
  expect(after.reviewerId).not.toBe(after.authorId);
  expect(after.publishedAt).not.toBeNull();
  expect(await db.auditLog.count({ where: { entityId: c.id, action: { in: ["CONDITION_REJECT", "CONDITION_APPROVE", "CONDITION_PUBLISH"] } } })).toBe(3);
  // Approval history on the admin page: reviewer identity, role, time, status change and the reviewer's note.
  await page.goto(`/admin/conditions/${c.id}`);
  const hist = page.getByTestId("content-history");
  await expect(hist).toContainText("Condition Approve");
  await expect(hist).toContainText("Content Reviewer (Clinical / Content Reviewer)");
  await expect(hist).toContainText("Add who is more likely to be affected.");
});

test("Verification Team asks for more evidence and escalates; only a senior admin decides an escalated application", async ({ page }) => {
  const id = await doctor("escalate.doc@example.com", "Escalation Testdoctor", "DOC-ESC1", { status: "SUBMITTED", verified: false, submittedAt: new Date() });
  await db.practitionerDocument.create({ data: { doctorId: id, kind: "QUALIFICATION", title: "Degree certificate", fileName: "degree.pdf", storedName: "missing-test-file.pdf", mimeType: "application/pdf", sizeBytes: 10 } });
  await staffLogin(page, "verify@example.com", "VERIFICATION_TEAM", /\/admin/);
  await page.goto(`/admin/practitioners/${id}?tab=documents`);
  const doc = page.getByTestId("doc-QUALIFICATION");
  await doc.locator("select[name=status]").selectOption("MORE_INFO");
  await doc.getByRole("button", { name: "Save review" }).click();
  await expect(doc).toContainText("Add a note"); // a note is required
  await doc.locator("input[name=note]").fill("Please upload the final-year mark sheet.");
  await doc.getByRole("button", { name: "Save review" }).click();
  await expect(doc).toContainText("More evidence requested");
  // The words above are also the chosen option's label, so wait for the save itself rather than read too early.
  await expect.poll(async () => (await db.practitionerDocument.findFirstOrThrow({ where: { doctorId: id } })).status).toBe("MORE_INFO");

  await page.goto(`/admin/practitioners/${id}`);
  const review = page.getByTestId("practitioner-review");
  await expect(review.getByRole("button", { name: "Suspend" })).toHaveCount(0);
  const esc = review.locator("form", { has: page.getByRole("button", { name: "Escalate to a senior admin" }) });
  await esc.locator("textarea[name=note]").fill("Registration council not recognised by our team.");
  await esc.getByRole("button", { name: "Escalate to a senior admin" }).click();
  await expect(page.getByTestId("escalated")).toBeVisible();
  await expect(review.getByRole("button", { name: /Approve/ })).toHaveCount(0);
  const d = await db.doctor.findUniqueOrThrow({ where: { id } });
  expect(d.verificationEscalated).toBe(true);
  expect(d.status).toBe("SUBMITTED");
  await page.goto(`/admin/practitioners/${id}?tab=history`);
  await expect(page.getByTestId("verification-history")).toContainText("Escalated to a senior admin");
  await expect(page.getByTestId("verification-history")).toContainText("More evidence requested");

  await staffLogin(page, "super@example.com", "SUPER_ADMIN", /\/admin/);
  await page.goto(`/admin/practitioners/${id}`);
  await expect(page.getByTestId("escalated")).toBeVisible();
  await expect(page.getByTestId("practitioner-review").getByRole("button", { name: /Approve/ })).toHaveCount(1);
});

async function patientLogin(page: Page, email: string, password: string) {
  await page.context().clearCookies();
  await page.goto("/login");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", password);
  await page.click("button:has-text('Log in')");
  await expect(page).toHaveURL(/\/account/);
}

test("treatment plan: practitioner pauses and replaces it; the patient sees status, reasons and history, read-only", async ({ page }) => {
  const P = { email: "plan.patient@example.com", password: "plan patient passphrase 7" };
  const u = await db.user.create({ data: { role: "PATIENT", name: "Planview Testpatient", email: P.email, mobile: "9855500091", emailVerifiedAt: new Date(), passwordHash: await bcrypt.hash(P.password, 10) } });
  const patientId = (await db.patient.create({ data: { patientCode: "PAR-PLN001", userId: u.id, firstName: "Planview", lastName: "Testpatient", mobile: "9855500091", email: P.email } })).id;
  const doctorId = await doctor("plan.doc@example.com", "Dr Planview Herbal", "DOC-PLN1", { status: "APPROVED", verified: true, clinicalPermissions: "TREATMENT_PLAN,VIEW_PATIENTS,CASE_HISTORY" });
  const admin = await db.user.findFirstOrThrow({ where: { email: "super@example.com" } });
  await db.patientCareAssignment.create({ data: { patientId, doctorId, assignedById: admin.id } });
  await db.consent.create({ data: { patientId, type: "TREATMENT", granted: true, source: "TEST", version: "2026-12-13" } });

  await staffLogin(page, "plan.doc@example.com", "DOCTOR", /\/practitioner/);
  const plans = () => page.goto(`/practitioner/patients/${patientId}?tab=plans`);
  await plans();
  const form = page.getByTestId("plan-form");
  await form.locator("textarea[name=goals]").fill("Better sleep within six weeks");
  await form.locator("input[name=reviewDate]").fill("2099-02-01");
  await form.getByRole("button", { name: "Save plan" }).click();
  await expect(page.getByTestId("plan-v1")).toContainText("Better sleep");
  await form.locator("textarea[name=goals]").fill("Better sleep and less evening screen time");
  await form.getByLabel(/Reason for the change/).fill("Added a screen-time goal after review");
  await form.getByRole("button", { name: "Save plan" }).click();
  await expect(page.getByTestId("plan-v2")).toContainText("screen time");
  const st = page.getByTestId("plan-status-form");
  await st.locator("summary").click();
  await st.locator("select[name=to]").selectOption("PAUSED");
  await st.getByRole("button", { name: "Change plan status" }).click();
  await expect(st).toContainText("reason"); // a reason is required to pause
  await st.locator("input[name=reason]").fill("Travelling for two weeks");
  await st.getByRole("button", { name: "Change plan status" }).click();
  await expect(page.getByTestId("plan-v2")).toContainText("Paused");
  const plan = await db.treatmentPlan.findFirstOrThrow({ where: { patientId, version: 2 } });
  expect(plan.status).toBe("PAUSED");
  expect(plan.statusReasonEnc).not.toContain("Travelling");
  expect(await db.auditLog.count({ where: { entityId: patientId, action: "CLINICAL_PLAN_STATUS" } })).toBe(1);
  // The patient is told each time (saved, changed, paused), in the app and by email, without any clinical detail.
  const told = await db.notification.findMany({ where: { OR: [{ userId: u.id }, { email: P.email }], subject: "Your treatment plan was updated" } });
  expect(told.filter((n) => n.channel === "IN_APP")).toHaveLength(3);
  expect(told.filter((n) => n.channel === "EMAIL")).toHaveLength(3);
  for (const n of told) { expect(n.message).toContain("Dr Planview Herbal"); expect(n.message).not.toMatch(/sleep|screen|Travelling|Paused/i); }

  await patientLogin(page, P.email, P.password);
  await page.goto("/account/care");
  const mine = page.getByTestId("my-plan");
  const cur = mine.getByTestId("plan-current");
  await expect(cur).toContainText("Paused");
  await expect(cur).toContainText("Dr Planview Herbal");
  await expect(cur).toContainText("screen time");
  await expect(cur).toContainText("Travelling for two weeks");
  await expect(cur.getByTestId("plan-review-date")).toBeVisible();
  await cur.getByTestId("plan-changes").locator("summary").click();
  await expect(cur.getByTestId("plan-changes")).toContainText("Added a screen-time goal");
  await expect(mine.locator("form, input, textarea, button")).toHaveCount(0); // read-only for the patient
  // The patient cannot reach the practitioner's plan actions.
  const r = await page.goto(`/practitioner/patients/${patientId}?tab=plans`);
  await expect(page).not.toHaveURL(/\/practitioner\/patients\//);
  expect(r?.status()).toBeLessThan(500);

  // Completed: moves to the patient's previous plans.
  await staffLogin(page, "plan.doc@example.com", "DOCTOR", /\/practitioner/);
  await plans();
  await page.getByTestId("plan-status-form").locator("summary").click();
  await page.getByTestId("plan-status-form").locator("select[name=to]").selectOption("COMPLETED");
  await page.getByTestId("plan-status-form").locator("input[name=reason]").fill("Goals reached at review");
  await page.getByTestId("plan-status-form").getByRole("button", { name: "Change plan status" }).click();
  await expect(page.getByTestId("plan-v2")).toContainText("Completed");
  await patientLogin(page, P.email, P.password);
  await page.goto("/account/care");
  await expect(page.getByTestId("plan-current")).toHaveCount(0);
  await page.getByTestId("plan-history").locator("> summary").click();
  await expect(page.getByTestId("plan-previous")).toContainText("Completed");
  await expect(page.getByTestId("plan-previous")).toContainText("Goals reached at review");
});
