import type { Dictionary } from "./en";

const COUNTRY_PREPOSITIONS = {
  do: "AF AZ BH BI BJ BN BR BT CA CD CL DJ DY EC EG EH GA GB HT IO IQ IR JP KE KG KH KW KZ LA LB LI LK LS MA ML MW MX NE NP PA PE PK PY QA RH SD SN SR SS TD TG TJ TM UK UY UZ VD VN XK YD YE ZR ZW",
  da: "AC AL AM AQ AR AS AT AU BA BE BG BO BV BY CF CG CH CI CN CO CP CR CS CX CZ DD DE DK DM DO DZ EE ER ES ET EU EZ FI FM FR FX GE GF GL GM GN GQ GR GT GW GY HR HU ID IE IM IN IS IT JM JO KP KR LR LT LV LY MD MK MN MQ MR MY NA NC NF NG NI NO NZ PF PL QO RE RO RS RU SA SE SI SK SO SU SY TH TN TR TZ UA VA VE YU ZA ZM ZZ",
  dos: "AE BQ CM NL PS TF US",
  das: "AX BM BS CC CK FK FO GS HM IC KM KY MH MP MV PH PN SB TC UM UN VG VI",
};

const pt: Dictionary = {
  appDescription: "Minha pequena coleção de vinis",
  records: (count: number) => `${count} ${count === 1 ? "disco" : "discos"}`,
  recordsOf: (count: number, total: number) => `${count} de ${total} discos`,
  weeksTitle: (year: number) => `${year} em vinis`,
  weeksSubtitle: "Um vinil por semana",
  close: "Fechar",

  theme: "Alternar entre tema claro e escuro",
  sidebar: "Mostrar ou ocultar a barra lateral",
  layout: "Alternar entre janela centralizada e largura total",
  language: "Idioma",

  navigation: "Navegação",
  browse: "Navegar pela coleção",
  collection: "Coleção",
  all: "Todos",
  recent: "Adicionados recentemente",
  shelf: "Estante",
  artists: "Artistas",
  genres: "Gêneros",
  releaseYear: "Ano de lançamento",
  acquisitionYear: "Ano de aquisição",
  status: "Status",
  statusInTransit: "Em trânsito",
  statusUnplayed: "Não escutado",
  statusChecked: "Conferido",
  statusIssue: "Com problema",
  lists: "Listas",
  wishlist: "Lista de desejos",
  aboutLink: "Sobre",

  sections: "Seções",
  wishlistTab: "Desejos",
  search: "Buscar",
  searchClear: "Limpar busca",
  searchIn: (title: string) => `Buscar em ${title}`,

  about: (name?: string) =>
    name ? `Coleção de vinis de ${name}` : "Minha coleção de vinis",
  changedIn: (period: string) => `O que mudou em ${period}`,
  hello: (name: string) => `Oi, eu sou ${name}.`,

  feed: "Atividade recente",
  feedDescription:
    "Os últimos discos adicionados à coleção e à lista de desejos.",
  addedToCollection: "Adicionado à coleção",
  addedToWishlist: "Adicionado à lista de desejos",

  recentDescription: "Os discos da coleção na ordem em que chegaram.",
  shelfDescription:
    "A coleção em uma estante 3D, para folhear disco por disco.",
  wishlistDescription: "Os discos que ainda estou procurando.",
  aboutDescription:
    "Números e curiosidades da minha coleção de discos: artistas, estilos, décadas e países.",
  inCollection: "Na coleção",
  uncategorized: "Sem categoria",
  countryArtists: (code: string, country: string) => {
    const preposition = Object.entries(COUNTRY_PREPOSITIONS).find(([, codes]) =>
      codes.split(" ").includes(code),
    )?.[0];
    return `Artistas ${preposition ?? "de"} ${country}`;
  },
  acquiredIn: (year: string) => `Adquiridos em ${year}`,
  releasedIn: (year: string) => `Lançados em ${year}`,

  shelfMode: "Alternar entre estante horizontal e caixote vertical",
  random: "Abrir um disco aleatório",
  viewAndSort: "Ver e ordenar",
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

  loadingRecords: "Carregando discos",
  upcoming: "Em breve",
  thisMonth: "Este mês",
  last3Months: "Últimos 3 meses",
  last6Months: "Últimos 6 meses",
  thisYear: "Este ano",
  undated: "Sem data",
  priorities: "Prioritários",
  others: "Outros",
  cover: (title: string) => `Capa do disco ${title}`,
  artistRecords: (artist: string) => `Ver os discos de ${artist}`,
  searchArtist: (artist: string) => `Buscar por ${artist}`,
  shelfPosition: (position: number, letter: string, letterPosition: number) =>
    `Posição na estante: ${position} no geral, ${letterPosition} em ${letter}`,
  acquiredDate: "Data de aquisição",
  addedDate: "Entrada na lista",
  added: (date: string) => `Adicionado em ${date}`,
  noResults: "Nenhum resultado.",
  noResultsFor: (query: string) => `Nenhum resultado para "${query}"`,

  loadingRecord: "Carregando disco",
  buy: "Comprar",
  listen: "Ouvir",
  listenOn: (service: string) => `Ouvir no ${service}`,
  streaming: "streaming",
  priority: "Prioridade",
  viewOnDiscogs: "Ver no Discogs",
  viewInCollection: "Ver na coleção",
  share: "Compartilhar",
  tracks: "Faixas",
  side: (side: string) => `Lado ${side}`,
  tracksFailed: "Não foi possível carregar as faixas.",
  sleeveCondition: "Condição da capa",
  mediaCondition: "Condição da mídia",
  notes: "Notas",

  follow: "Me siga no Discogs",
  summary: "Resumo",
  randomPick: "#randompick",
  pickAnother: "Sortear outro disco",
  previous: "Discos anteriores",
  next: "Mais discos",
  total: "Discos na Coleção",
  differentArtists: "Artistas diferentes",
  onWishlist: "Na lista de desejos",
  favoriteDecade: "Década favorita",
  since: "Colecionando desde",
  genresNote: "um disco pode ter mais de um gênero",
  artistsNote: (count: number) => `${count} artistas`,
  decades: "Décadas",
  topDecade: "Década com mais discos",
  decade: (decade: number) => `Anos ${decade < 2000 ? decade % 100 : decade}`,
  decadeShare: (count: number, percent: number) =>
    `${pt.records(count)} · ${percent}% da coleção`,
  countries: "Países",
  countriesNote: (countries: number, records: number) =>
    `${countries} ${countries === 1 ? "país" : "países"} · ${pt.records(records)}`,
  mapLabel: "Mapa dos países da coleção",

  updated: (time: string) => `atualizado ${time}`,

  unavailableTitle: "O Discogs não está respondendo",
  unavailableDescription:
    "Os discos vêm do Discogs, que está fora do ar ou sobrecarregado agora. Tente de novo em um minuto.",
  retry: "Tentar de novo",
  retryIn: (seconds: number) => `Tentando de novo em ${seconds} s`,

  refresh: "Atualizar",
  refreshPassword: "Senha",
  refreshShowPassword: "Mostrar senha",
  refreshSubmit: "Atualizar o site",
  refreshWrong: "Senha incorreta.",
  refreshFailed: "Não foi possível atualizar o site.",
  refreshStarted: "Site atualizado. As páginas mudam na próxima visita.",
  refreshBlocked: "Muitas tentativas. Tente novamente mais tarde.",

  notFoundTitle: "Página não encontrada",
  notFoundDescription: "Este endereço não existe, ou o disco saiu da coleção.",
  notFoundLink: "Ver a coleção",
};

export default pt;
