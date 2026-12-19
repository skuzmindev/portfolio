# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm run dev          # Astro dev server (localhost:4321)
pnpm run build        # Static build (outputs to dist/)
pnpm run preview      # Serve the built dist/
pnpm run lint         # astro check (types + .astro diagnostics)
pnpm run format       # Prettier (write), with prettier-plugin-astro
pnpm run format:check # Prettier (check only)
```

No test suite is configured.

## Architecture

Personal portfolio for Serhii Kuzmin, deployed at `skuzmin.dev`. Built with **Astro 7** (static output), **TypeScript** and **Tailwind CSS v4**, with shadcn-style cva variants. Content is markdown in `content/work/`: no CMS, no external service, no build-time network.

The site ships no JavaScript bundle. The one script is the theme toggle's, which
Astro inlines into the page. Keep it that way: everything is an `.astro`
component rendered at build time.

### Routing

File-based routing under `src/pages/`:

```
src/pages/
  index.astro              ← / (hero, about, background, work, press, contact)
  work/[slug].astro        ← /work/:slug detail (getStaticPaths over the collection)
  404.astro                ← 404, inside the site layout
  sitemap.xml.ts           ← /sitemap.xml, built from getAllWork()
  robots.txt.ts            ← /robots.txt
  opengraph-image.png.ts   ← the 1200x630 share card, rendered at build time
src/layouts/Site.astro     ← HTML shell: head/meta/OG, theme script, nav, footer
```

`Site.astro` takes a bare `title` and appends ` — Serhii Kuzmin`; the home page
passes none and gets `Serhii Kuzmin — Portfolio`. Don't re-add the name.

There is no list page: on 2026-12-18 the `/work` list folded into the home
page's Work section, which shows every item. Bring a list page back only past
~8–10 items. `/work` 308s to `/#work` because it was in the sitemap. The rule
is in `public/_redirects`, which only Cloudflare reads: on `pnpm run dev`,
`/work` is a 404.

### Hosting

Cloudflare Workers, static assets only (`wrangler.jsonc`, no Worker script).
Workers Builds runs `pnpm run build`, then `npx wrangler deploy`, which uploads
`dist/`. Vercel hosted it until 2026-12-18.

- `build.format: 'file'` in `astro.config.mjs` writes `work/arcops.html`, not
  `work/arcops/index.html`. Cloudflare then serves `/work/arcops` directly and
  307s `/work/arcops/` and `/work/arcops.html` to it. With the folder format it
  would redirect every detail URL to a trailing slash.
- That format puts `.html` in `Astro.url.pathname`, so `Site.astro` strips it
  for canonicals and `og:url`. Keep that if you touch the head.
- `not_found_handling: "404-page"` serves `dist/404.html` with a 404 status.
- Domains are declared in `wrangler.jsonc` (`routes`, `custom_domain: true`):
  `skuzmin.dev` and `www.skuzmin.dev`. Cloudflare owns their DNS records and
  certificates, so don't add A/CNAME records for them by hand. `workers_dev` is
  off: the site has no second copy on `*.workers.dev`.
- `www` 301s to the bare domain through a zone redirect rule (ruleset phase
  `http_request_dynamic_redirect`), which is **not in the repo**. The bare
  domain is canonical because canonicals and the sitemap use `SITE_URL`.
- `public/.assetsignore` keeps Finder's `.DS_Store` files out of the upload;
  before it they were publicly downloadable.
