// After a build: every link and image inside dist/ that points within the site must exist.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const base = (process.env.BASE_PATH || '').replace(/\/$/, '');

if (!existsSync(dist)) {
  console.error('dist/ not found: run "npm run build" first.');
  process.exit(1);
}
const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const problems = [];
let checked = 0;
for (const page of walk(dist).filter((f) => f.endsWith('.html'))) {
  const html = readFileSync(page, 'utf8');
  const refs = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  const sets = [...html.matchAll(/\ssrcset="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((s) => s.trim().split(/\s+/)[0]));
  for (const ref of [...refs, ...sets]) {
    if (/^(https?:|mailto:|tel:|data:|#)/.test(ref)) continue;
    checked++;
    const where = relative(dist, page);
    if (!ref.startsWith('/')) {
      problems.push(`${where}: relative link "${ref}" (internal links must come from url())`);
      continue;
    }
    if (base && !ref.startsWith(base + '/')) {
      problems.push(`${where}: "${ref}" does not start with the site base "${base}/"`);
      continue;
    }
    const path = decodeURI(ref.slice(base.length).split(/[?#]/)[0]);
    const target = join(dist, path);
    const ok = existsSync(target) && (statSync(target).isFile() || existsSync(join(target, 'index.html')));
    if (!ok) problems.push(`${where}: "${ref}" leads nowhere`);
  }
}

if (problems.length) {
  console.error(`\nLink check failed with ${problems.length} problem(s):\n`);
  for (const p of problems) console.error(`  ✗ ${p}`);
  process.exit(1);
}
console.log(`✓ links: ${checked} internal links and images resolve`);
