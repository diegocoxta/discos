const COUNTRIES_WITH_THE =
  "AE AX BQ BS CC CF CK DO EU EZ FK FO GB GM GS HM IC IO KM KY MH MP MV NL PH PN PS SB SC TC TF UK UM UN US VG VI";

const en = {
  appDescription: "My little vinyl collection",
  records: (count: number) => `${count} ${count === 1 ? "record" : "records"}`,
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

  welcome: "Welcome",
  welcomeClose: "Close the welcome message",
  about: "About my vinyl collection",
  changedIn: (period: string) => `What changed in ${period}`,
  moreInfo: "More information",
  hello: (name: string) => `Hi, I'm ${name}.`,

  recentDescription: "The records in the collection in the order they arrived.",
  wishlistDescription: "The records I'm still looking for.",
  aboutDescription:
    "Numbers and trivia from my record collection: artists, styles, decades and countries.",
  inCollection: "In the collection",
  uncategorized: "Uncategorized",
  countryArtists: (code: string, country: string) =>
    `Artists from ${COUNTRIES_WITH_THE.split(" ").includes(code) ? "the " : ""}${country}`,
  acquiredIn: (year: string) => `Acquired in ${year}`,
  releasedIn: (year: string) => `Released in ${year}`,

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
  thisMonth: "This Month",
  last3Months: "Last 3 Months",
  last6Months: "Last 6 Months",
  thisYear: "This Year",
  undated: "No date",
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
  listen: "Listen",
  listenOn: (service: string) => `Listen on ${service}`,
  streaming: "streaming",
  priority: "Priority",
  viewOnDiscogs: "View on Discogs",
  share: "Share",
  tracks: "Tracks",
  side: (side: string) => `Side ${side}`,
  tracksFailed: "The tracklist couldn't be loaded.",
  sleeveCondition: "Sleeve condition",
  mediaCondition: "Media condition",
  notes: "Notes",

  follow: "Follow me on Discogs",
  summary: "Summary",
  total: "Records in the Collection",
  differentArtists: "Different artists",
  onWishlist: "On the wishlist",
  favoriteDecade: "Favorite decade",
  since: "Collecting since",
  value: "Collection value",
  valueNote: "based on sales in the Discogs Marketplace",
  minimum: "Minimum",
  median: "Median",
  maximum: "Maximum",
  growth: "Growth",
  growthLabel: "Collection growth. Use the arrow keys to see each month.",
  addedInMonth: (count: number) =>
    count > 0 ? `+${count} this month` : "None this month",
  styles: "Styles",
  stylesNote: "a record can have more than one style",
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

  madeBy: (name: string) => `Made by ${name}.`,
  dataFrom: "The data comes from",
  account: "my Discogs account",
  updated: (time: string) => `updated ${time}`,
  source: "Source code on GitHub",

  unavailableTitle: "Discogs isn't answering",
  unavailableDescription:
    "The records come from Discogs, which is down or busy right now. Try again in a minute.",
  retry: "Try again",
  retryIn: (seconds: number) => `Trying again in ${seconds}s`,

  notFoundTitle: "Page not found",
  notFoundDescription:
    "This address doesn't exist, or the record has left the collection.",
  notFoundLink: "See the collection",
};

export type Dictionary = typeof en;

export default en;
