<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AGENTS.md

Guidance for AI coding agents. Keep it short — this file is always in context.
`CLAUDE.md` imports this file. Setup, env vars and project overview are in
[README.md](README.md); don't duplicate them here.

## Setup & commands

- Package manager: **Yarn 1.x** (not npm). Node 24 (`.nvmrc`).
- `yarn install` — dependencies. Copy `.env.example` to `.env` and fill it in.
- `yarn dev` — dev server. Its `predev` hook uses `open -a` (macOS only).
- `yarn build` — production build. It calls the Discogs API, so it needs the env vars.
- `yarn lint` — ESLint.
- No test suite. Verify with `yarn lint` + `yarn build`, and for behavior run
  the dev server and exercise the route manually.

## Before you finish

Run `yarn lint` and `yarn build`. Both must pass.

## Dependabot

`.github/workflows/dependabot.yml` runs `yarn lint` and `tsc` on Dependabot PRs and squash-merges the minor and patch ones; majors stay manual. An indirect (lockfile-only) dependency has no `update-type:` in its commit, so its type comes from comparing `from X to Y` (same major, and same minor when the major is 0). The cron runs Fridays at 20:17 Bahia (Dependabot opens its weekly PRs on Monday, so their checks have the week to finish and a breaking merge lands on the weekend), off the top of the hour, because GitHub delays or drops scheduled runs at `:00`. Minor and patch updates arrive grouped in one PR (`.github/dependabot.yml`). It doesn't use branch protection or `gh pr merge --auto`: the merge happens inside the job, after the checks. Before merging, the job waits for every other check on the PR (other workflows and Vercel): only a failed one blocks, cancelled is fine. It lists them with `gh pr checks`, which is why the workflow declares `actions`, `checks` and `statuses` read permissions (without them the step fails with "Resource not accessible by integration" and nothing is merged). `typescript` major updates are ignored in `.github/dependabot.yml` until TypeScript 7.1 ships and typescript-eslint and Next support it.

## Architecture

A read-only site over one person's [Discogs](https://www.discogs.com) account. There is no database and no auth. The UI is in English, Portuguese and Spanish (see **i18n** below).

