// Browser tests for the natural-healthcare scope (SRS v1.2): health guidance safety, the equipment store,
// sale blocking of prescription and unapproved products, the product and library approval workflows,
// country switches and mobile layouts. Runs against the production build and the isolated e2e database.
import { expect, test, type Page } from "@playwright/test";
import { submitStaffLogin } from "./staff";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve("tmp-e2e/e2e.db").split(path.sep).join("/")}` } } });
test.afterAll(() => db.$disconnect());

async function staffLogin(page: Page, email: string, role: string) {
  await page.context().clearCookies();
  await page.goto("/staff-login");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", `${role.toLowerCase()} test passphrase`);
  await submitStaffLogin(page, email, /\/admin/);
}
const STORE = () => ["store@example.com", "STORE_MANAGER"] as const;
const REVIEWER = () => ["reviewer@example.com", "CONTENT_REVIEWER"] as const;
const SUPER = () => ["super@example.com", "SUPER_ADMIN"] as const;

async function fillGuidance(page: Page, o: { concern: string; dob?: string; severity?: string; duration?: string }) {
  await page.goto("/health-guidance");
  await page.check("input[name=forWhom][value=SELF]");
  await page.fill("input[name=dob]", o.dob ?? "1985-03-10");
  await page.selectOption("select[name=concern]", o.concern);
  await page.check(`input[name=duration][value=${o.duration ?? "WEEKS_1_4"}]`);
  await page.check(`input[name=severity][value=${o.severity ?? "MILD"}]`);
}

test.describe("health guidance", () => {
  test("ticking a red flag shows the emergency number immediately and the result is an emergency", async ({ page }) => {
    await page.goto("/health-guidance");
    await expect(page.getByRole("note")).toContainText("Call your local emergency number"); // no number verified yet: never a guess
    await page.check("input[name=emergency][value=chest]");
    await expect(page.getByTestId("emergency-now")).toContainText("call your local emergency number");
    // Even with the rest of the form empty, a red flag still gets an emergency answer.
    await page.click("button:has-text('Show guidance')");
    const r = page.getByTestId("guidance-result");
    await expect(r).toHaveAttribute("data-outcome", "EMERGENCY");
    await expect(r).toContainText("Call your local emergency number");
    await expect(r).not.toContainText("General information");
  });

  test("free-text emergency words are caught", async ({ page }) => {
    await fillGuidance(page, { concern: "OTHER" });
    await page.fill("textarea[name=description]", "my father collapsed and is unresponsive");
    await page.click("button:has-text('Show guidance')");
    await expect(page.getByTestId("guidance-result")).toHaveAttribute("data-outcome", "EMERGENCY");
  });

  test("a mild concern gives general information with evidence labels, no doses, and nothing personal is stored", async ({ page }) => {
    const before = await db.guidanceSession.count();
    await fillGuidance(page, { concern: "SLEEP_STRESS" });
    await page.fill("textarea[name=description]", "PRIVATE-MARKER trouble sleeping");
    await page.click("button:has-text('Show guidance')");
    const r = page.getByTestId("guidance-result");
    await expect(r).toHaveAttribute("data-outcome", /INFORMATION|SEE_PRACTITIONER/);
    await expect(r).toContainText("Ashwagandha");
    await expect(r).toContainText("Limited evidence");
    await expect(r).toContainText("Find a practitioner");
    const text = await r.innerText();
    expect(text).not.toMatch(/\b\d+\s?(mg|ml|capsules?|tablets?)\b/i);
    expect(text).not.toMatch(/\bcure[sd]?\b/i);
    const rows = await db.guidanceSession.findMany({ orderBy: { createdAt: "desc" }, take: 1 });
    expect(await db.guidanceSession.count()).toBe(before + 1);
    expect(JSON.stringify(rows[0])).not.toContain("PRIVATE-MARKER");
    expect(rows[0].userId).toBeNull();
  });

  test("a child without guardian confirmation is not given guidance", async ({ page }) => {
    await fillGuidance(page, { concern: "DIGESTION", dob: "2018-06-01" });
    await page.click("button:has-text('Show guidance')");
    await expect(page.locator("form [role=alert]")).toContainText(/guardian/i);
    await expect(page.getByTestId("guidance-result")).toHaveCount(0);
  });

  test("severe symptoms send the person to a doctor, not to remedies", async ({ page }) => {
    await fillGuidance(page, { concern: "JOINT_MUSCLE", severity: "SEVERE" });
    await page.click("button:has-text('Show guidance')");
    const r = page.getByTestId("guidance-result");
    await expect(r).toHaveAttribute("data-outcome", /SEE_DOCTOR|URGENT/);
    await expect(r).not.toContainText("General information");
  });
});

test.describe("stores and sale blocking", () => {
  test("equipment store lists the eight allowed categories and the fit filters work", async ({ page }) => {
    await page.goto("/shop/health-equipment");
    for (const c of ["Walking Sticks", "Walking Frames", "Crutches", "Bathroom Aids", "Exercise Equipment", "Support Products", "Basic Wellness Devices", "Daily Living Aids"])
      await expect(page.locator("aside").getByRole("link", { name: c, exact: false }).first()).toBeVisible();
    await expect(page.getByText(/wheelchair/i).first()).toContainText("not sold here");
    await page.goto("/shop/walking-aids");
    await expect(page.getByText("Adjustable Aluminium Walking Stick")).toBeVisible();
    await expect(page.getByText("Folding Walking Stick with Ergonomic Handle")).toBeVisible();
    await page.check("input[name=foldable]");
    await page.click("button:has-text('Apply')");
    await expect(page).toHaveURL(/foldable=1/);
    await expect(page.getByText("Folding Walking Stick with Ergonomic Handle")).toBeVisible();
    await expect(page.getByText("Adjustable Aluminium Walking Stick")).toHaveCount(0);
    // Weight above every stick's capacity: nothing fits.
    await page.goto("/shop/walking-aids?weight=150");
    await expect(page.getByText("No equipment matches")).toBeVisible();
  });

  test("equipment product page shows the safety and specification details", async ({ page }) => {
    await page.goto("/shop/products/folding-walking-frame");
    await expect(page.getByTestId("equipment-safety")).toBeVisible();
    await expect(page.getByText("120 kg").first()).toBeVisible();
  });

  test("natural store shows published products only, never equipment, prescription or draft products", async ({ page }) => {
    await page.goto("/shop/natural-products");
    await expect(page.getByText("Published Herbal Capsules")).toBeVisible();
    await expect(page.getByText("Prescription Only Tablets")).toHaveCount(0);
    await expect(page.getByText("Draft Herbal Capsules")).toHaveCount(0);
    await expect(page.getByText("Adjustable Aluminium Walking Stick")).toHaveCount(0);
  });

  test("prescription and unapproved product pages are not found", async ({ page }) => {
    for (const slug of ["prescription-only-tablets", "draft-herbal", "approval-flow-herbal"]) {
      const res = await page.goto(`/shop/products/${slug}`);
      expect(res?.status(), slug).toBe(404);
    }
  });

  test("a prescription product placed in the cart by hand cannot be priced or bought", async ({ page }) => {
    const rx = await db.product.findUniqueOrThrow({ where: { sku: "E2E-RX" } });
    const ok = await db.product.findUniqueOrThrow({ where: { sku: "E2E-PUB" } });
    await page.goto("/");
    await page.evaluate(([a, b]) => localStorage.setItem("parmsukh_cart_v1", JSON.stringify([
      { productId: a.id, quantity: 1, name: a.name, price: 1, mrp: 1, slug: a.slug },
      { productId: b.id, quantity: 1, name: b.name, price: b.price, mrp: b.mrp, slug: b.slug },
    ])), [{ id: rx.id, name: rx.name, slug: rx.slug }, { id: ok.id, name: ok.name, slug: ok.slug, price: ok.price, mrp: ok.mrp }] as const);
    await page.goto("/cart");
    const rxRow = page.locator("div.flex-1", { hasText: "Prescription Only Tablets" });
    await expect(rxRow).toContainText("No longer available");
    // Only the sellable product is in the total (450 + 60 delivery or free shipping rule – check subtotal only).
    await expect(page.locator("aside")).toContainText("Subtotal₹450");
  });
});

test.describe("product approval workflow", () => {
  test("store manager submits, cannot approve; reviewer reviews, approves and publishes; product goes on sale", async ({ page }) => {
    const p = await db.product.findUniqueOrThrow({ where: { sku: "E2E-FLOW" } });
    await staffLogin(page, ...STORE());
    await page.goto(`/admin/products/${p.id}`);
    const wf = page.getByTestId("product-workflow");
    await expect(wf).toContainText("DRAFT");
    await expect(wf.getByRole("button", { name: "Approve" })).toHaveCount(0);
    await wf.getByRole("button", { name: /Submit for review/ }).click();
    await expect(wf).toContainText("SUBMITTED");
    await expect(wf.getByRole("button", { name: /Start review|Approve|Publish/ })).toHaveCount(0);

    await staffLogin(page, ...REVIEWER());
    await page.goto("/admin/approvals");
    await expect(page.getByText("Approval Flow Herbal Tea")).toBeVisible();
    await page.goto(`/admin/products/${p.id}`);
    await wf.getByRole("button", { name: /Start review/ }).click();
    await expect(wf).toContainText("UNDER REVIEW");
    await wf.locator("input[name=checked]").check();
    await wf.getByRole("button", { name: /^Approve/ }).click();
    await expect(wf).toContainText("APPROVED");
    expect((await page.goto("/shop/products/approval-flow-herbal"))?.status()).toBe(404); // approved is not yet on sale
    await page.goto(`/admin/products/${p.id}`);
    await wf.getByRole("button", { name: /Publish/ }).click();
    await expect(wf).toContainText("PUBLISHED");

    expect((await page.goto("/shop/products/approval-flow-herbal"))?.status()).toBe(200);
    const after = await db.product.findUniqueOrThrow({ where: { id: p.id } });
    expect(after.submittedById).not.toBe(after.reviewedById);
    const audit = await db.auditLog.count({ where: { entityId: p.id } });
    expect(audit).toBeGreaterThanOrEqual(4);
  });

  test("the person who submitted a product cannot approve it, even as super admin", async ({ page }) => {
    const p = await db.product.findUniqueOrThrow({ where: { sku: "E2E-DRAFT" } });
    await staffLogin(page, ...SUPER());
    await page.goto(`/admin/products/${p.id}`);
    const wf = page.getByTestId("product-workflow");
    await wf.getByRole("button", { name: /Submit for review/ }).click();
    await expect(wf).toContainText("SUBMITTED");
    await wf.getByRole("button", { name: /Start review/ }).click();
    await expect(wf).toContainText("UNDER REVIEW");
    const approve = wf.getByRole("button", { name: /^Approve/ });
    if (await approve.count()) {
      await wf.locator("input[name=checked]").check();
      await approve.click();
      await expect(page.getByText(/cannot approve/i)).toBeVisible();
    }
    expect((await db.product.findUniqueOrThrow({ where: { id: p.id } })).status).toBe("UNDER_REVIEW");
  });

  test("a store manager cannot open the review queue or country settings", async ({ page }) => {
    await staffLogin(page, ...STORE());
    for (const url of ["/admin/approvals", "/admin/countries", "/admin/library"]) {
      await page.goto(url);
      await expect(page.getByText(/Approval Flow|country-IN|Knowledge library/)).toHaveCount(0);
      await expect(page.getByTestId("country-IN")).toHaveCount(0);
    }
  });

  test("a prescription-only product can never be published", async ({ page }) => {
    const rx = await db.product.findUniqueOrThrow({ where: { sku: "E2E-RX" } });
    await db.product.update({ where: { id: rx.id }, data: { status: "DRAFT" } });
    await staffLogin(page, ...STORE());
    await page.goto(`/admin/products/${rx.id}`);
    const wf = page.getByTestId("product-workflow");
    await expect(wf).toContainText(/prescription/i);
    const submit = wf.getByRole("button", { name: /Submit for review/ });
    if (await submit.count()) { await submit.click(); await expect(page.getByText(/prescription/i).first()).toBeVisible(); }
    expect((await db.product.findUniqueOrThrow({ where: { id: rx.id } })).status).toBe("DRAFT");
  });
});

test.describe("knowledge library", () => {
  test("dose text is refused; the author cannot approve; a second reviewer publishes", async ({ page }) => {
    await staffLogin(page, ...SUPER());
    await page.goto("/admin/library/new");
    await page.selectOption("select[name=system]", "HERBAL");
    await page.fill("input[name=title]", "Peppermint");
    await page.fill("textarea[name=summary]", "Peppermint leaf is used as a tea for digestive comfort. Take two capsules daily for best results.");
    await page.fill("textarea[name=safety]", "May worsen heartburn. Avoid peppermint oil in young children.");
    await page.fill("textarea[name=contraindications]", "Young children: avoid peppermint oil.");
    await page.fill("textarea[name=interactions]", "Check with a pharmacist if you take other medicines.");
    await page.fill("textarea[name=sources]", "NCCIH: Peppermint Oil");
    await page.check("input[name=concerns][value=DIGESTION]");
    await page.click("button:has-text('Create draft')");
    await expect(page).toHaveURL(/\/admin\/library\/[a-z0-9]+$/);
    const wfl = page.getByTestId("entry-workflow");
    await expect(wfl).toContainText(/dose/i);

    await page.fill("textarea[name=summary]", "Peppermint leaf is used as a tea for digestive comfort. Small studies of peppermint oil suggest some benefit for bowel discomfort.");
    await page.click("button:has-text('Save draft')");
    await expect(wfl).not.toContainText(/dosing schedule/i);
    await wfl.getByRole("button", { name: "Submit for review" }).click();
    await expect(wfl).toContainText("Under review");
    await expect(wfl.getByRole("button", { name: "Approve", exact: true })).toHaveCount(0);
    await expect(wfl).toContainText("another reviewer must approve");
    expect((await page.goto("/knowledge/peppermint"))?.status()).toBe(404);

    const entry = await db.libraryEntry.findUniqueOrThrow({ where: { slug: "peppermint" } });
    await staffLogin(page, ...REVIEWER());
    await page.goto(`/admin/library/${entry.id}`);
    await page.getByTestId("entry-workflow").getByRole("button", { name: "Approve", exact: true }).click();
    await expect(page.getByTestId("entry-workflow")).toContainText("Approved");
    await page.getByTestId("entry-workflow").getByRole("button", { name: "Publish", exact: true }).click();
    await expect(page.getByTestId("entry-workflow")).toContainText("Published");
    await page.goto("/knowledge/peppermint");
    await expect(page.getByTestId("evidence")).toBeVisible();
    // Herbal Library SRS: contraindications and interactions shown separately; the clinical reviewer is named.
    await expect(page.getByTestId("entry-contraindications")).toContainText("Young children");
    await expect(page.getByTestId("entry-interactions")).toContainText("pharmacist");
    await expect(page.getByTestId("entry-reviewer")).toContainText("Content Reviewer");
    // A–Z directory on the herbal hub.
    await page.goto("/treatments/herbal-care");
    await expect(page.getByTestId("az-directory")).toBeVisible();
    await page.getByTestId("az-directory").getByRole("link", { name: "P", exact: true }).click();
    await expect(page).toHaveURL(/letter=P/);
    await expect(page.getByTestId("library-entries")).toContainText("Peppermint");
    await expect(page.getByTestId("library-entries")).not.toContainText("Turmeric");
  });

  test("homoeopathy entries can never be labelled as established evidence", async ({ page }) => {
    await staffLogin(page, ...REVIEWER());
    await page.goto("/admin/library/new");
    await page.selectOption("select[name=system]", "HOMOEOPATHY");
    await page.fill("input[name=title]", "Test Remedy");
    await page.fill("textarea[name=summary]", "A homoeopathic remedy described in classical materia medica for general use in practice.");
    await page.selectOption("select[name=evidenceLabel]", "ESTABLISHED");
    await page.fill("textarea[name=safety]", "Talk to a practitioner. Do not delay medical care.");
    await page.fill("textarea[name=sources]", "Classical materia medica");
    await page.check("input[name=concerns][value=GENERAL_WELLBEING]");
    await page.click("button:has-text('Create draft')");
    await expect(page.getByTestId("entry-workflow")).toContainText("cannot carry");
    await expect(page.getByTestId("entry-workflow").getByRole("button", { name: "Submit for review" })).toBeVisible();
    await page.getByTestId("entry-workflow").getByRole("button", { name: "Submit for review" }).click();
    await expect(page.getByTestId("entry-workflow")).toContainText("Draft");
  });

  test("public library shows published entries with evidence labels only", async ({ page }) => {
    await page.goto("/knowledge/health-library");
    await expect(page.getByRole("link", { name: /Ashwagandha/ }).first()).toBeVisible();
    await expect(page.getByText("Test Remedy")).toHaveCount(0);
    await page.goto("/knowledge/arnica-montana-homoeopathic");
    await expect(page.getByTestId("evidence")).toBeVisible();
    await expect(page.getByTestId("evidence")).not.toContainText("Established");
  });
});

test.describe("countries", () => {
  test("super admin sees launch countries; turning guidance off in India hides library content", async ({ page }) => {
    await staffLogin(page, ...SUPER());
    await page.goto("/admin/countries");
    for (const c of ["IN", "AU", "GB", "US", "CA"]) await expect(page.getByTestId(`country-${c}`)).toBeVisible();
    await expect(page.getByTestId("country-GB").locator("input[name=urgentNumber]")).toHaveValue("111");

    await db.country.update({ where: { code: "IN" }, data: { guidanceEnabled: false } });
    try {
      await fillGuidance(page, { concern: "SLEEP_STRESS" });
      await page.click("button:has-text('Show guidance')");
      const r = page.getByTestId("guidance-result");
      await expect(r).toContainText("not available in India");
      await expect(r).not.toContainText("Ashwagandha");
    } finally {
      await db.country.update({ where: { code: "IN" }, data: { guidanceEnabled: true } });
    }
  });
});

test.describe("excluded modules and navigation", () => {
  test("public navigation shows the natural-health menu and no prescription upload", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const nav = page.locator("header");
    const open = async (menu: string, links: string[]) => {
      await nav.getByRole("button", { name: menu }).click();
      for (const l of links) await expect(nav.getByRole("link", { name: l }).first()).toBeVisible();
    };
    await open("Health Hub", ["Health guidance"]);
    await open("Treatments", ["Homoeopathy", "Ayurveda"]);
    await open("Shop", ["All natural products", "Health equipment"]);
    await expect(page.getByText(/upload (a |your )?prescription/i)).toHaveCount(0);
  });
});

test.describe("mobile", () => {
  test.use({ viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true });
  for (const url of ["/", "/health-guidance", "/shop/health-equipment", "/shop", "/knowledge/health-library", "/shop/products/folding-walking-frame"]) {
    test(`no horizontal overflow on ${url}`, async ({ page }) => {
      const res = await page.goto(url);
      expect(res?.status()).toBe(200);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(1);
    });
  }
  test("the emergency alert is visible on a phone", async ({ page }) => {
    await page.goto("/health-guidance");
    await page.check("input[name=emergency][value=breathing]");
    await expect(page.getByTestId("emergency-now")).toBeInViewport();
  });
});
