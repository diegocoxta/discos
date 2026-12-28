# discos.

A personal vinyl collection site powered by your [Discogs](https://www.discogs.com) account. It shows your collection and wishlist as a browsable shelf in an interface modeled on Apple Music, with search, folders, a detail page for each record, stats, and a "random record" button.

Live at [discos.diegocoxta.com](https://discos.diegocoxta.com).

## Why

Discogs is great for cataloging, but its interface isn't the nicest way to browse a collection. This project exists for two reasons:

- **A more modern UI** to view my collection, with sleeves front and center instead of tables.
- **A shuffle button** to pick what to listen to today. It's also available as a plain URL (`/random`), so it can live behind a QR code next to the turntable.

## Features

- **Collection and wishlist**, read from the Discogs API. Changes on Discogs show up within 15 minutes.
- **Apple Music-style layout:** a sidebar on desktop; on phones, a menu button beside each title, a bottom sheet with the filters and a floating tab bar.
- **Grid or list view**, remembered in the browser like the light/dark theme (which follows the system until you pick one). Both have an A to Z index to jump through them, and the view menu can group the records by letter.
- **Search** by title, artist, genre, style or year. The query lives in the URL (`/collection?s=rosalia`), so a search can be shared.
- **Folders** from your Discogs collection, plus artist and style routes.
- **Recently added** (`/collection/recent`): the collection in sections by acquisition date (coming soon for future dates, such as pre-orders, this month, last month, last 3 and 6 months, this year, then each year). `/images/story/recent` is an Instagram story image of the 9 newest records; `/images/story/recent/N` (1 to 9) shows the N newest. A single record shows its country and custom fields; 2 or 3 show as rows with the details beside each record, 4 in a 2×2 grid and from 5 in 3 columns, all with the vinyl out and each with its title, artist, year, styles and date.
- **Shelf** (`/collection/shelf`, or "View as" in any list): the records in 3D, with the same filters, search, sort and shuffle. Wide screens show a curved shelf of spines; upright phones show a crate whose records fall forward as you scroll. A button switches between the two.
- **Record details** in a panel inside the list (or a full page when opened directly): tracklist, styles, a "listen" button, and your own copy's notes, such as acquisition date, sleeve condition and vinyl color.
- **Wishlist notes** and search links for stores, for records you still want to buy.
- **Random record** at `/random` (optionally `/random?country=ar`) and `/random/wantlist`. Handy as a QR code taped to your turntable.
- **Home page** (`/`): your profile, a random record on each visit, the newest records in the collection and the wishlist, the collection's growth, top artists, genres and formats, a world map of your country folders and decades.
- **Installable** on the iPhone home screen, where it opens full screen like an app, with its own icon.
- **Sharing:** the collection, Recently Added, the wishlist and each chart on the home page have a share button beside their title that opens an Instagram story image. Links shared elsewhere show a preview image of the site (your newest covers), in the visitor's language.
- Profile name, avatar and bio come from your Discogs profile, so editing them on Discogs updates the site without a deploy.

The interface is in Portuguese, English and Spanish. The language comes from the browser (Portuguese when it's none of the three), and visitors can switch it from the button next to the theme toggle. The choice is saved in a cookie, and URLs stay the same in every language.

## Getting started

You need Node 24 (see [.nvmrc](.nvmrc)) and Yarn 1.x (`corepack enable yarn`).

```bash
git clone https://github.com/diegocoxta/discos.git
cd discos
yarn install
cp .env.example .env
```

Fill in `.env`:

| Variable           | Required | Description                                                                                                           |
| ------------------ | -------- | --------------------------------------------------------------------------------------------------------------------- |
| `DISCOGS_USERNAME` | yes      | The Discogs user whose collection and wishlist are shown. Must be public.                                             |
| `DISCOGS_TOKEN`    | yes      | A personal access token, generated at [discogs.com/settings/developers](https://www.discogs.com/settings/developers). |
| `SITE_URL`         | no       | Public URL of the site, used for absolute links in share previews and shown on the share images.                      |
| `APP_NAME`         | no       | Name of the site in titles, share images, the icon and the installed app. Defaults to `discos.`.                      |
| `ACCENT_COLOR`     | no       | Accent hex color, in quotes. The site, icon and share images take their tones from it. Defaults to `"#781e0e"`.       |
| `DISCOGS_API_URL`  | no       | Another address for the Discogs API, to test against a local mock without spending the rate limit.                    |

Then start the dev server:

```bash
yarn dev
```

`yarn dev` also opens Chrome through `open -a`, which only works on macOS. Elsewhere, run `yarn next dev` instead.

## Using your Discogs data

### Custom fields

The site reads custom fields from your Discogs collection to add details Discogs doesn't track. Create them under _Collection → Edit fields_ in Discogs, then fill them in on each record in your collection. Names are matched exactly and in English, so renaming a field in Discogs turns its feature off. None is required: without them, everything still works, just with less detail.

| Field              | Type     | Format             | Example                              |
| ------------------ | -------- | ------------------ | ------------------------------------ |
| `Acquisition Date` | Textarea | Date, `YYYY-MM-DD` | `2025-03-14`                         |
| `Color`            | Textarea | Hex color          | `#DEB5B9`                            |
| `Story`            | Textarea | Free text          | `Presente do meu pai.`               |
| `Streaming`        | Textarea | URL of the album   | `https://music.apple.com/br/album/…` |

#### `Acquisition Date`

When you got the record. It drives every date in the collection: sorting by acquisition, the _Year acquired_ group in the sidebar (`/collection/acquired/2025`), the sections of _Recently Added_ (`/collection/recent`), the growth line in the About story image and the "Collecting since" year on the home page. When the field is public, the detail panel also shows it as month and year. Records without it fall back to the date they were added to Discogs, which is fine for records added the day you bought them.

Use `YYYY-MM-DD`. It's read as a calendar date in UTC, so it never shifts by a day; other formats, such as `14/03/2025`, aren't understood and leave the record out of the date features.

#### `Color`

The color of the vinyl, as a hex code. It tints the record that slides out of the sleeve and the detail panel. Leave it empty for black vinyl. Any CSS color works, but hex is the safest.

#### `Story`

A short personal note about the record: where you found it, who gave it to you, why it matters. Shown as a quote on the detail page.

#### `Streaming`

A link to the album on a streaming service, behind the _Listen_ button on the detail page. The button names the service for Apple Music, Spotify, YouTube Music, Tidal and Deezer, and says "streaming" for any other site. Without a valid URL, the button is hidden.

#### Visibility and other fields

The site reads your collection with your own token, so these four fields work whether they are public or private in Discogs. Visibility only matters for the list of details on the detail page: every **public** field is listed there, except `Story` and `Streaming`, which have their own places. `Color`, `Acquisition Date`, `Acquisition Location`, `Sleeve Condition` and `Media Condition` get translated labels; any other field is listed under its own name.

### Wishlist

Wishlist items have no custom fields. Their notes show up on the wishlist cards, and the first URL in the notes becomes the _Listen_ button.

### Profile and folders

- **Bio:** shown at the top of the home page. Write it under _Settings → Profile_ on Discogs. It appears as written in every language. Without one, the site says hello with your name.
- **Country folders:** start a folder's name with the country's flag emoji (`🇧🇷 Brasil`, `🇦🇷 Argentina`) to mark it as a country. It then shows the flag in the sidebar, takes the country's name in the visitor's language and fills the world map on the home page. Folders without a flag stay as they are and are left off the map; without any country folder the section is hidden.

## Scripts

| Command      | What it does                |
| ------------ | --------------------------- |
| `yarn dev`   | Development server.         |
| `yarn build` | Production build.           |
| `yarn start` | Serve the production build. |
| `yarn lint`  | ESLint.                     |

The build fetches data from Discogs, so `DISCOGS_USERNAME` and `DISCOGS_TOKEN` must be set at build time too. If Discogs fails during a build (it allows about 60 requests per minute), the build fails and the previous deploy stays up: run it again a minute later.

## Deploying

The project is a standard Next.js app and runs on [Vercel](https://vercel.com) without extra setup. Set the environment variables above in your project settings. Set `SITE_URL` too, so share previews and the sitemap get absolute links.

### Making it yours

Everything about the collection comes from the environment variables and your Discogs account. A few things in the repository still point to the original project, so change them in your fork:

- `assignees` in [.github/dependabot.yml](.github/dependabot.yml): who Dependabot pull requests are assigned to.
- The live link at the top of this README.

The store links on wishlist records (Mercado Livre Brazil and Argentina, Amazon Brazil and US, and a Google search) are set in [components/VinylDetails/index.tsx](components/VinylDetails/index.tsx). Swap them for stores where you live.

## Contributing

Issues and pull requests are welcome. This is a personal project, so I may decline changes that don't fit how I use it. Before opening a PR:

- Run `yarn lint` and `yarn build`. Both must pass.
- Use [Conventional Commits](https://www.conventionalcommits.org/) (`type(scope): subject`).
- Keep diffs small and match the style of the surrounding code.

See [ARCHITECTURE.md](ARCHITECTURE.md) for how the code is organized.

## Credits

- Record data and cover images from the [Discogs API](https://www.discogs.com/developers).
- Built with [Next.js](https://nextjs.org), React and TypeScript.
- Search by [Fuse.js](https://www.fusejs.io), icons by [Lucide](https://lucide.dev), and the world map drawn with [d3-geo](https://d3js.org/d3-geo) and [world-atlas](https://github.com/topojson/world-atlas).
- Text in the share images set in [Geist](https://vercel.com/font), under the SIL Open Font License.
- The interface is modeled on Apple Music.

## Disclaimer

This project is not affiliated with or endorsed by Discogs. Record data and cover images are served by the Discogs API and are subject to the terms in the [Discogs API documentation](https://www.discogs.com/developers). Do not use this project to republish Discogs data in ways those terms forbid.

## License

[MIT](LICENSE)
