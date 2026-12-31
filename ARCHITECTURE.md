# Architecture

How the code is organized and why. [README.md](README.md) covers what the site does and how to set it up. [AGENTS.md](AGENTS.md) has the rules for working on it.

## Overview

A read-only site over one person's [Discogs](https://www.discogs.com) account. There is no database and no auth. It is a Next.js App Router app: every page and image is rendered in the build from Discogs data and kept until a deploy or the hidden refresh page invalidates it. The one request made later is a record's tracklist, loaded in the browser. The UI is in English, Portuguese and Spanish.

## Data layer

[`lib/discogs.ts`](lib/discogs.ts) is the only place that talks to the Discogs API.

- **Errors.** `getResource` returns `null` for a 404 and for a 403 from the Discogs API, which is how it answers for private data when the token isn't the owner's (custom fields always, the collection or wantlist when private). The site then renders without that part. The refusal is remembered for a minute, since Next doesn't cache error responses and every page of a build would ask again. A 403 that isn't JSON comes from the CDN, not the API, and counts as a failure. Any other failure (outage, rate limit, token) throws:
  - a page that fails to revalidate keeps serving its last good version;
  - a page with no good version shows [`error.tsx`](app/[lang]/error.tsx), which retries every minute;
  - a build fails, and the previous deploy stays up;
  - a cached image keeps its last good version, and one never drawn answers 500, which isn't cached;
- **Pagination.** `getAllPages` walks it.
- **Caching.**
  - Nothing revalidates on a timer: responses are cached forever (`revalidate: false`), and every request carries the build's `X-Build` header, so a deploy never reuses an earlier build's cache.
  - Every Discogs response is tagged `discogs`. The `refresh` action calls `revalidateTag("discogs", "max")`: each page and image keeps serving its cached version and redraws in the background on its next visit, so Discogs is hit page by page, not all at once, and a failed redraw keeps the old one.
  - The stories and the avatar on them read whatever the pages last cached, however old (`revalidate: false`), and are drawn in the build, so they change only with a deploy or a refresh.
  - Images are drawn once and kept until the next deploy or refresh: all in the build. They pass their own `revalidate` to the Discogs functions, since a fetch with a shorter one would shorten the image's too.
  - That shortening is used on purpose when something is missing: a record or a filter not in the cached list is looked up again, and a cover that fails is fetched again, both with an hour (`RETRY`), so the image without its cover lasts only that. These routes return their 404 instead of calling `notFound()`, which Next would keep for as long as it can.
  - `createCachedImage` in [`lib/brand/images.tsx`](lib/brand/images.tsx) drops the `max-age=0` that `ImageResponse` sets, which would stop Vercel from keeping an image drawn after the build.
  - A release (`releases/{id}`) is cached for 30 days. Only the record's tracklist needs one.
  - The fetch cache keeps the response headers, so a list's `date` (its first page's `Date` header) is when the build fetched it. `PageHeader` shows it beside the count as "updated 5 minutes ago", worked out in the browser.
- **Shelf position.** `getCollection` numbers every copy that has a `Shelf` and isn't in transit in the collection page's order (`addShelfPositions` in `lib/utils.ts`), per shelf (the `Shelf` field), overall and within the artist's initial, before any folder filter, so a record keeps its numbers in every list. The record shows them in its top corner, in the panel and on its page.
- **One collection request.** A folder's records are filtered from folder 0 by `folder_id`, not requested per folder.
- **Everything else comes from the lists.** All other data about a record, its collection copy included, comes from the collection and wishlist lists every page already loads. The share and story images need nothing else.
- **Profile.** The user comes from `DISCOGS_USERNAME`. The name, avatar and bio shown across the site come from the Discogs profile (`getProfile`), never from code. The bio is the whole text of the home page's [`Intro`](components/Intro/index.tsx), so it changes without a deploy.

`lib/discogs.ts` is plain server code, not a server action. The browser reaches it only through [`lib/actions.ts`](lib/actions.ts). That file holds two server actions: `loadTracklist`, which the record panel calls, and `refresh`, which checks the password from the hidden page at `REFRESH_ROUTE` against `REFRESH_PASSWORD` and invalidates the Discogs cache. Everything exported from a `"use server"` file is a public endpoint, so it must stay small.

