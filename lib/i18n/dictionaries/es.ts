import type { Dictionary } from "./en";

const es: Dictionary = {
  records: (count: number) => `${count} ${count === 1 ? "disco" : "discos"}`,
  close: "Cerrar",
  site: {
    title: (name?: string) =>
      name
        ? `discos. — la colección de vinilos de ${name}`
        : "discos. — mi colección de vinilos",
    description: (name?: string) =>
      name
        ? `La colección personal de discos de vinilo de ${name}: lo que está en la Colección y lo que todavía está en la lista de deseos.`
        : "Mi colección personal de discos de vinilo: lo que está en la Colección y lo que todavía está en la lista de deseos.",
    shareImage: (name?: string) =>
      name ? `La colección de vinilos de ${name}` : "Mi colección de vinilos",
  },
  pages: {
    collection: {
      title: "Colección",
      subtitle: (count: number) => `${es.records(count)} en la colección`,
    },
    recent: {
      title: "Agregados recientemente",
      description: "Los discos de la colección en el orden en que llegaron.",
    },
    wishlist: {
      title: "Lista de deseos",
      description: "Los discos que todavía estoy buscando.",
      subtitle: (count: number) =>
        `${es.records(count)} que todavía no ${count === 1 ? "está" : "están"} en la colección`,
    },
    about: {
      title: "Sobre la colección",
      description:
        "Números y curiosidades de mi colección de discos: artistas, estilos, décadas y países.",
    },
    filter: {
      folderAll: "En la colección",
      folderUncategorized: "Sin categoría",
      acquired: (year: string) => `Adquiridos en ${year}`,
      released: (year: string) => `Lanzados en ${year}`,
    },
  },
  nav: {
    label: "Navegación",
    browse: "Explorar la colección",
    about: "Sobre",
    all: "Todos",
    recent: "Agregados recientemente",
    wishlist: "Lista de deseos",
    artists: "Artistas",
    genres: "Géneros",
    released: "Año de lanzamiento",
    acquired: "Año de adquisición",
    collection: "Colección",
    lists: "Listas",
  },
  tabs: {
    sections: "Secciones",
    collection: "Colección",
    wishlist: "Deseos",
    backTo: (tab: string) => `Volver a ${tab}`,
  },
  search: {
    label: "Buscar",
    clear: "Borrar búsqueda",
    site: "Buscar disco o artista",
    list: (title: string) => `Buscar en ${title}`,
  },
  list: {
    random: "Abrir un disco al azar",
    noResultsFor: (query: string) => `Ningún resultado para «${query}»`,
    noResults: "Ningún resultado.",
    loadFailed: "No se pudo cargar este disco.",
    openPage: "Abrir la página",
    cover: (title: string) => `Portada del disco ${title}`,
    artistRecords: (artist: string) => `Ver los discos de ${artist}`,
    searchArtist: (artist: string) => `Buscar ${artist}`,
    loading: "Cargando discos",
    acquiredDate: "Fecha de adquisición",
    wishlistDate: "Fecha en la lista",
    sections: {
      thisMonth: "Este mes",
      last3Months: "Últimos 3 meses",
      last6Months: "Últimos 6 meses",
      thisYear: "Este año",
      undated: "Sin fecha",
    },
  },
  sort: {
    label: "Ver y ordenar",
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
  },
  record: {
    listen: "Escuchar",
    listenOn: (service: string) => `Escuchar en ${service}`,
    streaming: "streaming",
    discogs: "Ver en Discogs",
    find: "Buscar",
    side: (side: string) => `Lado ${side}`,
    tracks: "Canciones",
    loading: "Cargando disco",
    fields: {
      Color: "Color",
      "Acquisition Date": "Fecha de adquisición",
      "Acquisition Location": "Lugar de adquisición",
      "Sleeve Condition": "Estado de la funda",
      "Media Condition": "Estado del disco",
    },
  },
  window: {
    theme: "Cambiar entre tema claro y oscuro",
    sidebar: "Mostrar u ocultar la barra lateral",
    layout: "Cambiar entre ventana centrada y ancho completo",
    language: "Idioma",
  },
  stats: {
    summary: "Resumen",
    total: "Discos en la Colección",
    artists: "Artistas distintos",
    wishlist: "En la lista de deseos",
    favoriteDecade: "Década favorita",
    since: "Coleccionando desde",
    growth: "Crecimiento",
    growthLabel:
      "Crecimiento de la colección. Usa las flechas para ver cada mes.",
    addedInMonth: (count: number) =>
      count > 0 ? `+${count} en el mes` : "Ninguno en el mes",
    styles: "Estilos",
    stylesNote: "un disco puede tener más de un estilo",
    decades: "Décadas",
    topDecade: "Década con más discos",
    decadeShare: (count: number, percent: number) =>
      `${es.records(count)} · ${percent}% de la colección`,
    decade: (decade: number) => `Años ${decade < 2000 ? decade % 100 : decade}`,
    artistsTitle: "Artistas",
    artistsNote: (count: number) => `de ${count} artistas`,
    countries: "Países",
    countriesNote: (countries: number, records: number) =>
      `${countries} ${countries === 1 ? "país" : "países"} · ${es.records(records)}`,
    mapLabel: "Mapa de los países de la colección",
  },
  about: {
    title: "Mi colección de discos",
    follow: "Sígueme en Discogs",
    hello: (name: string) => `Hola, soy ${name}.`,
  },
  welcome: {
    label: "Bienvenida",
    title: "Te doy la bienvenida a mi colección",
    more: "Sobre la colección",
    close: "Cerrar la bienvenida",
  },
  footer: {
    madeBy: (name: string) => `Hecho por ${name}.`,
    dataFrom: "Los datos vienen de",
    account: "mi cuenta de Discogs",
    source: "Código fuente en GitHub",
  },
  unavailable: {
    title: "Discogs no responde",
    description:
      "Los discos vienen de Discogs, que está caído o saturado ahora. Vuelve a intentarlo en un minuto.",
    retry: "Reintentar",
  },
};

export default es;
