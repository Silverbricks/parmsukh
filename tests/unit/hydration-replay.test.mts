// D8 (22 Dec 2026): the React hydration-replay backport (ops/patches/react-hydration-replay.mjs).
import { test } from "node:test";
import assert from "node:assert/strict";
import { FILES, MARKER, patchSource, run } from "../../ops/patches/react-hydration-replay.mjs";

const PROD = `var hydrationParentFiber = null,
  nextHydratableInstance = null,
  isHydrating = !1;
function popToNextHostParent(fiber) {}
function replaySuspendedUnitOfWork(unitOfWork) {
  var next = unitOfWork;
  var current = next.alternate;
  switch (next.tag) {
    case 5:
      resetHooksOnUnwind(next);
    default:
      unwindInterruptedWork(current, next),
        (next = workInProgress =
          resetWorkInProgress(next, entangledRenderLanes)),
        (next = beginWork(current, next, entangledRenderLanes));
  }
}`;

test("the replay of a host element rewinds the hydration cursor to the element already claimed", () => {
  const r = patchSource(PROD);
  assert.equal(r.status, "applied");
  assert.ok(r.src.includes(MARKER));
  assert.match(r.src, /var rewindHydrationTo = isHydrating && null === current && 5 === next\.tag \? next\.stateNode : null;/);
  // The rewind happens after the unwind and before the element is begun again.
  const unwind = r.src.indexOf("unwindInterruptedWork(current, next)");
  const rewind = r.src.indexOf("rewindHydrationTo && (popToNextHostParent(next), (nextHydratableInstance = rewindHydrationTo))");
  const begin = r.src.indexOf("resetWorkInProgress(next");
  assert.ok(unwind > 0 && rewind > unwind && begin > rewind);
  // Applying it again changes nothing.
  assert.deepEqual(patchSource(r.src), { status: "patched", src: r.src });
});

test("code that does not look like the known React build is left alone and reported, so the build stops", () => {
  const changed = PROD.replace("resetHooksOnUnwind(next);", "resetHooksOnUnwindV2(next);");
  assert.deepEqual(patchSource(changed), { status: "unknown", src: changed });
  const noCursor = PROD.replace("nextHydratableInstance = null", "cursor = null");
  assert.equal(patchSource(noCursor).status, "unknown");
});

test("every browser build of the React bundled with Next carries the fix (applied by npm run build)", () => {
  const results = run({ write: false });
  assert.deepEqual(Object.keys(results), FILES);
  for (const [file, status] of Object.entries(results)) assert.equal(status, "patched", file);
});
