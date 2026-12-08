const en = {
  records: (count: number) => `${count} ${count === 1 ? "record" : "records"}`,
  close: "Close",
  site: {
    title: (name?: string) =>
      name
        ? `discos. — ${name}'s vinyl collection`
        : "discos. — my vinyl collection",
    description: (name?: string) =>
      name
        ? `${name}'s personal vinyl collection: the records in the Collection and the ones still on the wishlist.`
        : "My personal vinyl collection: the records in the Collection and the ones still on the wishlist.",
    shareImage: (name?: string) =>
      name ? `${name}'s vinyl collection` : "My vinyl collection",
  },
  pages: {
    collection: {
      title: "Collection",
      subtitle: (count: number) => `${en.records(count)} in the collection`,
    },
    recent: {
      title: "Recently Added",
      description: "The records in the collection in the order they arrived.",
    },
    wishlist: {
      title: "Wishlist",
      description: "The records I'm still looking for.",
      subtitle: (count: number) =>
        `${en.records(count)} not in the collection yet`,
    },
    about: {
      title: "About the collection",
      description:
        "Numbers and trivia from my record collection: artists, styles, decades and countries.",
    },
    filter: {
      folderAll: "In the collection",
      folderUncategorized: "Uncategorized",
      acquired: (year: string) => `Acquired in ${year}`,
      released: (year: string) => `Released in ${year}`,
    },
  },
  nav: {
    label: "Navigation",
    browse: "Browse the collection",
    about: "About",
    all: "All",
    recent: "Recently Added",
    wishlist: "Wishlist",
    artists: "Artists",
    genres: "Genres",
    released: "Release year",
    acquired: "Year acquired",
    collection: "Collection",
    lists: "Lists",
  },
  tabs: {
    sections: "Sections",
    collection: "Collection",
    wishlist: "Wishlist",
    backTo: (tab: string) => `Back to ${tab}`,
  },
  search: {
    label: "Search",
    clear: "Clear search",
    site: "Search records or artists",
    list: (title: string) => `Search ${title}`,
  },
  list: {
    random: "Open a random record",
    noResultsFor: (query: string) => `No results for “${query}”`,
    noResults: "No results.",
    loadFailed: "This record couldn't be loaded.",
    openPage: "Open its page",
    cover: (title: string) => `Cover of ${title}`,
    artistRecords: (artist: string) => `See records by ${artist}`,
    searchArtist: (artist: string) => `Search for ${artist}`,
    loading: "Loading records",
    acquiredDate: "Date acquired",
    wishlistDate: "Date added",
    sections: {
      thisMonth: "This Month",
      last3Months: "Last 3 Months",
      last6Months: "Last 6 Months",
      thisYear: "This Year",
      undated: "No date",
    },
  },
  sort: {
    label: "View and sort",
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
  },
  record: {
    listen: "Listen",
    listenOn: (service: string) => `Listen on ${service}`,
    streaming: "streaming",
    discogs: "View on Discogs",
    find: "Search",
    side: (side: string) => `Side ${side}`,
    tracks: "Tracks",
    loading: "Loading record",
    fields: {
      Color: "Color",
      "Acquisition Date": "Acquired",
      "Acquisition Location": "Acquired at",
      "Sleeve Condition": "Sleeve condition",
      "Media Condition": "Media condition",
    } as Record<string, string>,
  },
  window: {
    theme: "Switch between light and dark theme",
    sidebar: "Show or hide the sidebar",
    layout: "Switch between centered window and full width",
    language: "Language",
  },
  stats: {
    summary: "Summary",
    total: "Records in the Collection",
    artists: "Different artists",
    wishlist: "On the wishlist",
    favoriteDecade: "Favorite decade",
    since: "Collecting since",
    growth: "Growth",
    growthLabel: "Collection growth. Use the arrow keys to see each month.",
    addedInMonth: (count: number) =>
      count > 0 ? `+${count} this month` : "None this month",
    styles: "Styles",
    stylesNote: "a record can have more than one style",
    decades: "Decades",
    topDecade: "Decade with the most records",
    decadeShare: (count: number, percent: number) =>
      `${en.records(count)} · ${percent}% of the collection`,
    decade: (decade: number) => `${decade}s`,
    artistsTitle: "Artists",
    artistsNote: (count: number) => `of ${count} artists`,
    countries: "Countries",
    countriesNote: (countries: number, records: number) =>
      `${countries} ${countries === 1 ? "country" : "countries"} · ${en.records(records)}`,
    mapLabel: "Map of the collection's countries",
  },
  about: {
    title: "My record collection",
    follow: "Follow me on Discogs",
    hello: (name: string) => `Hi, I'm ${name}.`,
  },
  welcome: {
    label: "Welcome",
    title: "Welcome to my collection",
    more: "About the collection",
    close: "Close the welcome message",
  },
  footer: {
    madeBy: (name: string) => `Made by ${name}.`,
    dataFrom: "The data comes from",
    account: "my Discogs account",
    source: "Source code on GitHub",
  },
  unavailable: {
    title: "Discogs isn't answering",
    description:
      "The records come from Discogs, which is down or busy right now. Try again in a minute.",
    retry: "Try again",
  },
};

export type Dictionary = typeof en;

export default en;