- **Data layer:** [`lib/discogs.ts`](lib/discogs.ts) is the only place that talks to the Discogs API. `getResource` returns `null` only for a 404; any other failure (outage, rate limit, token) throws, so a page that fails to revalidate keeps serving its last good version, one with none shows [`error.tsx`](app/[lang]/error.tsx), a build fails (the previous deploy stays up), and the route handlers catch it themselves (images answer 503 or fall back, `/random` goes home). `getAllPages` walks pagination. Responses are cached for 15 minutes (pages revalidate as often); a release (`releases/{id}`, only the record page's tracklist needs it) for 30 days. A folder's records are filtered from folder 0 by `folder_id`, not asked per folder. Everything else about a record, its collection copy included, comes from the collection and wishlist lists every page already loads, so the share and story images make no request of their own. The user comes from `DISCOGS_USERNAME`; the name, avatar and bio shown across the site come from the Discogs profile (`getProfile`), never hardcoded. The bio is the whole text of the welcome banner and the `/about` header, so it changes without a deploy.
- **i18n:** [`proxy.ts`](proxy.ts) rewrites every page to `app/[lang]/…` with the `lang` cookie (set by [`LanguagePicker`](components/LanguagePicker/index.tsx), the menu next to the theme toggle), else `Accept-Language`, else `en`. The locale never shows in the URL, so links stay unprefixed (`/about`, `/vinyl/…`). Strings live in [`lib/i18n/dictionaries/`](lib/i18n/dictionaries): `en.ts` is the source and its type (`Dictionary`), `pt.ts` and `es.ts` must match it. Each is one flat object, its keys in the order they appear on screen, and one key per text: a label shown in several places is a single key. Server components call `getI18n()` from [`lib/i18n/server.ts`](lib/i18n/server.ts) (reads `next/root-params`); client components call `useI18n()` from [`components/I18n`](components/I18n/index.tsx), and use its `useLocalPathname()` instead of `usePathname()`, which may include the locale. Dates and country names go through `Intl` with `intl` (`pt-BR` for `pt`). Discogs data (bio, folder names), `APP_NAME`, `APP_DESCRIPTION` and the manifest stay as they are.
- **Routes** (all under [`app/[lang]/`](app/[lang]), pages and route handlers alike; only the manifest sits outside):
  - [`page.tsx`](app/[lang]/page.tsx) — whole collection, under a closable [`Welcome`](components/Welcome/index.tsx) banner (saved as `data-welcome` on `<html>`, like the theme). [`recent/`](app/[lang]/recent/page.tsx) (the collection in sections by acquisition date, like Recently Added in Apple Music), [`wishlist/`](app/[lang]/wishlist/page.tsx) and [`about/`](app/[lang]/about/page.tsx) (stats, with the Discogs folders named after a country on a world map drawn on the server by [`WorldMap`](components/WorldMap/index.tsx)) are the other top-level pages.
  - [`[filter]/[value]/`](app/[lang]/[filter]/[value]/page.tsx) — `folder`, `artist` and `style` listings, pre-rendered with `generateStaticParams`.
  - [`vinyl/[...slug]/`](app/[lang]/vinyl/[...slug]/page.tsx) — record detail. The segment count tells the two cases apart: `id/instanceId/title` is a collection copy (shows your notes), `id/title` is a wishlist record (shows store links). [`@modal/(.)vinyl/`](<app/[lang]/@modal/(.)vinyl/[...slug]/page.tsx>) intercepts it to open the same page in a modal on in-app navigation.
  - [`random/`](app/[lang]/random/route.ts) and [`random/wishlist/`](app/[lang]/random/wishlist/route.ts) — dynamic redirects to a random record (`/random?folder=ID` limits it to a folder). They are meant to be printed as QR codes, so they must stay uncached, and the old `/wishlist/random` redirects to the new one in `next.config.ts`.
- **Components:** each page wraps its content in [`Library`](components/Library/index.tsx), the app shell after Apple Music. On desktop it is a sidebar with the window controls, [`Filters`](components/Filters/index.tsx) (a collapsible "Collection" section with all records and artists, genres and years as disclosure groups, then "Lists" with the wishlist and the Discogs folders) and the Discogs profile pinned at the bottom (links to `/about`). On phones it follows the iOS app: `Filters` moves into a bottom [`Sheet`](components/Sheet/index.tsx) (a `popover`, shown in place from 768px), opened from a menu button at the top left of every page, in a row with the language, theme and profile buttons, and [`Header`](components/Header/index.tsx) gives the floating tab bar with search. List pages add [`VinylList`](components/VinylList/index.tsx). `VinylList` is a client component that owns search and keeps the query in `?s=`. Its menu also switches between grid and list, saved like the theme as `data-view` on `<html>`. Record visuals are [`Sleeve`](components/Sleeve/index.tsx) and [`Vinyl`](components/Vinyl/index.tsx).
- **Custom fields:** the collection reads Discogs custom fields by exact English name — `Acquisition Date` (sorting and the "acquired on" date), `Color` (record tint), `Story` (quote on the detail page) and `Streaming` (album link behind the "Listen" button, hidden when empty). Wishlist items have no custom fields, so their streaming link is the first URL in the want's notes. Renaming one in Discogs silently disables the feature. Their labels on the detail page are translated in the dictionaries and mapped to the field names in `fieldLabels` in [`VinylDetails`](components/VinylDetails/index.tsx).
- **Icons and images:** all drawn in code from [`lib/brand/`](lib/brand) (`icon.ts` has the SVG icon and record, `images.tsx` the share and splash layouts), no image files, all served as route handlers in [`app/[lang]/images/`](app/[lang]/images), not Next's metadata files. The ones that are the same in every language are linked without one (`/images/icon/32`) and reach `app/[lang]` through `proxy.ts`: [`icon/[size]/`](app/[lang]/images/icon/[size]/route.tsx) (favicon and manifest sizes, `ICON_SIZES`), [`apple-icon/`](app/[lang]/images/apple-icon/route.tsx), [`maskable-icon/`](app/[lang]/images/maskable-icon/route.tsx) (Android) and [`splash/[size]/`](app/[lang]/images/splash/[size]/route.tsx) (one iOS launch image per screen in [`lib/brand/splash.ts`](lib/brand/splash.ts)); the layout's metadata links the icons and splashes, the manifest the rest. The translated ones are the site's share image [`opengraph-image/`](app/[lang]/images/opengraph-image/route.tsx), linked from the layout, and a record's [`share/vinyl/[...slug]/`](app/[lang]/images/share/vinyl/[...slug]/route.tsx), linked from the record page's `generateMetadata` (Next allows no `opengraph-image` under a catch-all). When Discogs fails it redirects, uncached, to the site's image. [`story/vinyl/[...slug]/`](app/[lang]/images/story/vinyl/[...slug]/route.tsx) draws the same record as an Instagram story (1080×1920, clear of the top and bottom 250px Instagram covers); both get their data from [`lib/brand/record.ts`](lib/brand/record.ts). Text is Geist, regular and bold, from [`lib/brand/fonts/`](lib/brand/fonts) (OFL, license alongside), loaded by `loadFonts()`; the renderer only ships the regular weight.
- **Shared helpers:** [`lib/utils.ts`](lib/utils.ts) has `createVinylLink` (the one place that builds `/vinyl/...` URLs), slug helpers and the stats calculation.

## Conventions

- TypeScript everywhere. `@/*` import alias = repo root (see `tsconfig.json`).
- CSS Modules, co-located per component folder (`components/X/index.tsx` +
  `styles.module.css`). No global CSS beyond `app/globals.css`.
- Match the style of surrounding code; keep diffs minimal.
- Don't add dependencies without a clear need.
- No comments in code (TypeScript, CSS, workflows): the code explains itself.
  Only `eslint-disable` directives, which change what the linter does.
- **Git commits:** [Conventional Commits](https://www.conventionalcommits.org/)
  (`type(scope): subject`).
  - Never add a `Co-Authored-By` trailer (or any other AI attribution) to
    commit messages.

## Gotchas

- Never commit `.env` or hardcode a username, token or personal name. This repo is open source; the Discogs account is configured only through env vars.
- Don't let `/random` or `/random/wishlist` be prerendered or prefetched. The shuffle button uses `<Link prefetch={false}>` for that reason.
- Discogs allows about 60 authenticated requests per minute. A 429 during a build fails it. The build runs in one worker (`experimental.cpus` in `next.config.ts`), so the 5 requests it needs (profile, fields, folders, collection, wishlist) are shared by every page; nine workers each fetched them. After a 429, `getResource` sends nothing for a minute. To test without spending the limit, point `DISCOGS_API_URL` at a local mock.
