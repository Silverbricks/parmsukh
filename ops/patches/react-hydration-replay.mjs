// D8 root-cause fix (22 Dec 2026): backport of React's hydration-replay fix (facebook/react PR #35494, shipped in
// react-dom 19.3 / Next 16.2) into the React that Next 15 bundles (next/dist/compiled/react-dom).
//
// The bug: while a page hydrates, an element (e.g. the site header) can suspend for a moment because one of its client
// components is still downloading. When the download finishes React "replays" that element, but it does not rewind its
// hydration cursor, so the element tries to claim its own first child as itself, React reports error #418 and throws
// the server HTML away. Seen on about 1 in 10 page loads over a slow connection (staging, 22 Dec 2026), never in the
// development server. The fix: on replay, put the cursor back on the element that was already claimed.
//
// Runs before every build (package.json "build"). It changes nothing if the files are already patched, and it fails
// the build if a future Next ships different code here, so the backport is reviewed again (or dropped once Next
// bundles React 19.3+) instead of silently disappearing.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const MARKER = "PARMSUKH-D8 hydration replay rewind";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DIR = path.join(ROOT, "node_modules/next/dist/compiled/react-dom/cjs");
// The client builds the browser can load: production, development and the profiling builds.
export const FILES = ["react-dom-client.production.js", "react-dom-client.development.js", "react-dom-profiling.profiling.js", "react-dom-profiling.development.js"];

// `case 5: resetHooksOnUnwind(x); default: unwindInterruptedWork(current, x),` in replaySuspendedUnitOfWork / replayBeginWork.
const PATTERN = /case 5:\n(\s*)resetHooksOnUnwind\((\w+)\);\n(\s*)default:\n(\s*)unwindInterruptedWork\(current, \2\),\n(\s*)/;

export function patchSource(src) {
  if (src.includes(MARKER)) return { status: "patched", src };
  const m = src.match(PATTERN);
  const ok = m && src.match(new RegExp(PATTERN.source, "g")).length === 1 && /function popToNextHostParent\(/.test(src) && /\bnextHydratableInstance = null\b/.test(src) && /\bisHydrating = !1\b/.test(src);
  if (!ok) return { status: "unknown", src };
  const [all, i1, fiber, i3, i4, i5] = m;
  const out = `case 5:\n${i1}resetHooksOnUnwind(${fiber});\n${i3}default:\n`
    + `${i4}/* ${MARKER} (React #35494): an element claimed during hydration is claimed again on replay */\n`
    + `${i4}var rewindHydrationTo = isHydrating && null === current && 5 === ${fiber}.tag ? ${fiber}.stateNode : null;\n`
    + `${i4}unwindInterruptedWork(current, ${fiber}),\n`
    + `${i5}rewindHydrationTo && (popToNextHostParent(${fiber}), (nextHydratableInstance = rewindHydrationTo)),\n${i5}`;
  return { status: "applied", src: src.replace(all, out) };
}

export function run({ write = true } = {}) {
  const results = {};
  for (const f of FILES) {
    const file = path.join(DIR, f);
    if (!fs.existsSync(file)) { results[f] = "missing"; continue; }
    const r = patchSource(fs.readFileSync(file, "utf8"));
    if (r.status === "applied" && write) fs.writeFileSync(file, r.src);
    results[f] = r.status;
  }
  return results;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const results = run();
  const bad = Object.entries(results).filter(([, s]) => s === "unknown" || s === "missing");
  for (const [f, s] of Object.entries(results)) console.log(`react hydration replay fix: ${f}: ${s}`);
  if (bad.length) {
    console.error("react hydration replay fix: the bundled React has changed; review ops/patches/react-hydration-replay.mjs (drop it once Next bundles react-dom 19.3 or later).");
    process.exit(1);
  }
  // webpack's build cache keys node_modules by package version, so drop it once after patching or the old copy is reused.
  if (Object.values(results).includes("applied")) fs.rmSync(path.join(ROOT, ".next/cache/webpack"), { recursive: true, force: true });
}
