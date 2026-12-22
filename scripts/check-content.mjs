// Checks every data file in src/data/ and the images they point to.
// Run with: npm run check:fast (or npm run check for everything).
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';
import { validate, schemas, IMAGE_FIELDS } from '../src/schemas.ts';

const root = new URL('..', import.meta.url).pathname;
const problems = [];
const notes = [];
const loaded = {};

for (const name of Object.keys(schemas)) {
  const file = `src/data/${name}.yaml`;
  let raw;
  try {
    raw = parse(readFileSync(root + file, 'utf8'));
  } catch (error) {
    problems.push(`${file}: cannot be read as YAML (${error.message.split('\n')[0]}). Check quotes and indentation.`);
    continue;
  }
  const result = validate(name, raw);
  for (const p of result.problems) problems.push(`${file}: ${p}`);
  if (result.data) loaded[name] = result.data;
}

for (const { data, field, folder, maxKB } of IMAGE_FIELDS) {
  const dir = `src/assets/${folder}`;
  const used = new Set();
  for (const entry of loaded[data] ?? []) {
    const name = entry[field];
    if (!name) continue;
    used.add(name);
    const path = `${root}${dir}/${name}`;
    if (!existsSync(path)) {
      problems.push(`src/data/${data}.yaml: ${entry.id ?? name} points to "${name}", which is not in ${dir}/`);
      continue;
    }
    const kb = Math.round(statSync(path).size / 1024);
    if (kb > maxKB) problems.push(`${dir}/${name} is ${kb} KB; the limit is ${maxKB} KB. Resize or compress it.`);
  }
  if (loaded[data] && existsSync(root + dir)) {
    for (const f of readdirSync(root + dir)) {
      if (!f.startsWith('.') && !used.has(f)) notes.push(`${dir}/${f} is not used by any entry (safe to delete).`);
    }
  }
}

for (const n of notes) console.log(`note: ${n}`);
if (problems.length) {
  console.error(`\nContent check failed with ${problems.length} problem(s):\n`);
  for (const p of problems) console.error(`  ✗ ${p}`);
  console.error('\nFix these in src/data/ or src/assets/, then run the check again. See AGENTS.md for the rules.\n');
  process.exit(1);
}
const count = (n) => loaded[n]?.length ?? 0;
console.log(`✓ content: ${count('publications')} publications, ${count('theses')} theses, ${count('team')} team entries, ${count('news')} news items, ${count('gallery')} gallery photos, ${count('courses')} courses`);
