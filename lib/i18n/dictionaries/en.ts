const COUNTRIES_WITH_THE =
  "AE AX BQ BS CC CF CK DO EU EZ FK FO GB GM GS HM IC IO KM KY MH MP MV NL PH PN PS SB SC TC TF UK UM UN US VG VI";

const en = {
  appDescription: "My little vinyl collection",
  records: (count: number) => `${count} ${count === 1 ? "record" : "records"}`,
  recordsOf: (count: number, total: number) => `${count} of ${total} records`,
  weeksTitle: (year: number) => `${year} in vinyl`,
  weeksSubtitle: "One record a week",
  close: "Close",

  theme: "Switch between light and dark theme",
  sidebar: "Show or hide the sidebar",
  layout: "Switch between centered window and full width",
  language: "Language",

  navigation: "Navigation",
  browse: "Browse the collection",
  collection: "Collection",
  all: "All",
  recent: "Recently Added",
  shelf: "Shelf",
  artists: "Artists",
  genres: "Genres",
  releaseYear: "Release year",
  acquisitionYear: "Year acquired",
  status: "Status",
  statusInTransit: "In transit",
  statusUnplayed: "Not played yet",
  statusChecked: "Checked",
  statusIssue: "Has an issue",
  lists: "Lists",
  wishlist: "Wishlist",
  aboutLink: "About",

  sections: "Sections",
  wishlistTab: "Wishlist",
  search: "Search",
  searchClear: "Clear search",
  searchIn: (title: string) => `Search ${title}`,

  about: (name?: string) =>
    name ? `${name}'s vinyl collection` : "My vinyl collection",
  changedIn: (period: string) => `What changed in ${period}`,
  hello: (name: string) => `Hi, I'm ${name}.`,

  feed: "Recent activity",
  feedDescription:
    "The latest records added to the collection and the wishlist.",
  addedToCollection: "Added to the collection",
  addedToWishlist: "Added to the wishlist",

  recentDescription: "The records in the collection in the order they arrived.",
  shelfDescription:
    "The collection on a 3D shelf, to flip through record by record.",
  wishlistDescription: "The records I'm still looking for.",
  aboutDescription:
    "Numbers and trivia from my record collection: artists, styles, decades and countries.",
  inCollection: "In the collection",
  uncategorized: "Uncategorized",
  countryArtists: (code: string, country: string) =>
    `Artists from ${COUNTRIES_WITH_THE.split(" ").includes(code) ? "the " : ""}${country}`,
  acquiredIn: (year: string) => `Acquired in ${year}`,
  releasedIn: (year: string) => `Released in ${year}`,

  shelfMode: "Switch between horizontal shelf and vertical crate",
  random: "Open a random record",
  viewAndSort: "View and sort",
  viewAs: "View as",
  grid: "Grid",
  list: "List",
  sortBy: "Sort by",
  artist: "Artist",
  title: "Title",
  year: "Year",
  genre: "Genre",
  ascending: "Ascending",
  descending: "Descending",

  loadingRecords: "Loading records",
  upcoming: "Coming Soon",
  thisMonth: "This Month",
  last3Months: "Last 3 Months",
  last6Months: "Last 6 Months",
  thisYear: "This Year",
  undated: "No date",
  priorities: "Priorities",
  others: "Others",
  cover: (title: string) => `Cover of ${title}`,
  artistRecords: (artist: string) => `See records by ${artist}`,
  searchArtist: (artist: string) => `Search for ${artist}`,
  shelfPosition: (position: number, letter: string, letterPosition: number) =>
    `Shelf position: ${position} overall, ${letterPosition} in ${letter}`,
  acquiredDate: "Date acquired",
  addedDate: "Date added",
  added: (date: string) => `Added ${date}`,
  noResults: "No results.",
  noResultsFor: (query: string) => `No results for “${query}”`,

  loadingRecord: "Loading record",
  buy: "Buy",
  listen: "Listen",
  listenOn: (service: string) => `Listen on ${service}`,
  streaming: "streaming",
  priority: "Priority",
  viewOnDiscogs: "View on Discogs",
  viewInCollection: "View in the collection",
  share: "Share",
  tracks: "Tracks",
  side: (side: string) => `Side ${side}`,
  tracksFailed: "The tracklist couldn't be loaded.",
  sleeveCondition: "Sleeve condition",
  mediaCondition: "Media condition",
  notes: "Notes",

  follow: "Follow me on Discogs",
  summary: "Summary",
  randomPick: "#randompick",
  pickAnother: "Pick another record",
  previous: "Previous records",
  next: "More records",
  total: "Records in the Collection",
  differentArtists: "Different artists",
  onWishlist: "On the wishlist",
  favoriteDecade: "Favorite decade",
  since: "Collecting since",
  genresNote: "a record can have more than one genre",
  artistsNote: (count: number) => `${count} artists`,
  decades: "Decades",
  topDecade: "Decade with the most records",
  decade: (decade: number) => `${decade}s`,
  decadeShare: (count: number, percent: number) =>
    `${en.records(count)} · ${percent}% of the collection`,
  countries: "Countries",
  countriesNote: (countries: number, records: number) =>
    `${countries} ${countries === 1 ? "country" : "countries"} · ${en.records(records)}`,
  mapLabel: "Map of the collection's countries",

  updated: (time: string) => `updated ${time}`,

  unavailableTitle: "Discogs isn't answering",
  unavailableDescription:
    "The records come from Discogs, which is down or busy right now. Try again in a minute.",
  retry: "Try again",
  retryIn: (seconds: number) => `Trying again in ${seconds}s`,

  refresh: "Refresh",
  refreshPassword: "Password",
  refreshShowPassword: "Show password",
  refreshSubmit: "Refresh the site",
  refreshWrong: "Wrong password.",
  refreshFailed: "Could not refresh the site.",
  refreshStarted: "Site refreshed. Pages update on their next visit.",
  refreshBlocked: "Too many attempts. Try again later.",

  notFoundTitle: "Page not found",
  notFoundDescription:
    "This address doesn't exist, or the record has left the collection.",
  notFoundLink: "See the collection",
};

export type Dictionary = typeof en;

export default en;
