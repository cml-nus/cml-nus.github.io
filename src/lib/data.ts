// Loads and validates the YAML files in src/data/ for the pages.
import { parse } from 'yaml';
import { validate, ROLES } from '../schemas.ts';
import type { DataName, Site, Publication, Thesis, Member, NewsItem, Photo, Course, Opening } from '../schemas.ts';
import siteRaw from '../data/site.yaml?raw';
import publicationsRaw from '../data/publications.yaml?raw';
import thesesRaw from '../data/theses.yaml?raw';
import teamRaw from '../data/team.yaml?raw';
import newsRaw from '../data/news.yaml?raw';
import galleryRaw from '../data/gallery.yaml?raw';
import coursesRaw from '../data/courses.yaml?raw';
import openingsRaw from '../data/openings.yaml?raw';

function load<T>(name: DataName, raw: string): T {
  const { data, problems } = validate(name, parse(raw));
  if (problems.length) {
    throw new Error(`src/data/${name}.yaml has problems:\n  - ${problems.join('\n  - ')}\nRun "npm run check" for the full list.`);
  }
  return data as T;
}

export const site = load<Site>('site', siteRaw);
export const publications = load<Publication[]>('publications', publicationsRaw);
export const theses = load<Thesis[]>('theses', thesesRaw);
export const team = load<Member[]>('team', teamRaw);
export const news = load<NewsItem[]>('news', newsRaw);
export const gallery = load<Photo[]>('gallery', galleryRaw);
export const courses = load<Course[]>('courses', coursesRaw);
export const openings = load<Opening[]>('openings', openingsRaw);

/** Papers grouped by year, newest year first; file order is kept inside a year. */
export const publicationsByYear = [...new Set(publications.map((p) => p.year))]
  .sort((a, b) => b - a)
  .map((year) => ({ year, papers: publications.filter((p) => p.year === year) }));

/** Papers marked `featured: true`, shown on the home page (newest first, at most three). */
export const latestPapers = publicationsByYear
  .flatMap((group) => group.papers)
  .filter((paper) => paper.featured)
  .slice(0, 3);

const roleRank = (m: Member) => ROLES.indexOf(m.role);
/** Current members, ordered by role (the order of ROLES in src/schemas.ts), then file order. */
export const currentMembers = team.filter((m) => !m.alumni).sort((a, b) => roleRank(a) - roleRank(b));
export const alumni = team.filter((m) => m.alumni);
export const memberNames = new Set(currentMembers.map((m) => m.name));

/** News, newest first. */
export const newsSorted = [...news].sort((a, b) => b.date.padEnd(10, '-99').localeCompare(a.date.padEnd(10, '-99')));

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** "2027" stays "2027"; "2027-01" becomes "January 2027"; "2027-01-15" becomes "15 January 2027". */
export function formatDate(date: string): string {
  const [y, m, d] = date.split('-');
  if (!m) return y;
  const month = MONTHS[Number(m) - 1];
  return d ? `${Number(d)} ${month} ${y}` : `${month} ${y}`;
}
