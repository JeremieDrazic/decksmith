// Design-system overrides ratchet. Keeps one invariant: a call site in apps/web never restyles a
// design-system primitive whose look the DS owns. A ToggleGroupItem, Toggle, FieldLabel or
// FieldLegend takes its size, border, spacing and type from its own props and variants
// (`size`, `variant`, `touch`, the group's `spacing`/`fill`), never from a `className` patch at
// the call site. The incident behind it (2026-12-29): the mana-value toggles carried a local
// `border-border-interactive … font-bold` patch, the filter labels a local `variant="body"`, and
// the panel drifted from every other control until Jérémie spotted it. A look a call site needs
// and the DS lacks becomes a variant of the primitive (design-rules.md: changes at DS level).
//
// The few call sites that predate the rule are listed in ALLOWED with their reason. The list may
// only shrink: a new override fails, and removing one asks you to drop its entry. Adding an entry
// needs Jérémie's explicit approval, recorded in the PR.
//
// Why a script and not an oxlint rule: oxlint has no rule that restricts a JSX attribute on a
// named component (`no-restricted-syntax` is not supported), and Tailwind classes are strings no
// linter reads. The scan matches the opening tag and reads its top-level attributes.

import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const REPO_ROOT = process.cwd();
const SCANNED = 'apps/web/src';
/** The design-system primitives whose look is owned by the DS, never patched by a caller. */
const GUARDED = ['ToggleGroupItem', 'Toggle', 'FieldLabel', 'FieldLegend'];

/**
 * Overrides that predate the rule, per file, each with why it is still there. May only shrink.
 * Tracked for removal in the issue linked in the PR that introduced this ratchet.
 */
/** @type {Record<string, number>} */
const ALLOWED = {
  // Mana-pip toggles: square 44/36px touch/pointer sizes the DS Toggle has no square size for yet.
  'apps/web/src/components/cards/CardColorToggles.tsx': 1,
  'apps/web/src/components/cards/CardIdentityToggles.tsx': 1,
  // Inline theme label in the account menu: muted body text the FieldLabel "body" variant lacks.
  'apps/web/src/components/ThemeControl.tsx': 1,
};

const TAG_START = new RegExp(`<(${GUARDED.join('|')})(?=[\\s/>])`, 'g');

/**
 * Collects `.tsx` source files, skipping tests, stories and the Storybook-only prototypes.
 *
 * @param {string} dir - The directory to scan.
 * @returns {string[]} Absolute file paths.
 */
function collectSources(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== 'prototypes') out.push(...collectSources(full));
    } else if (
      entry.name.endsWith('.tsx') &&
      !entry.name.includes('.test.') &&
      !entry.name.includes('.stories.')
    ) {
      out.push(full);
    }
  }
  return out;
}

/**
 * The top-level attribute text of the opening tag starting at `from` (after `<Name`): what lies
 * outside any `{…}` expression and string, up to the closing `>`. Braces are tracked so an arrow
 * function's `=>` or a nested element inside an attribute value does not end the tag early.
 *
 * @param {string} source - The file's text.
 * @param {number} from - Index just after `<Name`.
 * @returns {string} The tag's top-level attribute text.
 */
function topLevelAttributes(source, from) {
  let depth = 0;
  /** @type {string | null} */
  let quote = null;
  let text = '';
  for (let i = from; i < source.length; i += 1) {
    const char = source[i];
    if (quote !== null) {
      if (char === quote) quote = null;
      if (depth === 0) text += char;
      continue;
    }
    if (char === '"' || char === "'" || char === '`') {
      quote = char;
      if (depth === 0) text += char;
      continue;
    }
    if (char === '{') depth += 1;
    else if (char === '}') depth -= 1;
    else if (char === '>' && depth === 0) return text;
    if (depth === 0) text += char;
  }
  return text;
}

/** @type {Record<string, string[]>} */
const found = {};
for (const file of collectSources(join(REPO_ROOT, SCANNED))) {
  const source = String(readFileSync(file, 'utf8'));
  for (const match of source.matchAll(TAG_START)) {
    const index = match.index ?? 0;
    const attributes = topLevelAttributes(source, index + match[0].length);
    if (/(?:^|\s)className=/.test(attributes)) {
      const rel = relative(REPO_ROOT, file);
      const line = source.slice(0, index).split('\n').length;
      (found[rel] ??= []).push(`${match[1]} (line ${String(line)})`);
    }
  }
}

const problems = [];
for (const [rel, sites] of Object.entries(found)) {
  const allowed = ALLOWED[rel] ?? 0;
  if (sites.length > allowed) {
    problems.push(
      `  - ${rel}: ${sites.join(', ')}` +
        (allowed > 0 ? ` (${String(allowed)} allowed, ${String(sites.length)} found)` : '')
    );
  }
}
const stale = Object.entries(ALLOWED).filter(([rel, count]) => (found[rel]?.length ?? 0) < count);

if (problems.length > 0) {
  console.error(
    '✗ Design-system overrides ratchet failed.\n\n' +
      `A call site restyles a DS primitive (${GUARDED.join(', ')}) with className:\n` +
      problems.join('\n') +
      "\n\n  Use the primitive's own props (size, variant, touch, the group's spacing/fill). If the\n" +
      '  look you need does not exist, add it to the DS (a variant), never patch the call site.\n'
  );
  process.exitCode = 1;
} else if (stale.length > 0) {
  console.error(
    '✗ Design-system overrides ratchet: an allowed override is gone — good. Lower or drop its\n' +
      'entry in ALLOWED so the ratchet holds the new floor:\n' +
      stale.map(([rel]) => `  - ${rel}`).join('\n') +
      '\n'
  );
  process.exitCode = 1;
} else {
  const total = Object.values(found).reduce((sum, sites) => sum + sites.length, 0);
  console.log(`✓ Design-system overrides ratchet: ${String(total)} allowed override(s), none new.`);
}
