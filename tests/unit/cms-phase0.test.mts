import { test } from "node:test";
import assert from "node:assert/strict";
// CMS Phase 0 (owner-approved plan, 15 Dec 2026): roles that separate writing, approving and publishing; saved previous
// versions; and the email delivery log that never stores an address.
const { ROLE_PERMISSIONS, can, canEditItem, canManageRole } = await import("../../src/lib/rbac.ts");
const L = await import("../../src/lib/library.ts");
const K = await import("../../src/lib/knowledge.ts");
const RF = await import("../../src/lib/revision-fields.ts");

test("writers draft, reviewers approve, administrators publish", () => {
  const actor = (role: string, uid = "x") => ({ uid, can: (p: string) => can(role as never, p as never) });
  const own = (status: string) => ({ status, authorId: "x" }), others = (status: string) => ({ status, authorId: "someone-else" });
  // Content Writer: drafts and submits their own work; never approves or publishes; cannot change live site parts.
  assert.equal(K.knowledgeActionProblem("SUBMIT", own("DRAFT"), actor("CONTENT_WRITER")), null);
  assert.equal(K.knowledgeActionProblem("APPROVE", others("IN_REVIEW"), actor("CONTENT_WRITER")), "reviewerOnly");
  assert.equal(K.knowledgeActionProblem("PUBLISH", own("APPROVED"), actor("CONTENT_WRITER")), "publisherOnly");
  assert.ok(!can("CONTENT_WRITER", "site:manage") && !can("CONTENT_WRITER", "translations:edit"));
  // Content Administrator: publishes approved content and manages site parts, but gives no clinical approval.
  assert.equal(K.knowledgeActionProblem("PUBLISH", others("APPROVED"), actor("CONTENT_ADMIN")), null);
  assert.equal(K.knowledgeActionProblem("APPROVE", others("IN_REVIEW"), actor("CONTENT_ADMIN")), "reviewerOnly");
  assert.ok(can("CONTENT_ADMIN", "site:manage"));
  // SEO Manager: addresses and SEO only.
  assert.deepEqual([...ROLE_PERMISSIONS.SEO_MANAGER].sort(), ["admin:access", "reports:view", "seo:manage", "urls:manage"]);
  assert.ok(!can("SEO_MANAGER", "content:edit"));
  // Existing roles keep what they could do before the split.
  for (const r of ["SUPER_ADMIN", "DOCTOR_ADMIN", "CONTENT_REVIEWER"] as const) {
    assert.ok(can(r, "content:review") && can(r, "content:publish") && can(r, "site:manage") && can(r, "content:editAll"), r);
  }
  assert.ok(can("PLATFORM_ADMIN", "site:manage") && !can("PLATFORM_ADMIN", "content:publish") && !can("PLATFORM_ADMIN", "content:review"));
  // Nobody below Super Admin can create an account with rights they do not hold.
  assert.ok(canManageRole("PLATFORM_ADMIN", "CONTENT_WRITER") && canManageRole("PLATFORM_ADMIN", "SEO_MANAGER"));
  assert.equal(canManageRole("PLATFORM_ADMIN", "CONTENT_ADMIN"), false);
});

test("permission matrix (owner check, 16 Dec): who may create, edit, approve, publish and change site parts", () => {
  // Rows: create, edit anyone's, approve, publish, SEO, banners, categories/groups.
  const row = (r: string) => ["content:edit", "content:editAll", "content:review", "content:publish", "seo:manage", "site:manage"].map((p) => can(r as never, p as never));
  assert.deepEqual(row("CONTENT_WRITER"), [true, false, false, false, false, false]); // own work only
  assert.deepEqual(row("CONTENT_ADMIN"), [true, true, false, true, false, true]); // approval stays a clinical sign-off
  assert.deepEqual(row("SEO_MANAGER"), [false, false, false, false, true, false]);
  assert.deepEqual(row("SUPER_ADMIN"), [true, true, true, true, true, true]);
  assert.deepEqual([...ROLE_PERMISSIONS.SUPER_ADMIN].sort(), [...new Set(Object.values(ROLE_PERMISSIONS).flat())].filter((p) => !["doctor:panel", "patient:portal"].includes(p)).sort(), "Super Admin holds every staff permission");
  // Writers edit only their own drafts.
  assert.ok(canEditItem("CONTENT_WRITER", "x", "x"));
  assert.ok(!canEditItem("CONTENT_WRITER", "x", "someone-else") && !canEditItem("CONTENT_WRITER", "x", null));
  assert.ok(canEditItem("CONTENT_ADMIN", "x", "someone-else") && canEditItem("SUPER_ADMIN", "x", null));
  assert.ok(!canEditItem("SEO_MANAGER", "x", "x"));
});

