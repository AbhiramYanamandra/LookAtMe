# lookatme

Next.js 15 (App Router, JavaScript) portfolio: a two-sided (software and hardware) landing page, one table of every project, and one MDX case study per project.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts:

| Command            | What it does                                                             |
| ------------------ | ------------------------------------------------------------------------ |
| `npm run validate` | Validates every project file and prints what is featured, in the carousel, and drafted. |
| `npm test`         | Focused checks for content validation, project ordering, and side selection. |
| `npm run lint`     | ESLint (`next lint`).                                                    |
| `npm run build`    | Production build. Fails if any project file is invalid.                  |
| `npm run check`    | validate → lint → test → build.                                          |
| `npm start`        | Serves the production build.                                             |

## Where things live

```
src/
  app/                     routes: / , /projects , /projects/[slug] , /experience/[slug] , sitemap, 404
  components/
    landing/               one component per landing section, including both project stages and the phone deck
    project/               case-study layout, MDX components and demos
    site/                  header, footer, side switch, scrolling, transitions, cursor
    home/                  skill icons
  content/
    projects/*.mdx         ONE FILE PER PROJECT, the single source of truth
    experience/*.mdx       ONE FILE PER ROLE
    projects/_TEMPLATE.mdx copy this to add a project
    fields.js              engineering-field list
    profile.js             name, links, resume path, page copy
  lib/                     plain logic with tests: content loading, project order, lap timer, sky, motion
  styles/                  one file per surface; theme.css has the two sides, phone.css the phone layout
  fonts/                   bundled fonts and their licences
public/                    images, videos, the macropad model and resume.pdf
scripts/                   content validation and asset builders
tests/                     node --test
docs/screenshots/          pictures used by the README
```

The project table, detail pages, metadata, and the sitemap are all derived from `src/content/projects/`. There is no second list to keep in sync.

## Adding a project

1. Copy `src/content/projects/_TEMPLATE.mdx` to `src/content/projects/<slug>.mdx`. The file name is the URL (`/projects/<slug>`): lowercase letters, numbers, and hyphens.
2. Fill in the frontmatter (see the template for every option) and write the case study below it in Markdown/MDX. Use `##` headings for sections; only write sections you can support.
3. Add images (next section) and reference them as `/images/...`.
4. Pick `fields`, an `order` and a `spectrum` (0 hardware to 1 software), and write the `index` block for the project's table row.
5. Set `draft: false`, run `npm run validate`, preview with `npm run dev`, then deploy as usual.

Nothing else changes: no card, layout, or route code.

### Adding images

Put files under `public/images/` and reference them by site-relative path. Dimensions are read automatically. Every image needs `alt` text. Use `fit: contain` for screenshots and diagrams and `fit: cover` for photos; `position` accepts any CSS `object-position`. Set `kind` (`screenshot`, `photo`, `render`, `diagram`, `illustration`) so the page labels what the image is. Extra evidence goes in `gallery:` or inline with `<Figure src alt caption kind />`.

### Selecting fields

`fields` takes ids from `src/content/fields.js` (`research`, `ml`, `fpga`, `hardware`, `frontend`, `backend`, `cloud`, `embedded`, `automation`). A project may have several fields or none. Assign fields for the engineering work actually done; list tools in `technologies` instead.

### Changing the project table

Each side leads with the three slugs in `FEATURED` (`src/lib/project-queries.js`); the rest of that side follow by `spectrum`, starting from that side's end. A featured project stays on its side. Every other project is hardware below 0.5 and software from 0.5 up. A row shows `index.name`, `index.line` and `index.credit`, which default to `title`, `summary` and `team`. Keep `line` short so the open table fits one screen. `order` sets the default project order, used by the sitemap (lower = earlier).

### Publishing a draft

Change `draft: true` to `draft: false`. Drafts are excluded from the project table, detail routes (404), and sitemap. `status` (`complete`, `in-progress`, `paused`, `archived`) is separate: an in-progress project can be published.

### Adding a new field

Append to `FIELDS` in `src/content/fields.js` with a stable `id` (never rename ids once used), a `label`, and a `description`.

### Updating profile information

Edit `src/content/profile.js`: name, email, GitHub, LinkedIn, portrait, introduction copy, hero line and study line, footer. The introduction heading and tagline come from there too.

### Updating the resume

Replace `public/resume.pdf` (keep the name, or change `profile.resume`).

### Running validation and production checks

`npm run check` runs everything. Validation catches duplicate slugs, unknown fields, missing required metadata, invalid dates, missing images, malformed URLs, and duplicate featured ranks, and fails the build.

## Motion

Timings and easings live in `src/lib/motion.js` and `:root` in `src/app/globals.css`; a test keeps them in step. Styles are in `src/styles/motion.css`.

- **Scroll reveals:** add `data-reveal` to an element. It fades in once when it enters the view and then stays.
- **Page transition:** the new page's `<main>` fades in. The header stays still.
- **Page scrolling:** `GlideScroll` uses Lenis to glide, and settles onto a screen marked `data-magnet` when you stop close to it. Values are in `src/lib/magnet.js`.
- Everything respects `prefers-reduced-motion`.

## Background

Background is a section of the landing page (`src/components/landing/Background.jsx`) made of collapsible parts: About, Experience, Education and Off hours. The inner-page menu links to `/#background`. `/background` and `/about` redirect there permanently, and `/experience` redirects to `/#experience`, so the parent of `/experience/<slug>` is never a dead end.

### Adding a role

Copy the shape of an existing file in `src/content/experience/`. Required frontmatter: `organisation`, `role`, `summary`, `start` (`YYYY-MM`), `end` (`YYYY-MM` or `present`). Optional: `location`, `points` (short bullets shown on the landing page), `technologies`, `kind` (`engineering` | `service`), `draft`.

A role gets its own page at `/experience/<slug>` **only if the file has a body**. `hasStory` is derived from that, never declared, so a role with frontmatter alone is listed without a write-up link, generates no route, and stays out of the sitemap. Add prose later and the page appears by itself.

### Updating education

Edit `profile.education` in `src/content/profile.js`.

To check a production build without disturbing an existing dev server, run `NEXT_OUTPUT_DIR=.next-review npm run check`. To preview that build, use the same variable with `npm run start -- --port 3001`.

## Deployment notes

- Vercel deploys `main` to production and other branches as previews.
- Set `NEXT_PUBLIC_SITE_URL` (e.g. `https://example.com`) so the sitemap and Open Graph URLs are absolute. No domain is configured in this repository; without the variable they fall back to `http://localhost:3000`.
- Image optimisation uses Next's built-in loader; on hosts without it, add `images.unoptimized: true` in `next.config.mjs`.
