// React Compiler ratchet (ADR-0037). The compiler memoises every component and hook at build
// time, and when it cannot compile one it skips it without a word: the code still works, it is
// just not memoised any more. This script makes that visible. It runs the compiler over the same
// sources as the build and keeps two invariants:
//
//   1. Nothing new is skipped — a component or hook the compiler refuses fails the check, with
//      the compiler's reason. Fix the code (it is usually a Rules of React problem), or, when the
//      skip is deliberate, add the file to KNOWN_SKIPS with why.
//
//   2. The list only shrinks — a file in KNOWN_SKIPS that now compiles must leave the list.
//
// The incident behind it (2026-12-31): installed with Babel 8, the compiler 1.0 skipped every
// component with a default prop value, 109 functions out of 286, `Button` and `Text` included.
// The build was green and the app worked; only a render count showed it.

import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, relative } from 'node:path';

const REPO_ROOT = process.cwd();
/** The sources the web build compiles. Prototypes are Storybook-only and never ship. */
const SCANNED = ['apps/web/src', 'packages/web-ui/src'];
const NOT_SHIPPED = /\.test\.|\.stories\.|\.gen\.|\/prototypes\//;

/**
 * Files the compiler is known to skip, each with the reason. It may only shrink: a new entry
 * needs the same justification in the PR's Learned section.
 */
const KNOWN_SKIPS = {
  'packages/web-ui/src/lib/searchable/option-list/option-list.tsx':
    'TanStack Virtual returns functions that cannot be memoised safely; the compiler skips the component that calls useVirtualizer. Its rows are memoised by hand.',
  'packages/web-ui/src/brand/Mark/TiltMark.tsx':
    'Writes DOM styles through an array of refs built during render, which the compiler reads as mutating a local after render.',
  // The three hooks below predate the compiler. Skipping a hook costs nothing to its callers
  // (they still compile); each one is to be rewritten so it compiles, then removed from here.
  'packages/web-ui/src/hooks/use-debounced-callback/use-debounced-callback.ts':
    'Keeps the latest callback by writing a ref during render.',
  'packages/web-ui/src/hooks/use-keyboard-shortcut/use-keyboard-shortcut.ts':
    'Keeps the latest callback by writing a ref during render.',
  'packages/web-ui/src/ui/SheetStack/use-sheet-stack-focus/use-sheet-stack-focus.ts':
    'Resets a ref received as an argument, which the compiler does not recognise as a ref.',
};

/** The compiler's events that mean "this function was left as written". */
const SKIP_EVENTS = new Set(['CompileError', 'CompileSkip', 'PipelineError']);

// Resolved from apps/web, where the build resolves them: the same Babel and the same compiler.
const requireFromWeb = createRequire(join(REPO_ROOT, 'apps/web/package.json'));
const babel = requireFromWeb('@babel/core');
const compilerPlugin = requireFromWeb.resolve('babel-plugin-react-compiler');

/** Collects the `.ts` / `.tsx` sources under a directory that end up in the app. */
function collectSources(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectSources(full));
    } else if (/\.tsx?$/.test(entry.name) && !NOT_SHIPPED.test(full)) {
      out.push(full);
    }
  }
  return out;
}

/** The compiler's own words for why it skipped a function. */
function reasonOf(event) {
  return event.detail?.reason ?? event.detail?.options?.reason ?? event.reason ?? event.kind;
}

/** Runs the compiler on one file and returns what it compiled and what it skipped. */
function compile(file) {
  const events = [];
  babel.transformSync(readFileSync(file, 'utf8'), {
    filename: file,
    babelrc: false,
    configFile: false,
    parserOpts: { plugins: file.endsWith('.tsx') ? ['typescript', 'jsx'] : ['typescript'] },
    plugins: [[compilerPlugin, { logger: { logEvent: (_file, event) => events.push(event) } }]],
  });
  return {
    compiled: events.filter((event) => event.kind === 'CompileSuccess').length,
    skips: events
      .filter((event) => SKIP_EVENTS.has(event.kind))
      .map((event) => ({ line: event.fnLoc?.start?.line ?? 0, reason: reasonOf(event) })),
  };
}

let compiled = 0;
const skipped = new Map();

for (const scanned of SCANNED) {
  for (const file of collectSources(join(REPO_ROOT, scanned))) {
    const result = compile(file);
    compiled += result.compiled;
    if (result.skips.length > 0) skipped.set(relative(REPO_ROOT, file), result.skips);
  }
}

const problems = [];

const unexpected = [...skipped].filter(([file]) => !(file in KNOWN_SKIPS));
if (unexpected.length > 0) {
  problems.push(
    'The React Compiler skips these, so they are no longer memoised:\n' +
      unexpected
        .flatMap(([file, skips]) =>
          skips.map((skip) => `  - ${file}:${String(skip.line)}  ${skip.reason}`)
        )
        .join('\n') +
      '\n  Fix the code so it compiles (see apps/docs/agents/coding-rules.md § Re-renders). If the\n' +
      '  skip is deliberate, add the file to KNOWN_SKIPS with the reason.\n' +
      '  If nearly everything is listed, check the Babel version first (ADR-0037).'
  );
}

const stale = Object.keys(KNOWN_SKIPS).filter((file) => !skipped.has(file));
if (stale.length > 0) {
  problems.push(
    'These files compile now — good. Remove them from KNOWN_SKIPS so the list holds:\n' +
      stale.map((file) => `  - ${file}`).join('\n')
  );
}

if (compiled === 0) {
  problems.push('The React Compiler compiled nothing: it is not running at all.');
}

if (problems.length > 0) {
  console.error(`✗ React Compiler ratchet failed.\n\n${problems.join('\n\n')}\n`);
  process.exitCode = 1;
} else {
  console.log(
    `✓ React Compiler ratchet: ${String(compiled)} component(s) and hook(s) compiled, ` +
      `${String(skipped.size)} known skip(s).`
  );
}
