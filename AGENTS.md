# Constructive Machines Lab website: rules for editing

This file is for anyone changing the site: lab members and AI coding agents alike.
The site is a static [Astro](https://astro.build) project deployed to GitHub Pages.

## The one rule

**Content lives in `src/data/` and `src/assets/`. The design lives everywhere else.**
Routine updates (a paper, a person, a news item, a photo) touch only data files and images.
If a task seems to need a change outside those two folders, stop and ask the PI first.

| You want to…                     | Edit                                            | Design-owned (ask first)                 |
| -------------------------------- | ----------------------------------------------- | ---------------------------------------- |
| add or fix a publication         | `src/data/publications.yaml`, `src/assets/publications/` |                                 |
| add a PhD thesis                 | `src/data/theses.yaml`                          |                                          |
| add, update or retire a person   | `src/data/team.yaml`, `src/assets/team/`        |                                          |
| post news                        | `src/data/news.yaml`                            |                                          |
| add a lab gathering photo        | `src/data/gallery.yaml`, `src/assets/gallery/`  |                                          |
| list a course                    | `src/data/courses.yaml`                         |                                          |
| open or close a position         | `src/data/openings.yaml`                        |                                          |
| reword the Join page             | the text inside `src/pages/join.astro`          |                                          |
| change tagline or department     | `src/data/site.yaml`                            |                                          |
| reword the home page intro       | the text inside `src/pages/index.astro`         |                                          |
| change colours, fonts, sizes     |                                                 | `src/styles/tokens.css`                  |
| change layout or add a page      |                                                 | `src/components/`, `src/layouts/`, `src/pages/` |
| change the checks or deployment  |                                                 | `scripts/`, `.github/`, `src/schemas.ts` |

## Before you finish

Run `npm run check`. It must pass; it is the same check that gates deployment.
It validates the data files, the style rules, the types, builds the site and checks every internal link.
`npm run check:fast` runs only the data and style checks (a few hundred milliseconds).

Then look at the result: `npm run dev` and open the page you changed, at desktop and phone width.

Changes go through a pull request. Merging to `main` publishes the site within a couple of minutes.
Never push straight to `main`, never skip the checks (`--no-verify`), and never edit files in `dist/`.

## Data files

All data files are YAML. Put every piece of text in double quotes. Each file starts with a comment
that lists its fields; `src/schemas.ts` is the exact definition. Unknown fields, placeholders such as
`[Surname]` or `TODO`, and missing images are rejected by the check, with a message that names the entry.

### Add a publication

1. Add an entry to `src/data/publications.yaml`. Position matters: papers are grouped by `year`,
   and within a year they appear in file order, so put the newest first. Add `featured: true` to show
   a paper on the home page under "Latest research" (at most three are shown).
2. `id`: BibTeX-style key in lowercase, e.g. `huang2027planning`. Must be unique.
3. `authors`: one name per item, spelled as on the paper. Add `*` after a name for equal contribution.
   Names that exactly match a current member in `team.yaml` link to the Team page automatically.
4. `venue`: as it should read, without a trailing full stop, e.g. `"Construction Robotics, 2026"`.
5. `image`: a teaser in `src/assets/publications/`, named `<id>.jpg`. Landscape, about 640 px wide,
   under 400 KB. A still frame, not a GIF. Add `imageAlt` describing what it shows.
6. `links`: label and address pairs. Put `"Project Page"` first when there is one; common labels are
   `"PDF"`, `"DOI"`, `"Code"`, `"Video"`, `"Talk"`. Only public addresses: no drafts, no paywalled files
   the lab may not share.

### Add a PhD thesis

Theses appear at the end of the Publications page, under "PhD Theses", in file order: put the newest
first. Each entry in `src/data/theses.yaml` reads like a citation:

1. `id`: the BibTeX key in lowercase, e.g. `huang2022dissertation`.
2. `author`, `title` (without quotes; the page adds them), `degree` (e.g. `"Ph.D. dissertation"`),
   `school`, `date` as it should read (e.g. `"September 2022"`), and `supervisors`, one name per item.
3. `bibtex` (optional): the full BibTeX entry, written as a block after `bibtex: |`. It appears
   under a "BibTeX" button.
4. `links`: usually just `"PDF"`. No teaser image.

### Add a team member

1. Add an entry to `src/data/team.yaml` (a template is at the bottom of that file).
2. `role` must be one of the roles listed at the top of the file. Members are ordered by role
   automatically, then by their order in the file.
3. Photo: square, at least 500 × 500 px, under 400 KB, in `src/assets/team/`, named like the `id`.
   Without a photo the tile shows the person's initials.
4. `email`, `website`, `linkedin` are optional. An icon appears only for the ones present.
   Add only what the person has agreed to publish.
5. No years on current members' tiles (no "2027 – Present"); the check rejects them. For a
   co-supervised student, add `coAdvisor` with the co-advisor's name and page.
6. When someone leaves: set `alumni: true` and update `note` (e.g. `"PhD 2031, now at …"`).
   Do not delete them.

### Add a news item

Add an entry to `src/data/news.yaml`: `id`, `date` (`"2027"`, `"2027-03"` or `"2027-03-15"`), `title`
(under 120 characters), `body` (one to three sentences, under 400 characters), and optionally
`link: { label: "…", url: "…" }`. Order in the file does not matter; cards sort by date.

### Add a gathering photo

Put the picture in `src/assets/gallery/` (landscape, about 1600 px wide, under 1.5 MB) and add
`image`, `alt` and `caption` to `src/data/gallery.yaml`. Ask everyone in the picture first.
The "Lab life" gallery on the Team page appears once the list has at least one photo.

### Open or close a position

Each card on the Join page is one entry in `src/data/openings.yaml`: `type` (the small label), `title`
and `emailSubject` (the subject line applicants use; their email goes to `applyEmail` in `site.yaml`).
The card's "Apply by email" button opens an email with that subject filled in. No descriptions on the
cards. Remove the entry when the position is filled.

### Courses

The Courses page and its menu item appear once `src/data/courses.yaml` has at least one course.

## Style rules (enforced by `npm run check`)

- Colours, fonts and type sizes come only from `src/styles/tokens.css`, used as `var(--name)`.
  No hex codes, `rgb()`, font names or px/rem type sizes anywhere else.
- No inline `style="…"` (the only exception: setting a `--custom-property` inside a component).
- No `<style>` or `<script>` in `src/pages/`: pages compose components.
- No `!important`.
- Internal links are written `href={url('/team/')}` (from `src/lib/url.ts`), never `href="/team/"`,
  so the site keeps working when its address changes.
- Nothing loaded from other sites: no CDN scripts, web fonts, analytics or embeds without the PI's approval.

## Design decisions that are settled

These were chosen by the PI. Do not "improve" them without being asked.

- The look: clean, simple, functional. White pages, ink text, one accent (the logo's cyan), hairlines.
  Inter for text, IBM Plex Mono for small labels.
- Home page, top to bottom: the banner (large logo assembling itself beside the tagline, with the two
  buttons "Explore our research" and "Meet the lab"), the introduction text, then "Latest research".
  No news or member lists on the home page, no mascot, no caption under the banner logo.
- "Latest research" shows only papers marked `featured: true` in `publications.yaml` (at most three,
  newest first). The PI decides which papers are featured.
- Header: animated lattice logo, wordmark, then the NUS logo in black and white, then the menu.
  On the home page the header logo stays still because the banner logo is animating.
- Join page: introduction, one card per open position (label, title, subject line, "Apply by email"
  button; no description), then "How to apply": one email with the listed materials. No application
  forms for now: the PI wants to think them over before any go live. The "Lab life" gallery on the Team page is half the page width on purpose.
- The mascot appears only on the Team page ("You?" tile), in the Amber palette. It changes costume by
  date (Halloween, Christmas); the dates are in `src/components/Mascot.astro`.
- Footer: wordmark, department, university, and "© <year> Constructive Machines Lab". No room or lab
  email.
- Publications: full list, grouped by year, then "PhD Theses" from the lab at the end (no teaser
  images). No workshop-abstract sections.
- Nothing hugs the left edge with empty space beside it. Pages that are mostly running text (Home
  below the banner, Join) use the centred reading column, `container narrow`. On the Team page the
  member tiles and the gallery are centred.
- Team members get icon links for email, personal website and LinkedIn, only where they have one.
- Animations respect the visitor's reduced-motion setting. Keep that when adding any motion.
- Click targets are at least 44 px. Text contrast is at least 4.5:1.

## Commands

| Command              | What it does                                              |
| -------------------- | --------------------------------------------------------- |
| `npm install`        | first-time setup (also installs the pre-commit check)     |
| `npm run dev`        | live preview at http://localhost:4321                     |
| `npm run check:fast` | data and style checks only                                |
| `npm run check`      | everything that deployment requires                       |
| `npm run build`      | build into `dist/`                                        |