test("live content: only a publisher takes it off the site; writers move only their own work", () => {
  const actor = (role: string) => ({ uid: "x", can: (p: string) => can(role as never, p as never) });
  const pub = { status: "PUBLISHED", authorId: "x" };
  for (const a of ["ARCHIVE", "REVISE"] as const) {
    assert.equal(K.knowledgeActionProblem(a, pub, actor("CONTENT_WRITER")), "publisherOnly", a);
    assert.equal(K.knowledgeActionProblem(a, pub, actor("PLATFORM_ADMIN")), "publisherOnly", a);
    assert.equal(K.knowledgeActionProblem(a, pub, actor("CONTENT_ADMIN")), null, a);
  }
  assert.deepEqual(K.allowedKnowledgeActions(pub, actor("CONTENT_WRITER")), []);
  assert.equal(K.knowledgeActionProblem("SUBMIT", { status: "DRAFT", authorId: "other" }, actor("CONTENT_WRITER")), "notYours");
  assert.equal(K.knowledgeActionProblem("SUBMIT", { status: "DRAFT", authorId: null }, actor("CONTENT_WRITER")), "notYours");
  assert.equal(K.knowledgeActionProblem("SUBMIT", { status: "DRAFT", authorId: "other" }, actor("CONTENT_ADMIN")), null);
  assert.deepEqual(K.allowedKnowledgeActions({ status: "APPROVED", authorId: "x" }, actor("CONTENT_WRITER")), ["ARCHIVE", "REVISE"]);
  // Library and condition pages follow the same rule.
  const libActor = (role: string) => ({ id: "x", perms: (p: string) => can(role as never, p as never) });
  assert.equal(L.checkEntryAction("SUBMIT", { status: "DRAFT", authorId: "other" }, libActor("CONTENT_WRITER"), []), "You can only change content you wrote.");
  assert.equal(L.checkEntryAction("SUBMIT", { status: "DRAFT", authorId: "x" }, libActor("CONTENT_WRITER"), []), null);
  assert.match(String(L.checkEntryAction("WITHDRAW", { status: "PUBLISHED", authorId: "x" }, libActor("CONTENT_WRITER"), [])), /permission/);
});

test("previous versions keep only the editable text and show what changed", () => {
  const row = { id: "a1", title: "Old", summary: "S", body: "B", seoTitle: "T", seoDescription: "D", references: "R", imageAlt: "", facts: "", related: "x,y", sort: 3, status: "DRAFT", authorId: "u", categoryId: "c1", slug: "s" };
  const saved = RF.pickRevision("KnowledgeArticle", row);
  assert.equal(saved.title, "Old");
  assert.equal(saved.sort, 3);
  assert.ok(!("categoryId" in saved) && !("slug" in saved) && !("status" in saved), "a restore never moves or republishes anything");
  const now = RF.pickRevision("KnowledgeArticle", { ...row, title: "New", body: "B2" });
  assert.deepEqual(RF.changedFields("KnowledgeArticle", saved, now), ["title", "body"]);
  assert.deepEqual(RF.parseRevision("KnowledgeArticle", JSON.stringify({ ...saved, evil: "x" })), saved);
  assert.equal(RF.parseRevision("KnowledgeFaq", "not json").question, "");
  assert.ok(RF.isRevisionEntity("KnowledgeFaq") && !RF.isRevisionEntity("User"));
});

test("the email log stores a masked address and a keyed hash, never the address", async () => {
  process.env.AUTH_SECRET ??= "test-secret-test-secret-test-secret-1234";
  const E = await import("../../src/lib/email.ts");
  assert.equal(E.maskEmail("person@example.com"), "pe***@example.com");
  const h = E.emailHash(" Person@Example.com ");
  assert.equal(h, E.emailHash("person@example.com"), "case and spaces do not matter");
  assert.match(h, /^[0-9a-f]{32}$/);
  assert.ok(!h.includes("person"));
  assert.notEqual(h, E.emailHash("other@example.com"));
});
