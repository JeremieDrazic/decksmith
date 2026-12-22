// Proves the architecture walls (ADR-0005) are real, not just declared.
//
// For each wall it plants one forbidden import in that zone and checks that
// `oxlint` refuses it: a wall that has never failed is indistinguishable from
// no wall. It then checks that every workspace package has a wall override, so
// a new package added without a decided zone fails this script (and, once wired
// into `pnpm verify`, CI). See ADR-0005 and `.oxlintrc.json`.

import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const REPO_ROOT = process.cwd();
const CONFIG_PATH = join(REPO_ROOT, '.oxlintrc.json');
const OXLINT_BIN = join(REPO_ROOT, 'node_modules', '.bin', 'oxlint');
const PROBE_FILENAME = 'wall-probe-tmp.ts';

// One representative forbidden import per wall. Each must be in that zone's
// deny list in `.oxlintrc.json`.
const WALLS = [
  { zone: 'apps/web', forbidden: '@decksmith/db' },
  // Prototype wall (#163): apps/web/src/prototypes/ is Storybook-only reference
  // code and must never reach the production bundle. Nothing outside it may
  // import it. This is a path group, not a package, hence its own entry.
  { zone: 'apps/web', forbidden: '@/prototypes/card-browser' },
  { zone: 'apps/mobile', forbidden: '@decksmith/db' },
  { zone: 'apps/api', forbidden: '@decksmith/query' },
  { zone: 'apps/worker', forbidden: '@decksmith/query' },
  { zone: 'apps/docs', forbidden: '@decksmith/db' },
  { zone: 'apps/storybook', forbidden: '@decksmith/db' },
  { zone: 'apps/e2e', forbidden: '@decksmith/web-ui' },
  { zone: 'packages/domain', forbidden: '@decksmith/utils' },
  { zone: 'packages/db', forbidden: '@decksmith/domain' },
  { zone: 'packages/scryfall', forbidden: '@decksmith/db' },
  { zone: 'packages/services', forbidden: '@decksmith/query' },
  { zone: 'packages/api-client', forbidden: '@decksmith/query' },
  { zone: 'packages/query', forbidden: '@decksmith/db' },
  { zone: 'packages/web-ui', forbidden: '@decksmith/query' },
  { zone: 'packages/native-ui', forbidden: '@decksmith/query' },
  { zone: 'packages/utils', forbidden: '@decksmith/domain' },
  { zone: 'packages/i18n', forbidden: '@decksmith/domain' },
  { zone: 'packages/pdf', forbidden: '@decksmith/db' },
  { zone: 'packages/tokens', forbidden: '@decksmith/schema' },
  { zone: 'packages/schema', forbidden: '@decksmith/utils' },
  { zone: 'packages/test-utils', forbidden: '@decksmith/db' },
  { zone: 'packages/config', forbidden: '@decksmith/schema' },
];

/**
 * Lints a single file and reports whether the lint refused it with a
 * `no-restricted-imports` error (exit code is non-zero on any lint error).
 * @param {string} filePath Absolute path of the file to lint.
 * @returns {boolean} True when the wall fired for the right reason.
 */
function lintRefuses(filePath) {
  try {
    execFileSync(OXLINT_BIN, [filePath], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    // Exit 0 means the lint accepted the forbidden import: the wall did not fire.
    return false;
  } catch (error) {
    const output = `${error.stdout ?? ''}${error.stderr ?? ''}`;
    return output.includes('no-restricted-imports');
  }
}

/**
 * Plants one forbidden import per wall and checks each is refused.
 * @returns {string[]} Human-readable failures (empty when every wall fired).
 */
function proveWalls() {
  const failures = [];
  for (const wall of WALLS) {
    const zoneDir = join(REPO_ROOT, wall.zone);
    if (!existsSync(zoneDir)) {
      failures.push(`${wall.zone}: directory does not exist`);
      continue;
    }
    const probePath = join(zoneDir, PROBE_FILENAME);
    writeFileSync(
      probePath,
      `// Temporary probe written by scripts/prove-walls.mjs. Safe to delete.\nimport '${wall.forbidden}'\n`
    );
    try {
      if (lintRefuses(probePath)) {
        console.log(`  ✓ ${wall.zone} refuses ${wall.forbidden}`);
      } else {
        failures.push(`${wall.zone}: lint did NOT refuse ${wall.forbidden}`);
      }
    } finally {
      rmSync(probePath, { force: true });
    }
  }
  return failures;
}

/**
 * Checks every workspace package (a directory under apps/ or packages/ with a
 * package.json) is covered by a `no-restricted-imports` override.
 * @returns {string[]} Zones with no wall (empty when all are covered).
 */
function unwalledPackages() {
  const config = JSON.parse(readFileSync(CONFIG_PATH, 'utf8'));
  const walledZones = new Set();
  for (const override of config.overrides ?? []) {
    const hasWall = override.rules && override.rules['no-restricted-imports'];
    if (!hasWall || !Array.isArray(override.files)) continue;
    for (const glob of override.files) {
      const match = glob.match(/^(.+?)\/\*\*/);
      if (match) walledZones.add(match[1]);
    }
  }

  const missing = [];
  for (const group of ['apps', 'packages']) {
    const groupDir = join(REPO_ROOT, group);
    if (!existsSync(groupDir)) continue;
    for (const name of readdirSync(groupDir)) {
      if (!existsSync(join(REPO_ROOT, group, name, 'package.json'))) continue;
      const zone = `${group}/${name}`;
      if (!walledZones.has(zone)) missing.push(zone);
    }
  }
  return missing;
}

console.log('Proving architecture walls refuse forbidden imports...');
const failures = proveWalls();

console.log('Checking every workspace package has a wall...');
const missing = unwalledPackages();

if (failures.length > 0) {
  console.error('\nWalls that did not refuse a forbidden import:');
  for (const failure of failures) console.error(`  ✗ ${failure}`);
}
if (missing.length > 0) {
  console.error('\nWorkspace packages with no wall override in .oxlintrc.json:');
  for (const zone of missing) console.error(`  ✗ ${zone}`);
  console.error('Add a no-restricted-imports override for each (see ADR-0005).');
}

if (failures.length > 0 || missing.length > 0) {
  process.exitCode = 1;
} else {
  console.log(
    `\nAll ${WALLS.length} walls refuse forbidden imports, and every package has a wall. ✓`
  );
}
