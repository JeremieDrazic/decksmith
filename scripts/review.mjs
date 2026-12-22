// Pre-PR diff review (#143 §2). Reads the branch's diff — uncommitted work included — and flags
// what a reader would, before the PR reaches Jérémie. It is agent-agnostic (plain Node, no Claude),
// so it covers Codex too, who never runs the Claude Code reviewers.
//
// Two kinds of finding, kept apart on purpose:
//
//   CERTAIN  — a rule a machine can be sure of. The script exits non-zero; fix before the PR.
//              · the diff is over the size limit (a drift is visible in 200 lines, not 2,000)
//              · a new source file with no colocated test
//              · a new component with no story
//
//   JUDGEMENT — a call a human has to make. Listed, never fails the run:
//              · a dependency added (did it get a decision in decisions-log / an ADR?)
//              · a new effect in the diff (the ratchet enforces the budget; this just surfaces it)
//              · how many packages the diff spreads across (a refactor hiding inside a feature?)
//
// This is a pre-flight tool, not a CI gate: CI is `pnpm verify`. `pnpm review` runs on a branch
// before opening the PR (see apps/docs/agents/delivering.md). It cannot see the PR's announced
// scope or its labels, so "files out of scope" is left to the reader — it shows the spread instead.
//
// Usage: `pnpm review` — or `pnpm review --allow-large` for a deliberately large PR (which still
// needs the `large-pr` label and a sentence in the PR saying why it could not be split, §2).

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, extname, join } from 'node:path';

const REPO_ROOT = process.cwd();
const SIZE_LIMIT = 400;
const allowLarge = process.argv.includes('--allow-large');

/** Runs git and returns stdout, or '' if it fails (e.g. the ref does not exist). */
function git(args) {
  try {
    return execFileSync('git', args, { cwd: REPO_ROOT, encoding: 'utf8' });
  } catch {
    return '';
  }
}

/** The ref the branch forked from: origin/main if present, else main. */
function baseRef() {
  for (const ref of ['origin/main', 'main']) {
    if (git(['rev-parse', '--verify', '--quiet', ref]).trim()) return ref;
  }
  return '';
}

/** Collects every changed file into path → { added, deleted, isNew }. */
function collectFiles(mergeBase) {
  const files = new Map();

  // Committed files, with their add/delete status, to know which are brand new.
  for (const line of git(['diff', '--name-status', `${mergeBase}...HEAD`]).split('\n')) {
    if (!line.trim()) continue;
    const [status, path] = line.split('\t');
    if (status?.startsWith('A') && path) files.set(path, { added: 0, deleted: 0, isNew: true });
  }

  const fold = (numstat, forceNew) => {
    for (const line of numstat.split('\n')) {
      if (!line.trim()) continue;
      const [addedRaw, deletedRaw, path] = line.split('\t');
      if (!path) continue;
      // Binary files report "-\t-"; treat as a touch, not a line count.
      const added = addedRaw === '-' ? 0 : Number(addedRaw);
      const deleted = deletedRaw === '-' ? 0 : Number(deletedRaw);
      const prev = files.get(path) ?? { added: 0, deleted: 0, isNew: false };
      files.set(path, {
        added: Number(prev.added) + added,
        deleted: Number(prev.deleted) + deleted,
        isNew: [prev.isNew, forceNew].some(Boolean),
      });
    }
  };

  fold(git(['diff', '--numstat', `${mergeBase}...HEAD`]), false);
  fold(git(['diff', '--numstat', 'HEAD']), false); // uncommitted, tracked
  for (const path of git(['ls-files', '--others', '--exclude-standard'])
    .split('\n')
    .filter(Boolean)) {
    const prev = files.get(path) ?? { added: 0, deleted: 0, isNew: false };
    files.set(path, { ...prev, isNew: true });
  }
  return files;
}

/** Files that do not count toward size or need tests: lockfiles, generated code. */
function isNoise(path) {
  if (path === 'pnpm-lock.yaml') return true;
  if (path.endsWith('.gen.ts')) return true;
  if (path.endsWith('.generated.ts')) return true;
  if (path.endsWith('.d.ts')) return true;
  return false;
}

const SOURCE_EXT = new Set(['.ts', '.tsx']);
/** A path that should carry a colocated test when added (the layers from testing.md). */
const TESTABLE_LAYER =
  /^(packages\/(domain|utils|services|web-ui|api-client|query|scryfall|tokens)|apps\/api)\/src\//;

/** Directory segments whose files are test support, not shipped source. */
const SUPPORT_DIR = /(?:^|\/)(test-support|__fixtures__|__mocks__)\//;

/** Files inside a testable layer that are not themselves unit-testable source. */
function isTestExempt(path) {
  const b = basename(path);
  if (/\.(test|stories)\.tsx?$/.test(b)) return true;
  if (b.endsWith('.types.ts')) return true;
  if (b.endsWith('.fixture.ts')) return true;
  if (b === 'index.ts') return true; // barrel re-export
  if (SUPPORT_DIR.test(path)) return true; // fixtures, mocks, setup helpers
  if (isNoise(path)) return true;
  return false;
}

/** True for a component file: a PascalCase `.tsx` that is not a route/test/story/types. */
function isComponent(path) {
  const b = basename(path, extname(path));
  if (extname(path) !== '.tsx') return false;
  if (!/^[A-Z]/.test(b)) return false;
  if (/\.(test|stories)$/.test(b)) return false;
  if (path.includes('/routes/')) return false;
  return [path.startsWith('packages/web-ui/src/'), path.startsWith('apps/web/src/')].some(Boolean);
}

