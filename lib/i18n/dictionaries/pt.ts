import type { Dictionary } from "./en";

const pt: Dictionary = {
  records: (count: number) => `${count} ${count === 1 ? "disco" : "discos"}`,
  close: "Fechar",
  site: {
    title: (name?: string) =>
      name
        ? `discos. — a coleção de vinis de ${name}`
        : "discos. — minha coleção de vinis",
    description: (name?: string) =>
      name
        ? `A coleção pessoal de discos de vinil de ${name}: o que está na Coleção e o que ainda está na lista de desejos.`
        : "Minha coleção pessoal de discos de vinil: o que está na Coleção e o que ainda está na lista de desejos.",
    shareImage: (name?: string) =>
      name ? `A coleção de vinis de ${name}` : "Minha coleção de vinis",
  },
  pages: {
    collection: {
      title: "Coleção",
      subtitle: (count: number) => `${pt.records(count)} na coleção`,
    },
    recent: {
      title: "Adicionados recentemente",
      description: "Os discos da coleção na ordem em que chegaram.",
    },
    wishlist: {
      title: "Lista de desejos",
      description: "Os discos que ainda estou procurando.",
      subtitle: (count: number) =>
        `${pt.records(count)} que ainda ${count === 1 ? "não está" : "não estão"} na coleção`,
    },
    about: {
      title: "Sobre a coleção",
      description:
        "Números e curiosidades da minha coleção de discos: artistas, estilos, décadas e países.",
    },
    filter: {
      folderAll: "Na coleção",
      folderUncategorized: "Sem categoria",
      acquired: (year: string) => `Adquiridos em ${year}`,
      released: (year: string) => `Lançados em ${year}`,
    },
  },
  nav: {
    label: "Navegação",
    browse: "Navegar pela coleção",
    about: "Sobre",
    all: "Todos",
    recent: "Adicionados recentemente",
    wishlist: "Lista de desejos",
    artists: "Artistas",
    genres: "Gêneros",
    released: "Ano de lançamento",
    acquired: "Ano de aquisição",
    collection: "Coleção",
    lists: "Listas",
  },
  tabs: {
    sections: "Seções",
    collection: "Coleção",
    wishlist: "Desejos",
    backTo: (tab: string) => `Voltar para ${tab}`,
  },
  search: {
    label: "Buscar",
    clear: "Limpar busca",
    site: "Buscar disco ou artista",
    list: (title: string) => `Buscar em ${title}`,
  },
  list: {
    random: "Abrir um disco aleatório",
    noResultsFor: (query: string) => `Nenhum resultado para "${query}"`,
    noResults: "Nenhum resultado.",
    loadFailed: "Não foi possível carregar este disco.",
    openPage: "Abrir a página",
    cover: (title: string) => `Capa do disco ${title}`,
    artistRecords: (artist: string) => `Ver os discos de ${artist}`,
    searchArtist: (artist: string) => `Buscar por ${artist}`,
    loading: "Carregando discos",
    acquiredDate: "Data de aquisição",
    wishlistDate: "Entrada na lista",
    sections: {
      thisMonth: "Este mês",
      last3Months: "Últimos 3 meses",
      last6Months: "Últimos 6 meses",
      thisYear: "Este ano",
      undated: "Sem data",
    },
  },
  sort: {
    label: "Ver e ordenar",
    viewAs: "Ver como",
    grid: "Grade",
    list: "Lista",
    sortBy: "Ordenar por",
    artist: "Artista",
    title: "Título",
    year: "Ano",
    genre: "Gênero",
    ascending: "Crescente",
    descending: "Decrescente",
  },
  record: {
    listen: "Ouvir",
    listenOn: (service: string) => `Ouvir no ${service}`,
    streaming: "streaming",
    discogs: "Ver no Discogs",
    find: "Buscar",
    side: (side: string) => `Lado ${side}`,
    tracks: "Faixas",
    loading: "Carregando disco",
    fields: {
      Color: "Cor",
      "Acquisition Date": "Data de aquisição",
      "Acquisition Location": "Local de aquisição",
      "Sleeve Condition": "Condição da capa",
      "Media Condition": "Condição da mídia",
    },
  },
  window: {
    theme: "Alternar entre tema claro e escuro",
    sidebar: "Mostrar ou ocultar a barra lateral",
    layout: "Alternar entre janela centralizada e largura total",
    language: "Idioma",
  },
  stats: {
    summary: "Resumo",
    total: "Discos na Coleção",
    artists: "Artistas diferentes",
    wishlist: "Na lista de desejos",
    favoriteDecade: "Década favorita",
    since: "Colecionando desde",
    growth: "Crescimento",
    growthLabel: "Crescimento da coleção. Use as setas para ver cada mês.",
    addedInMonth: (count: number) =>
      count > 0 ? `+${count} no mês` : "Nenhum no mês",
    styles: "Estilos",
    stylesNote: "um disco pode ter mais de um estilo",
    decades: "Décadas",
    topDecade: "Década com mais discos",
    decadeShare: (count: number, percent: number) =>
      `${pt.records(count)} · ${percent}% da coleção`,
    decade: (decade: number) => `Anos ${decade < 2000 ? decade % 100 : decade}`,
    artistsTitle: "Artistas",
    artistsNote: (count: number) => `de ${count} artistas`,
    countries: "Países",
    countriesNote: (countries: number, records: number) =>
      `${countries} ${countries === 1 ? "país" : "países"} · ${pt.records(records)}`,
    mapLabel: "Mapa dos países da coleção",
  },
  about: {
    title: "Minha Coleção de discos",
    follow: "Me siga no Discogs",
    hello: (name: string) => `Oi, eu sou ${name}.`,
  },
  welcome: {
    label: "Boas-vindas",
    title: "Boas-vindas à minha coleção",
    more: "Sobre a coleção",
    close: "Fechar boas-vindas",
  },
  footer: {
    madeBy: (name: string) => `Feito por ${name}.`,
    dataFrom: "Os dados vêm da",
    account: "minha conta no Discogs",
    source: "Código-fonte no GitHub",
  },
  unavailable: {
    title: "O Discogs não está respondendo",
    description:
      "Os discos vêm do Discogs, que está fora do ar ou sobrecarregado agora. Tente de novo em um minuto.",
    retry: "Tentar de novo",
  },
};

export default pt;
