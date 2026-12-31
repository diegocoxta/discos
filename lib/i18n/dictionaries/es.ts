import type { Dictionary } from "./en";

const COUNTRY_PREPOSITIONS = {
  del: "BQ EH GB IO UK",
  "de la": "AC AQ BV CD CF CP CX DO EU EZ IM NF VA ZR",
  "de los": "AE NL PS TF",
  "de las": "AX BS CC CK FK FO GS HM KY MH MP PN SB TC UM UN VG VI",
};

const es: Dictionary = {
  appDescription: "Mi pequeña colección de vinilos",
  records: (count: number) => `${count} ${count === 1 ? "disco" : "discos"}`,
  recordsOf: (count: number, total: number) => `${count} de ${total} discos`,
  weeksTitle: (year: number) => `${year} en vinilos`,
  weeksSubtitle: "Un vinilo por semana",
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
  shelf: "Estante",
  shelves: "Estantes",
  artists: "Artistas",
  genres: "Géneros",
  formats: "Formatos",
  releaseYear: "Año de lanzamiento",
  acquisitionYear: "Año de adquisición",
  status: "Estado",
  statusInTransit: "En tránsito",
  statusUnplayed: "Sin escuchar",
  statusChecked: "Revisado",
  statusIssue: "Con problemas",
  lists: "Listas",
  wishlist: "Lista de deseos",
  aboutLink: "Sobre",

  sections: "Secciones",
  wishlistTab: "Deseos",
  search: "Buscar",
  searchClear: "Borrar búsqueda",
  searchIn: (title: string) => `Buscar en ${title}`,

  about: (name?: string) =>
    name ? `Colección de vinilos de ${name}` : "Mi colección de vinilos",
  changedIn: (period: string) => `Qué cambió en ${period}`,
  hello: (name: string) => `Hola, soy ${name}.`,

  recentDescription: "Los discos de la colección en el orden en que llegaron.",
  shelfDescription:
    "La colección en un estante 3D, para recorrer disco por disco.",
  wishlistDescription: "Los discos que todavía estoy buscando.",
  aboutDescription:
    "Números y curiosidades de mi colección de discos: artistas, estilos, décadas y países.",
  inCollection: "En la colección",
  uncategorized: "Sin categoría",
  countryArtists: (code: string, country: string) => {
    const preposition = Object.entries(COUNTRY_PREPOSITIONS).find(([, codes]) =>
      codes.split(" ").includes(code),
    )?.[0];
    return `Artistas ${preposition ?? "de"} ${country}`;
  },
  acquiredIn: (year: string) => `Adquiridos en ${year}`,
  releasedIn: (year: string) => `Lanzados en ${year}`,

  shelfMode: "Cambiar entre estante horizontal y cajón vertical",
  goToLetter: "Ir a la letra",
  random: "Abrir un disco al azar",
  viewAndSort: "Ver y ordenar",
  viewAs: "Ver como",
  grid: "Cuadrícula",
  list: "Lista",
  groupByLetter: "Agrupar por inicial",
  sortBy: "Ordenar por",
  artist: "Artista",
  title: "Título",
  year: "Año",
  genre: "Género",
  ascending: "Ascendente",
  descending: "Descendente",

  loadingRecords: "Cargando discos",
  upcoming: "Próximamente",
  thisMonth: "Este mes",
  lastMonth: "Mes pasado",
  last3Months: "Últimos 3 meses",
  last6Months: "Últimos 6 meses",
  thisYear: "Este año",
  undated: "Sin fecha",
  priorities: "Prioritarios",
  cover: (title: string) => `Portada del disco ${title}`,
  artistRecords: (artist: string) => `Ver los discos de ${artist}`,
  searchArtist: (artist: string) => `Buscar ${artist}`,
  shelfPosition: (position: number, letter: string, letterPosition: number) =>
    `Posición en el estante: ${position} en general, ${letterPosition} en ${letter}`,
  acquiredDate: "Fecha de adquisición",
  addedDate: "Fecha en la lista",
  added: (date: string) => `Agregado en ${date}`,
  noResults: "Ningún resultado.",
  noResultsFor: (query: string) => `Ningún resultado para «${query}»`,

  loadingRecord: "Cargando disco",
  buy: "Comprar",
  listen: "Escuchar",
  listenOn: (service: string) => `Escuchar en ${service}`,
  streaming: "streaming",
  priority: "Prioridad",
  viewOnDiscogs: "Ver en Discogs",
  viewInCollection: "Ver en la colección",
  share: "Compartir",
  tracks: "Canciones",
  side: (side: string) => `Lado ${side}`,
  tracksFailed: "No se pudieron cargar las canciones.",
  sleeveCondition: "Estado de la funda",
  mediaCondition: "Estado del disco",
  notes: "Notas",

  follow: "Sígueme en Discogs",
  profile: "Perfil",
  randomPick: "#randompick",
  pickAnother: "Sortear otro disco",
  stats: "Estadísticas",
  growth: "Crecimiento",
  previous: "Discos anteriores",
  next: "Más discos",
  total: "Discos en la Colección",
  differentArtists: "Artistas distintos",
  onWishlist: "En la lista de deseos",
  favoriteDecade: "Década favorita",
  since: "Coleccionando desde",
  genresNote: "un disco puede tener más de un género",
  artistsNote: (count: number) => `${count} artistas`,
  formatsNote: "un disco puede tener más de un formato",
  topFormat: "Formato con más discos",
  decades: "Décadas",
  topDecade: "Década con más discos",
  decade: (decade: number) => `Años ${decade < 2000 ? decade % 100 : decade}`,
  collectionShare: (count: number, percent: number) =>
    `${es.records(count)} · ${percent}% de la colección`,
  countries: "Países",
  countriesNote: (countries: number, records: number) =>
    `${countries} ${countries === 1 ? "país" : "países"} · ${es.records(records)}`,
  mapLabel: "Mapa de los países de la colección",

  updated: (time: string) => `actualizado ${time}`,

  unavailableTitle: "Discogs no responde",
  unavailableDescription:
    "Los discos vienen de Discogs, que está caído o saturado ahora. Vuelve a intentarlo en un minuto.",
  retry: "Reintentar",
  retryIn: (seconds: number) => `Reintentando en ${seconds} s`,

  refresh: "Actualizar",
  refreshPassword: "Contraseña",
  refreshShowPassword: "Mostrar contraseña",
  refreshSubmit: "Actualizar el sitio",
  refreshWrong: "Contraseña incorrecta.",
  refreshFailed: "No se pudo actualizar el sitio.",
  refreshStarted:
    "Sitio actualizado. Las páginas cambian en su próxima visita.",
  refreshBlocked: "Demasiados intentos. Inténtalo más tarde.",

  notFoundTitle: "Página no encontrada",
  notFoundDescription:
    "Esta dirección no existe, o el disco salió de la colección.",
  notFoundLink: "Ver la colección",
};

export default es;