`findRecord` looks a record up in the collection (by id and instance) or the wishlist; the record page, its metadata and its images all go through it. A record shows everything from that list entry: title, artist, cover, styles, year, the copy's notes and the custom fields. Only the tracklist needs the release, and `getTracklist` fetches it only for a record `findRecord` found. So a made-up id, in a URL or in an action call, makes no request and gets a 404. When the release fails, the record still shows, with a notice where the tracklist would be.

### Rate limit

Discogs allows about 60 authenticated requests per minute, and a 429 during a build fails it.

- **Builds.** The build runs in one worker (`experimental.cpus` in [`next.config.ts`](next.config.ts)), so every page shares the same 5 requests: profile, fields, folders, collection and wishlist. Nine workers each fetched them.
- **After a 429.** `getResource` sends nothing for a minute.
- **Testing.** Point `DISCOGS_API_URL` at a local mock to test without spending the limit.

## i18n

- **Locale.** [`proxy.ts`](proxy.ts) rewrites every page to `app/[lang]/…`. The locale comes from the `lang` cookie (set by [`LanguagePicker`](components/LanguagePicker/index.tsx)), else from `Accept-Language`, else it is `pt` (`DEFAULT_LOCALE`). Images are the exception: the proxy sends every `/images/…` path to the default locale, and only that locale is drawn in the build (other locales are a 404). It never shows in the URL, so links stay unprefixed (`/collection`, `/vinyl/…`).
- **Strings.** They live in [`lib/i18n/dictionaries/`](lib/i18n/dictionaries).
  - `en.ts` is the source and its type (`Dictionary`); `pt.ts` and `es.ts` must match it.
  - Each is one flat object, its keys in the order they appear on screen.
  - There is one key per text: a label shown in several places is a single key.
- **Server components** call `getI18n()` from [`lib/i18n/server.ts`](lib/i18n/server.ts), which reads `next/root-params`.
- **Client components** call `useI18n()` from [`components/I18n`](components/I18n/index.tsx). They use its `useLocalPathname()` instead of `usePathname()`, which may include the locale.
- **Dates and country names** go through `Intl` with `intl` (`pt-BR` for `pt`).
- **What isn't translated.** Discogs data (bio, folder names) is shown as written, and so are `APP_NAME` and the manifest.
- **Countries** are the exception to Discogs data. The `Artist Country` field holds a two-letter code (`BR`), and the site shows its flag and its name in the visitor's language (`getCountryFlag` and `getCountryName` in [`lib/utils.ts`](lib/utils.ts)). The listing title, "Artists from Brazil", comes from `countryArtists` in each dictionary, which maps every code to its preposition or article.

## Routes

All pages and route handlers live under [`app/[lang]/`](app/[lang]). Only the manifest, [`sitemap.ts`](app/sitemap.ts) and [`robots.ts`](app/robots.ts) sit outside it; the proxy's matcher skips `.txt` and `.xml`.

- **Top-level pages:**
  - [`page.tsx`](app/[lang]/page.tsx), the home page, in two tabs (`Tabs` in [`Stats`](components/Stats/index.tsx)) that switch in the browser without changing the URL: the profile, with the records, and the stats, with the artists' countries on a world map drawn on the server by [`WorldMap`](components/WorldMap/index.tsx) from the geometry in [`lib/world.ts`](lib/world.ts). Only its links and their hover labels run in the browser ([`Places`](components/WorldMap/components/Places/index.tsx)). Its numbers come from `getAbout` in [`lib/about.ts`](lib/about.ts). Each heading links to its chart as a story image. In the profile, between the collection and the wishlist, [`RandomPick`](components/RandomPick/index.tsx) draws a record in the browser on each visit and on its own shuffle button, like the shuffle button (`pickRandom`, skipping records in transit), and shows it with `VinylDetails` in its `preview` version, the panel without the tracklist, so it makes no request. Around it, the 20 newest records of the collection and of the wishlist each show in a [`RecordRow`](components/RecordRow/index.tsx) that scrolls sideways. It reuses `RecordCard`, whose list view styles skip any `ul` with `data-row`; a card opens the same panel, under its row (`useOpenRecord`), and only one is open across both rows.
  - [`collection/`](app/[lang]/collection/page.tsx): the whole collection.
  - [`collection/recent/`](app/[lang]/collection/recent/page.tsx): the collection in sections by acquisition date, like Recently Added in Apple Music.
  - [`collection/shelf/`](app/[lang]/collection/shelf/page.tsx): the whole collection, opened in the shelf view (see VinylList) whatever the saved one is. Picking another view there goes to `/collection`. It always starts with the sidebar hidden and the layout at full width; changing either there isn't saved, and leaving the page restores the saved choices.
  - [`wantlist/`](app/[lang]/wantlist/page.tsx).
