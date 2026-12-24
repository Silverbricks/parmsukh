// Addendum AD phase 5 (support conversations, owner decision AD01, 23 Dec 2026): statuses, who may change them,
// attachments, retention with legal hold, references, and that the support code never reaches an AI provider.
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const r = await import("../../src/lib/support-rules.ts");
const { ROLE_PERMISSIONS, isLockedPermission } = await import("../../src/lib/rbac.ts");
const NOW = new Date("2026-12-23T10:00:00Z");
const days = (n: number) => new Date(NOW.getTime() - n * 864e5);

describe("AD P5 support conversations", () => {
  test("status changes: staff any, a member only closes; closed stays closed", () => {
    assert.ok(r.canSetStatus("STAFF", "OPEN", "IN_PROGRESS"));
    assert.ok(r.canSetStatus("STAFF", "RESOLVED", "OPEN"));
    assert.ok(!r.canSetStatus("STAFF", "CLOSED", "OPEN"));
    assert.ok(r.canSetStatus("MEMBER", "OPEN", "CLOSED"));
    assert.ok(!r.canSetStatus("MEMBER", "OPEN", "RESOLVED"));
    assert.ok(!r.canSetStatus("STAFF", "OPEN", "DELETED"));
    assert.ok(!r.canSetStatus("STAFF", "OPEN", "OPEN"));
  });

  test("after a reply: member reopens Resolved/Pending, staff moves Open to Pending, notes change nothing", () => {
    assert.equal(r.statusAfterReply("MEMBER", "RESOLVED", false), "OPEN");
    assert.equal(r.statusAfterReply("MEMBER", "PENDING", false), "OPEN");
    assert.equal(r.statusAfterReply("MEMBER", "IN_PROGRESS", false), "IN_PROGRESS");
    assert.equal(r.statusAfterReply("STAFF", "OPEN", false), "PENDING");
    assert.equal(r.statusAfterReply("STAFF", "OPEN", true), "OPEN");
  });

  test("replies: never to closed or deleted; members never write internal notes", () => {
    assert.ok(r.canReply({ status: "OPEN", deletedAt: null }, "MEMBER", false));
    assert.ok(!r.canReply({ status: "OPEN", deletedAt: null }, "MEMBER", true));
    assert.ok(r.canReply({ status: "OPEN", deletedAt: null }, "STAFF", true));
    assert.ok(!r.canReply({ status: "CLOSED", deletedAt: null }, "STAFF", false));
    assert.ok(!r.canReply({ status: "OPEN", deletedAt: NOW }, "STAFF", false));
  });

  test("attachments: images and PDF by content, at most 5 MB", () => {
    assert.equal(r.attachmentProblem(1000, "application/pdf"), null);
    assert.equal(r.attachmentProblem(1000, "image/png"), null);
    assert.equal(r.attachmentProblem(1000, null), "badType");
    assert.equal(r.attachmentProblem(1000, "text/html"), "badType");
    assert.equal(r.attachmentProblem(5 * 1024 * 1024 + 1, "image/png"), "tooLarge");
    assert.equal(r.attachmentProblem(0, "image/png"), "empty");
    assert.deepEqual(r.messageProblems({ subject: "Order question", body: "TEST hello", files: 0 }), []);
    assert.deepEqual(r.messageProblems({ subject: "x", body: "", files: 0 }), ["subject", "body"]);
    assert.deepEqual(r.messageProblems({ body: "", files: 1 }), []);
    assert.deepEqual(r.messageProblems({ body: "a".repeat(4001), files: 4 }), ["bodyLong", "tooManyFiles"]);
  });

  test("retention: 90 days by default, 30–3650 allowed; legal hold stops deletion", () => {
    assert.equal(r.parseRetention(undefined), 90);
    assert.equal(r.parseRetention("180"), 180);
    assert.equal(r.parseRetention("7"), 90);
    assert.ok(!r.validRetention("29") && r.validRetention("30") && r.validRetention("3650") && !r.validRetention("3651") && !r.validRetention("90.5"));
    const closed = { status: "CLOSED", closedAt: days(91), legalHold: false, deletedAt: null };
    assert.ok(r.dueForDeletion(closed, 90, NOW));
    assert.ok(!r.dueForDeletion({ ...closed, closedAt: days(89) }, 90, NOW));
    assert.ok(!r.dueForDeletion({ ...closed, legalHold: true }, 90, NOW), "legal hold");
    assert.ok(!r.dueForDeletion({ ...closed, status: "RESOLVED" }, 90, NOW), "only closed ones");
    assert.ok(!r.dueForDeletion({ ...closed, deletedAt: NOW }, 90, NOW));
    assert.equal(r.deletionDate({ ...closed, legalHold: true }, 90), null);
    assert.equal(r.deletionDate(closed, 90)!.getTime(), days(1).getTime());
  });

  test("references look like SUP-XXXXXXX without confusable letters", () => {
    for (let i = 0; i < 50; i++) assert.ok(r.isSupportRef(r.supportRef()));
    assert.ok(!r.isSupportRef("SUP-0000000") && !r.isSupportRef("MH-ABCDEFG"));
  });

  test("only the Super Admin and Customer Support open conversations; the permission is locked", () => {
    const holders = Object.entries(ROLE_PERMISSIONS).filter(([, p]) => (p as string[]).includes("support:manage")).map(([k]) => k).sort();
    assert.deepEqual(holders, ["CUSTOMER_SUPPORT", "SUPER_ADMIN"]);
    assert.ok(isLockedPermission("support:manage"), "no role can be given it in the editor");
    // Retention and legal hold: privacy case holders, who never see message content on that page.
    assert.ok((ROLE_PERMISSIONS.PRIVACY_OFFICER as string[]).includes("privacy:cases") && !(ROLE_PERMISSIONS.PRIVACY_OFFICER as string[]).includes("support:manage"));
  });

  test("AD-M9: the support code imports no AI provider", () => {
    for (const f of ["src/lib/support-rules.ts", "src/lib/support.ts", "src/app/actions/support.ts"]) {
      const src = fs.readFileSync(f, "utf8");
      assert.doesNotMatch(src, /from\s+["'][^"']*(\/ai|anthropic|openai|ai-)[^"']*["']/i, f);
      assert.doesNotMatch(src, /import\(["'][^"']*(\/ai|anthropic|openai)[^"']*["']\)/i, f);
    }
  });
});
