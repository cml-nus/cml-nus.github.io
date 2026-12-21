# Constructive Machines Lab website

The website of the Constructive Machines Lab (CML), National University of Singapore.
Static site built with [Astro](https://astro.build), published with GitHub Pages.

## Updating the site

Everything you normally change is a text file in `src/data/` or an image in `src/assets/`:

| What                | File                          |
| ------------------- | ----------------------------- |
| Publications        | `src/data/publications.yaml`  |
| Team                | `src/data/team.yaml`          |
| News                | `src/data/news.yaml`          |
| Lab gathering photos | `src/data/gallery.yaml`      |
| Courses             | `src/data/courses.yaml`       |
| Open positions      | `src/data/openings.yaml`      |
| Tagline, address    | `src/data/site.yaml`          |

Step-by-step recipes and the rules are in [AGENTS.md](AGENTS.md). Read it once before your first edit.
If you use an AI coding agent (Claude Code and others), it reads the same file.

## Workflow

```sh
npm install        # once
npm run dev        # live preview at http://localhost:4321
npm run check      # must pass before you open a pull request
```

1. Create a branch, make the change, run `npm run check`.
2. Open a pull request. GitHub runs the same check.
3. After review and merge into `main`, the site is published automatically (about two minutes).

Requires Node.js 22.23 or newer (24 recommended).

## How it is put together

- `src/data/` and `src/assets/`: content.
- `src/schemas.ts`: what each data file may contain. Mistakes are reported with the entry's name.
- `src/styles/tokens.css`: every colour, font and size. Nothing else may define them.
- `src/components/`, `src/layouts/`, `src/pages/`: the design. Changes here need the PI's review.
- `scripts/`: the checks behind `npm run check`.
- `tools/application-forms.gs`: Google Apps Script that defines the questions of the two application forms.
- `.github/workflows/`: `check.yml` runs on pull requests, `deploy.yml` publishes `main`.

## Address

The site works at whatever address GitHub Pages serves it from; nothing in the code names the domain.
To use a custom domain (for example a `nus.edu.sg` name), set it under the repository's
Settings → Pages → Custom domain and point the domain's DNS at GitHub as described in
[GitHub's guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site).