- **[`collection/[filter]/[value]/`](app/[lang]/collection/[filter]/[value]/page.tsx):** folder, country, artist, style, format, release-year, acquisition-year, status and shelf listings.
  - They are pre-rendered from `getFilterPaths` in `lib/utils.ts`, the same paths the sidebar links to and the sitemap lists.
  - The page and its `generateMetadata` share `getFilteredList` in [`lib/filters.ts`](lib/filters.ts).
- **[`vinyl/[...slug]/`](app/[lang]/vinyl/[...slug]/page.tsx):** record detail.
  - Every record is rendered in the build (`generateStaticParams` lists the collection and the wishlist; any other URL is a 404), without its tracklist: `RecordPage` loads it in the browser through `loadTracklist`.
  - The segment count tells the two cases apart: `id/instanceId/title` is a collection copy (shows your notes), `id/title` is a wishlist record (shows store links). `isCollectionSlug` in `lib/utils.ts` is the one place that decides.
  - Inside the site, `VinylList` opens a record in place instead (see below). This page is what a reload, a shared link or a QR code reaches.
  - Its [layout](app/[lang]/vinyl/[...slug]/layout.tsx) gives the record the header of its list (collection or wishlist, with the same count and search; Enter opens the list filtered) and selects that list in the sidebar.
- **[`not-found.tsx`](app/[lang]/not-found.tsx):** the translated 404 inside the app shell. It serves `notFound()`, and any URL no route matches through the catch-all [`[...missing]/`](app/[lang]/[...missing]/page.tsx).
- **[`random/`](app/[lang]/random/route.ts) and [`random/wantlist/`](app/[lang]/random/wantlist/route.ts):** dynamic redirects to a random record (`/random?country=ar` limits it to a country).
  - They are meant to be printed as QR codes, so they stay uncached and out of `robots.txt`.
  - They make no Discogs request: they pick from [`random/list`](app/[lang]/random/list/route.ts), a JSON of record URLs (the collection, by country, and the wishlist) built with the site in the default locale only and fetched from their own origin (`lib/random.ts`).
  - The shuffle button inside the site doesn't use them. It picks from the list on screen, filter and search included.
  - Both skip the collection records that are still in transit (`isInTransit` in `lib/utils.ts`).
  - The old `/wishlist/random` redirects to the new one in `next.config.ts`.
- **[`sitemap.ts`](app/sitemap.ts):** lists the pages, the filter paths and every record. It needs `SITE_URL` for absolute URLs and is empty without it.

## Components

### Library

Each page wraps its content in [`Library`](components/Library/index.tsx), the app shell modeled on Apple Music.

- **Desktop.** A sidebar with:
  - the window controls;
  - [`Filters`](components/Filters/index.tsx): a collapsible "Collection" section with all records and with artists, their countries, genres, formats, years, status and shelves as disclosure groups, then "Lists" with the wishlist and the Discogs folders;
  - the Discogs profile pinned at the bottom, linking to `/`.
- **Phones.** It follows the iOS app:
  - `Filters` moves into a bottom [`Sheet`](components/Sheet/index.tsx), a `popover` shown in place from 768px.
  - The sheet opens from the menu button beside each page's title in [`PageHeader`](components/PageHeader/index.tsx). The home page has no title bar, so `Intro` has the button. The sheet holds the language and theme buttons next to its close button. Dragging it down closes it ([`useDragToClose`](components/Sheet/hooks/useDragToClose.ts)).
  - [`Header`](components/Header/index.tsx) is the floating tab bar, with the Discogs avatar linking to `/`. It highlights the page's `current`, not the URL, so opening a record in place doesn't change it.

