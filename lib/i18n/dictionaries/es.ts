import type { Dictionary } from "./en";

const es: Dictionary = {
  appDescription: "Mi pequeña colección de vinilos",
  records: (count: number) => `${count} ${count === 1 ? "disco" : "discos"}`,
  close: "Cerrar",

  theme: "Cambiar entre tema claro y oscuro",
  sidebar: "Mostrar u ocultar la barra lateral",
  layout: "Cambiar entre ventana centrada y ancho completo",
  language: "Idioma",

  navigation: "Navegación",
  browse: "Explorar la colección",
  collection: "Colección",
  all: "Todos",
  recent: "Agregados recientemente",
  artists: "Artistas",
  genres: "Géneros",
  releaseYear: "Año de lanzamiento",
  acquisitionYear: "Año de adquisición",
  lists: "Listas",
  wishlist: "Lista de deseos",
  aboutLink: "Sobre",

  sections: "Secciones",
  wishlistTab: "Deseos",
  search: "Buscar",
  searchClear: "Borrar búsqueda",
  searchIn: (title: string) => `Buscar en ${title}`,

  welcome: "Bienvenida",
  welcomeClose: "Cerrar la bienvenida",
  about: "Sobre la colección",
  moreInfo: "Más información",
  hello: (name: string) => `Hola, soy ${name}.`,

  collectionSubtitle: (count: number) => `${es.records(count)} en la colección`,
  recentDescription: "Los discos de la colección en el orden en que llegaron.",
  wishlistDescription: "Los discos que todavía estoy buscando.",
  wishlistSubtitle: (count: number) =>
    `${es.records(count)} que todavía no ${count === 1 ? "está" : "están"} en la colección`,
  aboutDescription:
    "Números y curiosidades de mi colección de discos: artistas, estilos, décadas y países.",
  inCollection: "En la colección",
  uncategorized: "Sin categoría",
  acquiredIn: (year: string) => `Adquiridos en ${year}`,
  releasedIn: (year: string) => `Lanzados en ${year}`,

  random: "Abrir un disco al azar",
  viewAndSort: "Ver y ordenar",
  viewAs: "Ver como",
  grid: "Cuadrícula",
  list: "Lista",
  sortBy: "Ordenar por",
  artist: "Artista",
  title: "Título",
  year: "Año",
  genre: "Género",
  ascending: "Ascendente",
  descending: "Descendente",

  loadingRecords: "Cargando discos",
  thisMonth: "Este mes",
  last3Months: "Últimos 3 meses",
  last6Months: "Últimos 6 meses",
  thisYear: "Este año",
  undated: "Sin fecha",
  cover: (title: string) => `Portada del disco ${title}`,
  artistRecords: (artist: string) => `Ver los discos de ${artist}`,
  searchArtist: (artist: string) => `Buscar ${artist}`,
  acquiredDate: "Fecha de adquisición",
  addedDate: "Fecha en la lista",
  noResults: "Ningún resultado.",
  noResultsFor: (query: string) => `Ningún resultado para «${query}»`,

  loadingRecord: "Cargando disco",
  listen: "Escuchar",
  listenOn: (service: string) => `Escuchar en ${service}`,
  streaming: "streaming",
  viewOnDiscogs: "Ver en Discogs",
  share: "Compartir",
  tracks: "Canciones",
  side: (side: string) => `Lado ${side}`,
  tracksFailed: "No se pudieron cargar las canciones.",
  color: "Color",
  acquisitionLocation: "Lugar de adquisición",
  sleeveCondition: "Estado de la funda",
  mediaCondition: "Estado del disco",

  follow: "Sígueme en Discogs",
  summary: "Resumen",
  total: "Discos en la Colección",
  differentArtists: "Artistas distintos",
  onWishlist: "En la lista de deseos",
  favoriteDecade: "Década favorita",
  since: "Coleccionando desde",
  growth: "Crecimiento",
  growthLabel:
    "Crecimiento de la colección. Usa las flechas para ver cada mes.",
  addedInMonth: (count: number) =>
    count > 0 ? `+${count} en el mes` : "Ninguno en el mes",
  styles: "Estilos",
  stylesNote: "un disco puede tener más de un estilo",
  artistsNote: (count: number) => `${count} artistas`,
  decades: "Décadas",
  topDecade: "Década con más discos",
  decade: (decade: number) => `Años ${decade < 2000 ? decade % 100 : decade}`,
  decadeShare: (count: number, percent: number) =>
    `${es.records(count)} · ${percent}% de la colección`,
  countries: "Países",
  countriesNote: (countries: number, records: number) =>
    `${countries} ${countries === 1 ? "país" : "países"} · ${es.records(records)}`,
  mapLabel: "Mapa de los países de la colección",

  madeBy: (name: string) => `Hecho por ${name}.`,
  dataFrom: "Los datos vienen de",
  account: "mi cuenta de Discogs",
  source: "Código fuente en GitHub",

  unavailableTitle: "Discogs no responde",
  unavailableDescription:
    "Los discos vienen de Discogs, que está caído o saturado ahora. Vuelve a intentarlo en un minuto.",
  retry: "Reintentar",
  retryIn: (seconds: number) => `Reintentando en ${seconds} s`,

  notFoundTitle: "Página no encontrada",
  notFoundDescription:
    "Esta dirección no existe, o el disco salió de la colección.",
  notFoundLink: "Ver la colección",
};

export default es;