- The zone's DNS was imported from Vercel on 2026-12-19 with ~100 junk
  subdomains (a scan against Vercel's wildcard). They were deleted; only the
  CAA records remain besides the Worker's own.
- To check the real routing locally: `pnpm run build`, then
  `pnpm dlx wrangler dev` (serves `dist/` with `_redirects` on :8787).

### Content System

Content is **markdown files in `content/work/`**, loaded as the `work` content
collection (`src/content.config.ts`, glob loader). **The filename is the slug**
(`entry.id`). A required `kind` field (`project` | `research`) in the
frontmatter is the discriminant:

- **Shared**: `title`, `description`, `date`, `status`, `tags[]`, `youtubeUrl`
- **Project by convention**: `github`, `demo`
- **Research by convention**: `abstract`, `authors[]`, `conference`, `pdf`, `poster`

**`kind` gates almost nothing.** It selects the card icon and decides whether a card and detail header lead with `authors[]` or
with `description` — that is the whole list. Every field above is parsed by
`toSummary()`/`toWorkItem()` and rendered by `WorkCard`/`ContentHeader` for
*either* kind. So a research item can carry a `github` — the VQE entry links its
companion web app that way — and a project could carry a `pdf`. Treat the split
above as editorial convention, not a schema.

The collection has **no zod schema on purpose**: validation lives in
`toSummary()` in [src/lib/work-content.ts](../src/lib/work-content.ts), which
falls back per field and throws naming the file. The build fails on invalid
YAML or a missing `title` or a `date` that isn't `YYYY-MM-DD`: a broken file
must never just vanish from the site. Everything else falls back — `toStatus()`
when a status is missing or illegal for its kind.

`status` carries all eight values; `STATUS_BY_KIND` / `statusLabel()` / `STATUS_BADGE` (its card badge colour) live in [src/lib/work-status.ts](../src/lib/work-status.ts).

**Quote the `date`** in frontmatter. Unquoted, YAML parses it to a `Date` and the local offset can shift it a day; `toDate()` normalises that defensively, but quoting is the intent. Prose fields (`description`, `abstract`) render as one paragraph, so keep them unwrapped on a single logical line.

The first entry of `tags[]` is treated as the primary language (project) or field (research) and drives the colour dot via `languageColor()`.

Two shapes in `work-content.ts`:

- `getAllWork(): WorkSummary[]` — every entry, newest first. No `content`, `abstract`, `pdf`, `poster`.
- `toWorkItem(entry): WorkItem` — `WorkSummary` plus those four, for the detail page.

Keep the split: `WorkCard` takes `WorkSummary`; `ContentHeader` takes `WorkItem`.

The markdown body is rendered by Astro (`render(entry)` → `<Content />`). Its
look is the `.prose` block in `globals.css`. What CSS can't do is in
[src/lib/rehype-work.ts](../src/lib/rehype-work.ts), registered in
`astro.config.mjs`: headings shift down one level (the page owns the h1),
external links open in a new tab, images load lazily, tables scroll.

**To add a work item:** create `content/work/<slug>.md` and commit it. That's the whole workflow.

### Images and the share card

Site photos live in `src/assets/` and go through `astro:assets` `<Image>`, which
needs `sharp`. The two portraits are 1400×2099; the build crops each to the
shape it is shown at (square hero, 4:3 about) and emits widths matched to its
`sizes`. Anything that should be served as-is (PDFs, the icon) goes in
`public/`.

The share card (`/opengraph-image.png`) is drawn at build time: `satori` lays it
out to SVG, `sharp` rasterises it. It reads `TAGLINE` and `SITE_DOMAIN`, so it
follows them. The font is Geist from `@fontsource/geist-sans`, read from
`node_modules` (satori takes WOFF, not WOFF2), one weight, matching the card
next/og drew before the port. `boxSizing: 'border-box'` on the root is
load-bearing: satori otherwise adds the padding outside the 100% box and the
tagline falls off the card.

### Theming

Two themes defined as CSS custom properties in `src/styles/globals.css`, in
shadcn's two-tier shape: real properties on `:root`, each a
`light-dark(light, dark)` pair, aliased into
Tailwind's namespace by `@theme inline`. Both tiers are needed — `@theme inline`
does not emit its variables to the document, it only inlines them into
utilities, so components reaching a token from an arbitrary value
(`color-mix(in oklab, var(--muted), #000 7%)`) need the `:root` tier.

The dark `primary` is a hand-solved value, not a pick: the most saturated
in-gamut chroma at the lightness holding primary-as-text at 5.6:1 on the
background. The light half is solved the same way at 6.5:1.

The page background is plain `background`. The dot grid that used to sit on
`body::before` (and its `--module` token) was removed on 2026-12-11.

The one decoration is the home hero's line drawing in
[src/components/circuit/](../src/components/circuit/): an outline circuit trace
running computer → chip → gear → Bloch sphere, in a tone between `--border`
and `--foreground`, drawn on once at load (static under reduced motion).
`Motif.astro` draws each part; `HeroCircuit` frames the hero from the side
margins from `xl`, in hero-box pixels: one SVG pinned to the hero's top, one to
its bottom, so it follows the hero's height between roughly 440px and 630px.
Below `xl` there are no margins, so `HeroCircuitStrip` sets the same motifs in a
row under the copy. Every other page stays plain.

`color-scheme` is the theme switch: `:root` is `light dark` (system decides),
and `.light` / `.dark` pin it. It also stops the browser painting scrollbars,
form controls and the canvas in the wrong mode. Tailwind's Lightning CSS
compiles `light-dark()` to a `--lightningcss-light/dark` variable toggle, so
it works in browsers without native support.

Theme switching is an inline script in `Site.astro`'s head: it reads
`localStorage.theme` (the key next-themes used, so returning visitors keep their
choice), else the OS, and sets `.light` / `.dark` before first paint, so there
is no flash. `ThemeToggle.astro` flips the class, saves the choice, and follows
the OS until one is saved. The toggle's icons key off the `dark` class (the
`dark:` variant), not `aria-pressed`, so they are right before the script runs.
With JS off there is no class, and `color-scheme: light dark` falls back to the
system preference.

