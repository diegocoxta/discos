<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AGENTS.md

Guidance for AI coding agents. Keep it short — this file is always in context.
`CLAUDE.md` imports this file. Setup, env vars and project overview are in
[README.md](README.md), the code's structure in
[ARCHITECTURE.md](ARCHITECTURE.md); don't duplicate them here.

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

## Architecture

How the code is organized lives in [ARCHITECTURE.md](ARCHITECTURE.md). Read
the part you are about to change first, and update it in the same change when
the structure moves.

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
- Only [`lib/discogs.ts`](lib/discogs.ts) talks to Discogs, and only [`lib/actions.ts`](lib/actions.ts) is a `"use server"` file. Everything it exports is a public endpoint: keep it to what the browser needs and never let it fetch a record that isn't in the collection or wishlist.
- Discogs allows about 60 authenticated requests per minute, and a 429 fails the build. Don't add requests to the build, and test against a mock (`DISCOGS_API_URL`).
- Don't let `/random` or `/random/wishlist` be prerendered or prefetched: never link them with a prefetching `<Link>`.
- The locale never shows in the URL: in client components use `useLocalPathname()`, not `usePathname()`. Build record URLs only with `createVinylLink`, and tell collection from wishlist slugs only with `isCollectionSlug`.
- Every string lives in the dictionaries: add a key to `en.ts`, `pt.ts` and `es.ts` together.
