# Kerbdrop websites

Two static sites from one small codebase, sharing the same design system
(**Slate & Signal**) and content:

| | `kerbdrop.com` (business) | `smaina.kerbdrop.com` (personal) |
|---|---|---|
| Build command | `npm run build:business` | `npm run build:personal` (or `npm run build`) |
| Output folder | `dist-business/` | `dist/` |
| Wrangler config | `wrangler.business.jsonc` | `wrangler.jsonc` |
| Dev command | `npm run dev` (or `npm run dev:business`) | `npm run dev:personal` |
| Pages | Home, `/work/` + full case studies, 404 | Home, `/work/` + case studies, `/blog/` + posts, 404 |
| Voice | Kerbdrop LLC, C2C / vendor-partnership | Stephen Maina, first-person practitioner |

## Stack (no Astro)

- **Preact + TypeScript** components render to static HTML at build time
  (`preact-render-to-string`). No client-side rendering of page content.
- **Markdown** (`markdown-it` + `gray-matter`) for case studies and blog
  posts, with Zod-validated frontmatter — a malformed file fails the build
  with a clear error instead of shipping broken.
- **YAML** (`src/data/practice.yaml`) for site identity, metrics, services,
  clients, credentials, and section order.
- **Plain CSS** (`src/styles/main.css`) with design tokens and self-hosted
  Inter + IBM Plex Mono fonts — no Tailwind, no external font CDN.
- **esbuild** builds the static HTML, CSS, fonts, and tiny mobile-menu script.
  Output is plain static files served by Cloudflare Workers Static Assets.

## Local development

Requires Node ≥ 22.12 (`.node-version` pins 22).

```bash
npm install
npm run dev               # dev server: business at /, personal preview at /personal/ (switcher bottom-right)
npm run dev:personal      # personal site (smaina.kerbdrop.com)
npm run build:business    # outputs dist-business/
npm run build:personal    # outputs dist/
npm run preview           # serves the built business output locally
```

## Editing content (no component code to touch)

### 1. Facts, services, clients, positioning — `src/data/practice.yaml`

- `shared:` holds facts used by both sites (services, client engagements,
  thesis milestones, proof metrics). Edit once — both sites update.
- `business:` and `personal:` hold only what genuinely differs (hero headline,
  tagline, email, engagement model, differentiators, contact copy, section
  order). Personal credentials (degrees and AWS/Azure/OCI certifications)
  live ONLY under `personal:` and render only on smaina.kerbdrop.com; the
  business site has no `credentials` section.

### 2. Section placement — `sections:` in `practice.yaml`

Each site's homepage is assembled from the `sections:` list:

```yaml
sections: [hero, proof, services, casework, thesis, why, engagements, credentials, contact]
```

- Reorder keys to move sections up or down the page.
- Remove a key to hide a section; add it back later.
- Keys map to components in `src/components/sections.tsx` via `SECTION_COMPONENTS`
  (`hero`, `proof`, `services`, `casework`, `thesis`, `why`, `engagements`,
  `credentials`, `writing`, `contact`). `writing` and `credentials` are for
  the personal site only (they return nothing / are omitted on business).
- Section headings/eyebrows can be overridden per target with `sectionCopy:`.

### 3. Case studies — `src/content/casework/*.md`

One Markdown file per case study. Frontmatter:

```yaml
---
title: "Case study title"
hook: "One-line summary shown on the card."
sector: "Industry"
client: "Client name"
stack: ["Tech", "Tags"]
duration: "1 year"
teamSize: 8
role: "Your title on this engagement"
outcome: "One-line business outcome."
order: 1
status: "live"     # "draft" hides it completely from both sites
---
```

Both sites serve full case studies at `/work/<filename>/` — kerbdrop.com no
longer links visitors away to the personal subdomain.

### 4. Blog posts (personal site) — `src/content/blog/*.md`

```bash
npm run new-post "My Post Title"
```

Creates a draft post with `draft: true` (hidden). Flip to `draft: false` to
publish at `/blog/<slug>/`.

## Brand assets (logo, favicon, social cards)

Vector-first brand files live in `public/` and `public/brand/` — the logo mark
is a parcel with a `KB` label dropping to a kerb line, matching the favicon:

- `public/favicon.svg` (+ `favicon-16x16.png`, `favicon-32x32.png`, `apple-touch-icon.png`)
- `public/brand/logo-mark.svg` and `logo-mark-512.png` (LinkedIn company logo square)
- `public/brand/logo-lockup.svg` / `logo-lockup-dark.svg` and PNG renders (pure vector
  paths — no font installation required)
- `public/og-image.png` and `public/og-image-personal.png` — 1200x630 link-preview
  cards wired into Open Graph and Twitter meta tags automatically.

Once deployed, these are directly downloadable at URLs like
`https://kerbdrop.com/brand/logo-lockup.svg`.

## Deploying to Cloudflare

The two Cloudflare Workers (`kerbdrop-business` for kerbdrop.com and
`my-online-profile` for smaina.kerbdrop.com) currently use **Direct Upload**
(deployments pushed to Cloudflare directly, not Git-integrated builds). A push
to GitHub alone does not deploy them — deployment happens via either:

### Option 1 — GitHub Actions (automatic on push to `main`)

`.github/workflows/deploy.yml` builds and deploys both Workers in parallel
whenever `main` is pushed (or when triggered manually from GitHub's Actions tab).

One-time setup:

1. In Cloudflare, create an API token: **My Profile -> API Tokens -> Create Token**
   using the **Edit Cloudflare Workers** template (Account resources: your account).
2. Find your **Account ID** on the Cloudflare dashboard (Workers overview right sidebar).
3. In GitHub, open **Settings -> Secrets and variables -> Actions** and add two
   repository secrets:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
4. Merge the workflow into `main`. Merging triggers the first run; every later
   push to `main` deploys both sites within a couple of minutes.

Each job runs `npm ci`, `tsc --noEmit`, the target's `npm run build:*` script, and
`npx wrangler deploy` with the matching `wrangler*.jsonc` config. Workers keep
previous versions, so rollback is one click in Cloudflare's dashboard.

### Option 2 — Manual deploy from your machine

With Wrangler logged in (`npx wrangler login`), run:

```bash
npm run build:personal   && npx wrangler deploy --config wrangler.jsonc --no-autoconfig
npm run build:business   && npx wrangler deploy --config wrangler.business.jsonc --no-autoconfig
```

Or build into a fresh folder (`OUT_DIR=out-b npx cross-env SITE_TARGET=business OUT_DIR=out-b node scripts/build.mjs`)
and deploy with `npx wrangler deploy --assets out-b --config wrangler.business.jsonc --no-autoconfig`,
or upload the contents of `dist/` / `dist-business/` via Cloudflare's dashboard
**Deployments -> New deployment** (uploaded folder/zip must have `index.html`
at its root). Both builds emit `index.html` per route, self-hosted fonts,
`sitemap.xml`, `robots.txt`, and a `404.html` used by `not_found_handling: "404-page"`.