### Styling

Tailwind CSS v4 via `@tailwindcss/vite`, no component framework. No headless UI
library. The mono face is JetBrains Mono, one local woff2 in `src/fonts/`
loaded by `@font-face` in `globals.css` (local because the build must not need
the network).

Tokens: `background`, `foreground`, `muted-foreground` (secondary prose),
`subtle-foreground` (card descriptions, meta rows), `muted` (surfaces),
`primary` / `primary-foreground`, `border`, `ring`.

Text tone is a named role, never an opacity step. Every value is solved
against a contrast target on **both** grounds it can appear on — `subtle-
foreground` is 52% and not 55% because 55% measured 4.12:1 on `muted`.
Measured, light / dark: foreground 16.94 / 14.45, muted-foreground 7.39 /
8.25, subtle-foreground 5.27 / 5.64. Opacity survives only for a disabled
state and one decorative mark (the `WorkCard` kind icon), which is what it is
honestly for.

Hover and active mix toward `--foreground`, never toward black: one
expression for both themes, and contrast always increases. Mixing black is
right in light and backwards in dark.

The variants are cva functions in `src/lib/`, applied as `class={...}` on plain
elements:

- `button.ts` — `buttonVariants` (`default` | `primary` | `ghost`; `sm` |
  `md` | `icon-sm`). `md` is for the hero's two real actions only — the rest of
  the site is deliberately dense at `sm`.
- `badge.ts` — `badgeVariants` (`ghost` | `soft` | `done` | `active`);
  `done` / `active` are the status colours, `--status-done` (green) and
  `--status-active` (amber), each text on a 12% tint of itself
- `link-variants.ts` — `linkVariants` (`underline: always | hover`,
  `tone: default | primary`); also used by the rehype plugin for markdown links

Icons are `@lucide/astro`; the GitHub and LinkedIn marks are inline SVGs in
`src/components/icons/` (lucide v1 dropped brand icons).

**daisyUI was removed on 2026-08-30.** It shipped ~288 KB of CSS for the 774
bytes the site used, because Tailwind v4 cannot tree-shake plain rules in
`@layer`.

### Component Organization

```
src/components/
  circuit/    ← hero line drawing (Motif, HeroCircuit, HeroCircuitStrip)
  icons/      ← brand SVGs (GitHub, LinkedIn)
  ContentHeader, Footer, Navigation, NowFact, SectionLabel, ThemeToggle, WorkCard
```

`WorkCard` renders both kinds — icon, subtitle line, and meta links branch on `item.kind`. Don't add a second card component; extend this one.

## Environment Variables

Only one, and it's optional:

- `SITE_URL` — defaults to `https://skuzmin.dev`; drives `site` in `astro.config.mjs`, canonicals, the sitemap, robots.txt, and the share card's domain line via [src/lib/site.ts](../src/lib/site.ts). Before the Astro port it was `NEXT_PUBLIC_SITE_URL`.

The build reads content from the filesystem, so **it needs no credentials and no network.** A clean clone builds with an empty environment — that's worth preserving.

**Run `pnpm run build:clean` before pushing.** A local `node_modules` can keep a
package alive after it leaves `package.json`, so a local build can pass while
the host's clean install fails. It happened once: `bunx shadcn` left a package
behind and `globals.css` imported a stylesheet from it.

## History

The site was Next.js (App Router, React 19) until 2026-12-18, when it was
rebuilt in Astro: it was already fully static, and Next sent the React runtime
to every visitor for a nav highlight and a theme toggle. The Next version is
in git history before the `refactor: rebuild the site in Astro` commit.

Content lived in Sanity until 2026-08-04, with an embedded Studio at `/studio`. Three documents (~6 KB of prose) did not justify ~36 MB of dependencies, a hosted service in the build path, and two required env vars. The Sanity migration scripts that earlier merged `project` + `researchPaper` into one `work` type are in git history at `ecd82c4`.