### VinylList

List pages add [`VinylList`](components/VinylList/index.tsx), a client component that owns search ([`SearchBox`](components/SearchBox/index.tsx), the only search field) and keeps the query in `?s=`.

A record opens in a panel inside the list, on phones and desktop alike. The URL moves to the record's `/vinyl/…` with `history.pushState`, and Next keeps the list rendered. So back and forward close and reopen it, and a reload opens the record page.

Its files:

- [`index.tsx`](components/VinylList/index.tsx): the header (a [`ShareLink`](components/ShareLink/index.tsx) like the About headings', shuffle, sort and view menu, search), the sections, and where the panel goes in the grid (after the row of the open card, with a notch under it).
- [`hooks/useOpenRecord.ts`](components/VinylList/hooks/useOpenRecord.ts): the open record, read from the URL. It also handles:
  - opening and closing through history;
  - Escape;
  - focus: into the panel on open, back to the card on close;
  - the tab title;
  - loading the tracklist through `loadTracklist`. The rest of the panel shows at once from the list.
- [`hooks/useListQuery.ts`](components/VinylList/hooks/useListQuery.ts): search and sort in the URL.
- [`hooks/useListView.ts`](components/VinylList/hooks/useListView.ts): grid, list or shelf, saved like the theme as `data-view` on `<html>`. `useLetterGroups` saves "Group by initial" the same way as `data-letters`: the grid and the list get a heading per letter when sorted by artist or title.
- [`Shelf`](components/Shelf/index.tsx): the shelf view, in 3D with CSS transforms, of whatever the list shows (filter, search and sort included). The scroll position becomes the `--position` variable each record's transform is computed from, and only the records around it are in the DOM. `data-shelf` on `<html>` picks the layout: a crate (scrolls down) on upright phones, a curved shelf (scrolls sideways) otherwise. A header button switches it without saving. The panel opens under it, and the shelf turns to the open record. While the panel is open the shelf is locked: it can't be scrolled, and the other records and the letters don't respond.
- [`components/LetterIndex`](components/VinylList/components/LetterIndex/index.tsx): the alphabet down the right side of the grid and list views, only when they are sorted by artist or title (`getLetter`). Letters without records are disabled. In a wishlist with priorities, their icon (`PRIORITY`) comes before the letters and leads to the start of the list. A click or a drag jumps to the first record of a letter, and the letter being read is marked (in the grid, the one that starts the row). The buttons are [`Letters`](components/Letters/index.tsx), the same ones as the shelf's.
- [`components/RecordCard`](components/VinylList/components/RecordCard/index.tsx) and [`components/RecordPanel`](components/VinylList/components/RecordPanel/index.tsx): a card, with an icon for its `Status` beside the title (`STATUS_ICONS`), and the open panel.
- [`search.ts`](components/VinylList/search.ts): the Fuse.js search.

### Record visuals

- [`VinylDetails`](components/VinylDetails/index.tsx) is the record itself, in the panel and on its page. In the panel its top corner has the close button (`onClose`). On its page it has no colored background and follows the theme's colors (`plain`).
- [`Sleeve`](components/Sleeve/index.tsx) and [`Vinyl`](components/Vinyl/index.tsx) draw the record, which keeps spinning unless the visitor prefers reduced motion. What comes out of the sleeve follows `getMedia` in `lib/utils.ts`: a record, a CD (`isCd`), a [`Cassette`](components/Cassette/index.tsx) or, with no physical media, an [`AudioFile`](components/AudioFile/index.tsx) labeled by `getFileType`. A box set is drawn as a box by [`BoxSet`](components/BoxSet/index.tsx), its sides in the cover's predominant color; any other format shows only the cover. The cards' hover (`data-media`) and the story images (`Sleeve` in [`lib/brand/images.tsx`](lib/brand/images.tsx)) follow it too, except that a story shows only the cover of a file or a box set.

## Custom fields

The collection reads Discogs custom fields by their exact English name:

| Field              | Use                                                                               |
| ------------------ | --------------------------------------------------------------------------------- |
| `Acquisition Date` | Sorting and the "acquired on" date                                                |
| `Artist Country`   | `/collection/country/…` listings, the sidebar's countries, the world map          |
| `Media Color`      | Record tint                                                                       |
| `Shelf`            | Numbered physical shelf; sidebar group and `/collection/shelf/…` listings         |
| `Status`           | Sidebar group, `/collection/status/…` listings, card icons and what shuffle skips |
| `Streaming URL`    | Album link behind the "Listen" button, hidden when empty                          |

- **Wishlist.** Wishlist items have no custom fields, so their links live in the want's notes as `[name:value]` pairs (`getNoteLink` in `lib/utils.ts`): `[streamingUrl:…]` is the "Listen" link and `[purchaseLink:…]` replaces the store search menu with a "Buy" button. The notes can also hold tags: a `#priority` tag (`isPriority` in `lib/utils.ts`) puts the want at the top of every sort, in its own "Priorities" section with the rest below a line, and marks its card, panel and page with a double chevron. Searching a `#tag` finds the wants that carry it (`searchRecords`); other searches also look in the notes, the collection's custom field values included.
- **Renaming.** Renaming a field in Discogs turns its feature off without warning.
- **Visible fields.** Every field is private in Discogs, which the owner's token still reads. The detail page and the story show only `Status`, `Media Condition`, `Sleeve Condition` and `Notes`, listed with their translated labels in `getVisibleFields` in `lib/utils.ts`.
- **Status values.** The `Status` options are translated too, mapped from their exact Discogs text in `getStatusLabel`. The `/collection/status/…` URL keeps the Discogs text, so it is the same in every language. Renaming an option in Discogs, or adding one, shows it untranslated until the map has it.

## Icons and images

All icons and images are drawn in code from [`lib/brand/`](lib/brand); there are no image files.

- [`icon.ts`](lib/brand/icon.ts) has the SVG icon (half a record coming out of a slot) and record, and the colors (`BRAND`). The accent is `ACCENT_COLOR`; for text on each theme `adaptAccent` keeps its hue and changes its lightness until it contrasts with the background. The root layout passes them to `globals.css` as variables on `<html>`. The grays and the colors that tell rankings and months apart don't depend on it.
- [`images.tsx`](lib/brand/images.tsx) has the share layout and `createIcon`, which writes `APP_NAME` under the icon's record, except in the favicon.
- [`stories.tsx`](lib/brand/stories.tsx) has the charts and the lists as stories.

They are served as route handlers in [`app/[lang]/images/`](app/[lang]/images), not as Next's metadata files.

**The same in every language.** These are linked without a locale (`/images/icon/32`) and reach `app/[lang]` through `proxy.ts`:

- [`icon/[size]/`](app/[lang]/images/icon/[size]/route.tsx): favicon and manifest sizes (`ICON_SIZES`);
- [`apple-icon/`](app/[lang]/images/apple-icon/route.tsx);
- [`maskable-icon/`](app/[lang]/images/maskable-icon/route.tsx), for Android;

The layout's metadata links the icons; the manifest links the rest.

**Translated.**

- [`opengraph-image/`](app/[lang]/images/opengraph-image/route.tsx): the site's share image, linked from the layout and inherited by every page, a record's included.
- [`story/about/[name]/`](app/[lang]/images/story/about/[name]/route.tsx): two kinds of story, told apart by the path, since Next allows one dynamic name per level.
  - `/decades`: one chart of the collection's stats as a story of the same size, drawn in [`stories.tsx`](lib/brand/stories.tsx). `getCharts` in `lib/about.ts` says which charts have data, and those are drawn in the build; any other is a 404.
  - `/2026`: the layout of `story/about/` with what changed in that year, one for each year with acquisitions (`getChanges` in `lib/about.ts`). The totals are the ones at the end of the period with what it added, beside the records acquired in that year; the styles, artists and countries count only the year's records. A year without records is a 404. It leaves out the wishlist, since Discogs only gives its current state. Records that left the collection aren't counted, for the same reason.
- [`story/about/`](app/[lang]/images/story/about/route.tsx): all of the home page in one story, opened by its URL since no page links to it: the total and its growth, the other numbers, the top three styles and artists, and the map beside the top three countries. `AboutStoryImage` in `stories.tsx` draws it.
- [`story/recent/[[...n]]/`](app/[lang]/images/story/recent/[[...n]]/route.tsx): the newest records as a story, 9 at `/recent` and N at `/recent/N` (1 to 9, any other is a 404), all drawn in the build. At `/recent/1` the record is laid out like a record story under the title, so with its country and visible custom fields. More records show without country or fields: 2 or 3 as rows with the sleeve beside the details, 4 in a 2×2 grid, from 5 in 3 columns, every record with its vinyl out, each with its title, artist, year, styles and date.
- [`story/`](app/[lang]/images/story/route.tsx) and [`story/wantlist/`](app/[lang]/images/story/wantlist/route.tsx): a list's title, count and newest covers as a story. `createListStory` in `stories.tsx` draws both. Up to nine covers show in full; a fuller list gets a fourth row that fades out.
- [`story/weeks/`](app/[lang]/images/story/weeks/route.tsx): the 2027 weekly challenge as a story, only for the folder in `WEEKS_FOLDER_ID` (`lib/utils.ts`) and linked from its title. It has its own title instead of the folder's name and a numbered square per week, each month in its color and opened by a square with its abbreviation (each week counts for the month of its Monday, 52 in all). A record goes to the month of its `Acquisition Date`, so a pre-order can carry its release month; within a month the oldest comes first, ties in the order Discogs added them, and free squares show the week's number. Records beyond the month's weeks show as "+1" under its abbreviation, and those dated outside the year are left out. It is also drawn by `createListStory`. An account without that folder gets a 404.

The story links are `nofollow`, and `robots.txt` disallows `/images/story` with and without a locale. A story takes a second or more of CPU to draw and is meant to be opened by a person, not crawled. Covers have no shadow: the blur took up to half of that.

The records in the recent story get their data from [`lib/brand/record.ts`](lib/brand/record.ts). Stories also show the Discogs avatar beside the app name (`loadAvatar` in [`lib/brand/avatar.ts`](lib/brand/avatar.ts)). All of them show the host of `SITE_URL` when it is set.

**Fonts.** Text is Geist, regular and bold, from [`lib/brand/fonts/`](lib/brand/fonts) (OFL, license alongside), loaded by `loadFonts()`. The renderer only ships the regular weight.

## Shared helpers

[`lib/utils.ts`](lib/utils.ts) holds:

- `createVinylLink`, the one place that builds `/vinyl/…` URLs;
- `isCollectionSlug`;
- `getFilterPaths`;
- the slug and country-folder helpers;
- the stats calculation, which `getAbout` in [`lib/about.ts`](lib/about.ts) puts together.

## Dependabot

[`.github/workflows/dependabot.yml`](.github/workflows/dependabot.yml) runs `yarn lint` and `tsc` on Dependabot PRs and squash-merges the minor and patch ones. Majors stay manual.

- **Update type.** An indirect (lockfile-only) dependency has no `update-type:` in its commit. Its type comes from comparing `from X to Y`: same major, and same minor when the major is 0.
- **Schedule.**
  - The cron runs Fridays at 20:17 Bahia time. Dependabot opens its weekly PRs on Monday, so their checks have the week to finish and a breaking merge lands on the weekend.
  - It runs off the top of the hour, because GitHub delays or drops scheduled runs at `:00`.
  - Minor and patch updates arrive grouped in one PR ([`.github/dependabot.yml`](.github/dependabot.yml)).
- **Merging.** It doesn't use branch protection or `gh pr merge --auto`: the merge happens inside the job, after the checks.
  - Before merging, the job waits for every other check on the PR (other workflows and Vercel). Only a failed one blocks; cancelled is fine.
  - It lists them with `gh pr checks`, which is why the workflow declares `actions`, `checks` and `statuses` read permissions. Without them the step fails with "Resource not accessible by integration" and nothing is merged.
- **TypeScript.** `typescript` major updates are ignored in `.github/dependabot.yml` until TypeScript 7.1 ships and typescript-eslint and Next support it.
