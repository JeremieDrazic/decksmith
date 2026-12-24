// Effects ratchet (#143 §3). Keeps two invariants about React effects, together:
//
//   1. Location — every `useEffect` / `useLayoutEffect` call lives in a named `use-*` hook
//      (a file under a `use-*/` directory). A component reaching for an effect has to turn it
//      into a hook first, so every effect has a name, a test and a home. See the decision
//      ladder in apps/docs/agents/coding-rules.md.
//
//   2. Budget — the total number of effects is frozen at EFFECT_BUDGET. It may only move by a
//      deliberate PR that adds or removes an effect and updates the number in the same PR
//      (never up silently). A PR that adds one says, in its Learned section, why the steps
//      before an effect (render, derived value, event handler) did not work.
//
// Why a script and not an oxlint rule: `no-restricted-imports` on `useEffect` also flags
// `import * as React` (the namespace could expose it), which web-ui uses pervasively for
// `forwardRef` — too many false positives to be usable. Matching the call site is precise,
// and it also catches `React.useEffect(...)`.

import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const REPO_ROOT = process.cwd();
const SCANNED = ['apps/web/src', 'packages/web-ui/src'];

/** A `useEffect` / `useLayoutEffect` call, bare or via the React namespace. */
const EFFECT_CALL = /\b(?:React\.)?(?:useEffect|useLayoutEffect)\s*\(/g;
/** A `use-NAME` directory segment (e.g. `use-token-value/`) — marks a file as a named hook. */
const HOOK_DIR = /(?:^|\/)use-[^/]+\//;

/**
 * The frozen effect budget. It may only change in a PR that deliberately adds or removes an
 * effect and edits this number in the same PR — never grow silently. See the header.
 */
const EFFECT_BUDGET = 7;

/** Collects `.ts` / `.tsx` source files under a directory, skipping tests and stories. */
function collectSources(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectSources(full));
    } else if (
      /\.tsx?$/.test(entry.name) &&
      !entry.name.includes('.test.') &&
      !entry.name.includes('.stories.')
    ) {
      out.push(full);
    }
  }
  return out;
}

let total = 0;
const misplaced = [];

for (const scanned of SCANNED) {
  for (const file of collectSources(join(REPO_ROOT, scanned))) {
    const matches = readFileSync(file, 'utf8').match(EFFECT_CALL);
    if (!matches) continue;
    total += matches.length;
    const rel = relative(REPO_ROOT, file);
    if (!HOOK_DIR.test(rel)) {
      misplaced.push({ rel, count: matches.length });
    }
  }
}

const problems = [];

if (misplaced.length > 0) {
  problems.push(
    'Effects must live in a named use-* hook (#143 §3). These are not:\n' +
      misplaced.map((m) => `  - ${m.rel} (${String(m.count)})`).join('\n') +
      '\n  Extract the effect into a `use-*` hook (name, test, reason), then import it.'
  );
}

if (total !== EFFECT_BUDGET) {
  const direction = total > EFFECT_BUDGET ? 'grew' : 'shrank';
  problems.push(
    `Effect budget ${direction}: found ${String(total)}, EFFECT_BUDGET is ${String(EFFECT_BUDGET)}.\n` +
      (total > EFFECT_BUDGET
        ? '  A new effect must be deliberate: justify it in the PR Learned section (why render / a\n' +
          '  derived value / an event handler did not work), then raise EFFECT_BUDGET in the same PR.'
        : '  You removed an effect — good. Lower EFFECT_BUDGET to match, so the ratchet holds the new floor.')
  );
}

if (problems.length > 0) {
  console.error(`✗ Effects ratchet failed.\n\n${problems.join('\n\n')}\n`);
  process.exitCode = 1;
} else {
  console.log(`✓ Effects ratchet: ${String(total)} effect(s), all in named use-* hooks.`);
}