/** Does a sibling file matching `suffix` (e.g. `.test`) exist next to `path`? */
function hasSibling(path, suffix) {
  const dir = join(REPO_ROOT, dirname(path));
  const stem = basename(path, extname(path));
  return [`${stem}${suffix}.ts`, `${stem}${suffix}.tsx`].some((name) =>
    existsSync(join(dir, name))
  );
}

const DEP_SECTIONS = [
  'dependencies',
  'devDependencies',
  'peerDependencies',
  'optionalDependencies',
];
/** Every dependency name declared across the four sections of a package.json string. */
function depNames(json) {
  if (!json.trim()) return new Set();
  try {
    const pkg = JSON.parse(json);
    return new Set(DEP_SECTIONS.flatMap((s) => Object.keys(pkg[s] ?? {})));
  } catch {
    return new Set(); // unparseable (e.g. mid-merge) — skip rather than guess
  }
}

function main() {
  const base = baseRef();
  if (!base) {
    console.log('pnpm review: no main/origin/main to diff against — nothing to review.');
    return 0;
  }
  const mergeBase = git(['merge-base', 'HEAD', base]).trim();
  if (!mergeBase) {
    console.log(`pnpm review: no common ancestor with ${base} — nothing to review.`);
    return 0;
  }

  const files = collectFiles(mergeBase);
  const certain = [];
  const judgement = [];

  // --- CERTAIN: size ---------------------------------------------------------------------------
  let changedLines = 0;
  for (const [path, { added, deleted }] of files) {
    if (!isNoise(path)) changedLines += Number(added) + Number(deleted);
  }
  if (changedLines > SIZE_LIMIT && !allowLarge) {
    certain.push(
      `Diff is ${String(changedLines)} lines, over the ${String(SIZE_LIMIT)}-line limit ` +
        `(lockfile and generated files excluded).\n` +
        `  Split it, or — if it genuinely cannot be split — rerun \`pnpm review --allow-large\`, ` +
        `add the \`large-pr\` label,\n  and say in the PR why it could not be split (#143 §2).`
    );
  } else if (allowLarge && changedLines > SIZE_LIMIT) {
    judgement.push(
      `Large PR acknowledged: ${String(changedLines)} lines (limit ${String(SIZE_LIMIT)}). ` +
        `Add the \`large-pr\` label and justify the size in the PR.`
    );
  }

  // --- CERTAIN: new source file without a test, new component without a story ------------------
  for (const [path, { isNew }] of files) {
    if (!isNew) continue;
    if (isComponent(path) && !hasSibling(path, '.stories')) {
      certain.push(
        `New component without a story: ${path}\n  Add ${path.replace(/\.tsx$/, '.stories.tsx')} ` +
          `(Playground first — testing.md).`
      );
      continue; // a component is covered by its story, not a unit test
    }
    if (
      SOURCE_EXT.has(extname(path)) &&
      TESTABLE_LAYER.test(path) &&
      !isTestExempt(path) &&
      !isComponent(path) &&
      !hasSibling(path, '.test')
    ) {
      certain.push(
        `New source file without a test: ${path}\n  Add a colocated ` +
          `${basename(path, extname(path))}.test${extname(path)} in the same PR (testing.md).`
      );
    }
  }

  // --- JUDGEMENT: dependencies added -----------------------------------------------------------
  for (const path of files.keys()) {
    if (basename(path) !== 'package.json') continue;
    const before = depNames(git(['show', `${mergeBase}:${path}`]));
    let after;
    try {
      after = depNames(readFileSync(join(REPO_ROOT, path), 'utf8'));
    } catch {
      continue; // deleted in the working tree
    }
    for (const dep of after) {
      if (!before.has(dep)) {
        judgement.push(
          `Dependency added in ${path}: "${dep}" — recorded in decisions-log (or an ADR, if significant)?`
        );
      }
    }
  }

  // --- JUDGEMENT: new effects in the diff ------------------------------------------------------
  let newEffects = 0;
  const addedDiff = git(['diff', `${mergeBase}...HEAD`]) + git(['diff', 'HEAD']);
  for (const line of addedDiff.split('\n')) {
    if (line.startsWith('+') && !line.startsWith('+++')) {
      newEffects += (line.match(/\b(?:React\.)?use(?:Layout)?Effect\s*\(/g) ?? []).length;
    }
  }
  if (newEffects > 0) {
    judgement.push(
      `${String(newEffects)} new effect call(s) in the diff — the ratchet holds the budget; the ` +
        `Learned section says why render / a derived value / an event handler did not work (#143 §3).`
    );
  }

  // --- JUDGEMENT: spread across packages -------------------------------------------------------
  const zones = new Set();
  for (const path of files.keys()) {
    const m = path.match(/^(apps|packages)\/([^/]+)/);
    if (m) zones.add(`${m[1]}/${m[2]}`);
  }
  if (zones.size > 3) {
    judgement.push(
      `Diff touches ${String(zones.size)} packages (${[...zones].sort().join(', ')}) — is a ` +
        `refactor hiding inside a feature? (#143 §2 scope creep)`
    );
  }

  // --- Report ----------------------------------------------------------------------------------
  console.log(
    `\npnpm review — ${String(files.size)} file(s) changed, ${String(changedLines)} line(s), vs ${base}\n`
  );
  if (certain.length > 0) {
    console.error('CERTAIN — fix before opening the PR:\n');
    for (const c of certain) console.error(`  ✗ ${c}\n`);
  }
  if (judgement.length > 0) {
    console.log('JUDGEMENT — a human call, not a blocker:\n');
    for (const j of judgement) console.log(`  • ${j}\n`);
  }
  if (certain.length === 0 && judgement.length === 0) {
    console.log('✓ Nothing flagged. Still run `pnpm verify` before the PR.');
  }
  return certain.length > 0 ? 1 : 0;
}

process.exitCode = main();
