// The shape of every data file in src/data/. One source of truth:
// the site build (src/lib/data.ts) and `npm run check` (scripts/check-content.mjs) both use it.
// Design-owned file: change it only together with the component that renders the field.
import { z } from 'astro/zod';

const PLACEHOLDER = /\[[^\]]*\]|\bTODO\b|\bTBD\b|lorem ipsum/i;

const text = (max: number) =>
  z
    .string()
    .trim()
    .min(1, 'must not be empty')
    .max(max, `too long (limit: ${max} characters)`)
    .refine((s) => !PLACEHOLDER.test(s), 'looks like a placeholder: fill it in, or remove the line');

const id = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'use lowercase letters, digits and hyphens only, e.g. huang2027planning');

const webUrl = z.url({ protocol: /^https?$/, error: 'must be a full web address starting with https://' });

const imageFile = z
  .string()
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*\.(?:jpg|jpeg|png|webp)$/,
    'give the file name only (no folder): lowercase letters, digits and hyphens, ending in .jpg, .png or .webp',
  );

export const ROLES = [
  'Director',
  'Postdoctoral Researcher',
  'PhD Student',
  "Master's Student",
  'Research Engineer',
  'Research Assistant',
  'Visiting Researcher',
  'Undergraduate Researcher',
] as const;

const link = z.strictObject({ label: text(28), url: webUrl });

const publication = z.strictObject({
  id,
  year: z.number().int().min(2010).max(new Date().getFullYear() + 1),
  title: text(300),
  authors: z.array(text(80).refine((a) => !a.includes(','), 'one person per item, no commas')).min(1),
  venue: text(240),
  award: text(80).optional(),
  image: imageFile.optional(),
  imageAlt: text(200).optional(),
  featured: z.boolean().default(false),
  links: z.array(link).max(8).default([]),
});

// A PhD thesis from the lab, listed in "PhD Theses" at the end of Publications.
const thesis = z.strictObject({
  id,
  author: text(80),
  title: text(300),
  degree: text(60),
  school: text(120),
  date: text(40),
  supervisors: z.array(text(80).refine((a) => !a.includes(','), 'one person per item, no commas')).min(1),
  bibtex: text(2000).optional(),
  links: z.array(link).max(8).default([]),
});

const YEAR = /\b(19|20)\d\d\b/;

const member = z
  .strictObject({
  id,
  name: text(80),
  role: z.enum(ROLES),
  note: text(60).optional(),
  coAdvisor: z.strictObject({ name: text(60), url: webUrl.optional() }).optional(),
  photo: imageFile.optional(),
  email: z.email('must be an email address').optional(),
  website: webUrl.optional(),
  linkedin: webUrl
    .refine((u) => /^https:\/\/([a-z]+\.)?linkedin\.com\//.test(u), 'must be a linkedin.com profile address')
    .optional(),
  alumni: z.boolean().default(false),
  })
  // Current members are shown without years (the PI's choice); alumni notes may say "PhD 2031, now at …".
  .refine((m) => m.alumni || !YEAR.test(m.note ?? ''), {
    path: ['note'],
    message: 'no years for current members: leave the start year out',
  });

const news = z.strictObject({
  id,
  date: z
    .string()
    .regex(/^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/, 'write the date as "2027", "2027-01" or "2027-01-15" (in quotes)'),
  title: text(120),
  body: text(400),
  link: link.optional(),
});

const photo = z.strictObject({
  image: imageFile,
  alt: text(200),
  caption: text(120),
});

const course = z.strictObject({
  id,
  code: text(20).optional(),
  title: text(120),
  term: text(60),
  description: text(500).optional(),
  url: webUrl.optional(),
});

const opening = z.strictObject({
  id,
  type: text(60),
  title: text(80),
  emailSubject: text(60),
});

const site = z.strictObject({
  name: text(60),
  tagline: text(140),
  description: text(200),
  department: text(160),
  university: text(80),
  scholarUrl: webUrl.optional(),
  applyEmail: z.email('must be an email address'),
  researchStatementUrl: webUrl.optional(),
});

export const schemas = {
  site,
  publications: z.array(publication),
  theses: z.array(thesis),
  team: z.array(member),
  news: z.array(news),
  gallery: z.array(photo),
  courses: z.array(course),
  openings: z.array(opening),
};

export type DataName = keyof typeof schemas;
export type Site = z.infer<typeof site>;
export type Publication = z.infer<typeof publication>;
export type Thesis = z.infer<typeof thesis>;
export type Member = z.infer<typeof member>;
export type NewsItem = z.infer<typeof news>;
export type Photo = z.infer<typeof photo>;
export type Course = z.infer<typeof course>;
export type Opening = z.infer<typeof opening>;

/** Which folder under src/assets/ each image field points into. */
export const IMAGE_FIELDS = [
  { data: 'publications', field: 'image', folder: 'publications', maxKB: 400 },
  { data: 'team', field: 'photo', folder: 'team', maxKB: 400 },
  { data: 'gallery', field: 'image', folder: 'gallery', maxKB: 1500 },
] as const;

/** Validate one parsed data file. Returns the clean data, or a list of plain-language problems. */
export function validate(name: DataName, raw: unknown): { data?: unknown; problems: string[] } {
  const result = schemas[name].safeParse(raw ?? (name === 'site' ? {} : []));
  if (result.success) {
    const problems: string[] = [];
    if (Array.isArray(result.data)) {
      const seen = new Set<string>();
      for (const entry of result.data as { id?: string }[]) {
        if (!entry.id) continue;
        if (seen.has(entry.id)) problems.push(`id "${entry.id}" is used twice: every entry needs its own id`);
        seen.add(entry.id);
      }
    }
    return problems.length ? { problems } : { data: result.data, problems };
  }
  const problems = result.error.issues.map((issue) => {
    const [first, ...rest] = issue.path;
    let where = '';
    if (typeof first === 'number' && Array.isArray(raw)) {
      const entry = raw[first] as { id?: unknown; image?: unknown } | undefined;
      const label = entry?.id ?? entry?.image;
      where = `entry ${first + 1}${label ? ` (${String(label)})` : ''}`;
      if (rest.length) where += `, ${rest.join('.')}`;
    } else {
      where = issue.path.join('.') || 'file';
    }
    return `${where}: ${issue.message}`;
  });
  return { problems };
}
