// Keeps the look of the site in one place. Fails when a file under src/ steps outside
// the design system. The rules, in plain words, are in AGENTS.md ("Style rules").
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const TOKENS = 'src/styles/tokens.css';

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const RULES = [
  {
    id: 'colour',
    applies: (f) => f !== TOKENS,
    test: /#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch|color-mix)\(/,
    skip: /&#\d+;|href=|url\(#/,
    message: `colour written out by hand. Use a token from ${TOKENS}, e.g. var(--ink) or var(--accent).`,
  },
  {
    id: 'font-family',
    applies: (f) => f !== TOKENS,
    test: /font-family\s*:(?!\s*(?:var\(--font-(?:sans|mono)\)|inherit))/,
    message: 'font chosen by hand. Use var(--font-sans) or var(--font-mono).',
  },
  {
    id: 'font-size',
    applies: (f) => f !== TOKENS,
    test: /font-size\s*:(?!\s*(?:var\(--text-[a-z0-9]+\)|inherit))/,
    message: `type size written out by hand. Use one of the --text-* tokens from ${TOKENS}.`,
  },
  {
    id: 'inline-style',
    applies: (f) => f.endsWith('.astro'),
    // style="..." may only set custom properties (--name: value); style={...} only inside components.
    test: /\sstyle="(?!\s*--)|\sstyle=\{/,
    skip: /style=\{`--[a-z-]+: \$\{/,
    message: 'inline style. Put the rule in the component\'s <style> block using tokens.',
  },
  {
    id: 'page-css',
    applies: (f) => f.startsWith('src/pages/'),
    test: /<style[\s>]|<script[\s>]/,
    message: 'pages hold content only. Styles and scripts belong in a component under src/components/.',
  },
  {
    id: 'third-party',
    applies: () => true,
    test: /(?:<script[^>]*\ssrc=|<link[^>]*\shref=|@import\s+(?:url\()?)["']?https?:\/\/|<iframe/,
    message: 'loads code, fonts or frames from another site. Not allowed without the PI\'s approval (privacy and speed).',
  },
  {
    id: 'important',
    applies: (f) => f.endsWith('.astro') || f.endsWith('.css'),
    test: /!important/,
    message: '!important hides a conflict. Fix the selector instead.',
  },
  {
    id: 'raw-link',
    applies: (f) => f.endsWith('.astro'),
    // Internal links must go through url() so they survive a change of address.
    test: /href="\/(?!\/)/,
    message: 'internal link written by hand. Use href={url(\'/page/\')} from src/lib/url.ts.',
  },
];

const problems = [];
for (const path of walk(join(root, 'src'))) {
  const file = relative(root, path);
  if (!/\.(astro|css|ts|mjs|js)$/.test(file)) continue;
  const lines = readFileSync(path, 'utf8').split('\n');
  lines.forEach((line, i) => {
    if (/^\s*(\/\/|\/\*|\*|<!--|\{\/\*)/.test(line)) return; // comments
    for (const rule of RULES) {
      if (!rule.applies(file)) continue;
      if (rule.test.test(line) && !(rule.skip && rule.skip.test(line))) {
        problems.push(`${file}:${i + 1}  [${rule.id}] ${rule.message}\n      ${line.trim().slice(0, 140)}`);
      }
    }
  });
}

if (problems.length) {
  console.error(`\nStyle check failed with ${problems.length} problem(s):\n`);
  for (const p of problems) console.error(`  ✗ ${p}`);
  console.error('\nSee AGENTS.md, "Style rules". If the design itself should change, ask the PI first.\n');
  process.exit(1);
}
console.log('✓ style: all colours, fonts and sizes come from tokens');
