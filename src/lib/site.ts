export const site = {
  name: 'Shimenawa',
  url: 'https://shimenawa.com',
  title: 'Shimenawa | Lendas, yokai e talismãs do Japão',
  description:
    'Portal em português sobre lendas japonesas, yokai, xintoísmo, kami, omamori, ofuda e os símbolos do Japão.',
  author: 'Nicholas Nishimura',
  email: 'contato@shimenawa.com',
  locale: 'pt-BR',
  ogLocale: 'pt_BR',
} as const;

export const categoryIds = [
  'lendas',
  'yokai',
  'talismas-e-amuletos',
  'mitologia-e-kami',
  'simbolos',
  'cultura',
] as const;

export type CategoryId = (typeof categoryIds)[number];

export type Category = {
  id: CategoryId;
  name: string;
  short: string;
  ja: string;
  romaji: string;
  description: string;
  lede: string;
  follow: readonly string[];
};

export const categories: Category[] = [
  {
    id: 'lendas',
    name: 'Lendas',
    short: 'Lendas',
    ja: '伝説',
    romaji: 'densetsu',
    description:
      'Contos que o Japão repete há séculos: mulheres da neve, demônios de chifre, heróis improváveis e o que essas histórias ainda explicam.',
    lede:
      'Lenda, aqui, não é sinônimo de mentira. É o jeito como uma região guarda um aviso, um medo ou um desejo. A mulher da neve muda de província para província. O oni entra em casa no Setsubun e sai sob uma chuva de soja. Momotarō nasce de um pêssego e ainda assim conversa com o presente.',
    follow: [
      'O aviso muda de vale, mas o gesto se repete: fechar a porta, não atravessar o rio, não contar o que se viu. O conto fica com o lugar que o contou.',
      'Comece pela <a href="/artigos/yuki-onna-a-mulher-da-neve">mulher da neve</a>, em que o inverno vira personagem sem perder o frio.',
    ],
  },
  {
    id: 'yokai',
    name: 'Yokai',
    short: 'Yokai',
    ja: '妖怪',
    romaji: 'yōkai',
    description:
      'Criaturas do folclore japonês: kitsune, kappa, tengu, yuki-onna, oni e o catálogo vivo do que habita rio, montanha e estrada.',
    lede:
      'Yōkai é o nome guarda-chuva para seres que escapam do ordinário. Não formam um panteão fechado. Uma raposa pode ser mensageira de um kami, uma praga ou as duas coisas, conforme a história e o século. Esta seção trata cada criatura como tradição local, não como ficha de jogo.',
    follow: [
      'Não há ficha única. O mesmo ser muda de papel conforme o século e a aldeia, e o desenho de Edo não esgota o relato oral.',
      'O caminho de entrada é a <a href="/artigos/kitsune-a-raposa-do-japao">kitsune</a>: mensageira de Inari num lugar, personagem de conto noutro.',
    ],
  },
  {
    id: 'talismas-e-amuletos',
    name: 'Talismãs e Amuletos',
    short: 'Amuletos',
    ja: 'お守り',
    romaji: 'omamori',
    description:
      'Omamori, ofuda, daruma e maneki-neko: o que protege uma casa, uma viagem ou um pedido no Japão.',
    lede:
      'Nem todo objeto de sorte é a mesma coisa. O omamori cabe no bolso e volta ao santuário. O ofuda fica na prateleira dos kami. O daruma espera um olho. O gato que chama nasceu de lenda de templo e virou peça de loja. Separar esses usos evita tratar fé viva como souvenir.',
    follow: [
      'O prazo importa tanto quanto o objeto. Saquinho e papel voltam ao lugar de onde saíram quando o ciclo fecha. A boneca e o gato têm outro destino.',
      'O texto que abre a seção é o <a href="/artigos/omamori-tipos-e-significado">omamori</a>: o que cabe no bolso, e por que o saquinho fica fechado.',
    ],
  },
  {
    id: 'mitologia-e-kami',
    name: 'Mitologia e Kami',
    short: 'Kami',
    ja: '神',
    romaji: 'kami',
    description:
      'Amaterasu, os kami do Kojiki e do Nihon Shoki, e o xintoísmo como prática de santuário, não só como livro antigo.',
    lede:
      'Kami não se traduz bem por “deus” e mitologia não esgota o xintoísmo. Amaterasu é a kami do sol e o centro de uma linhagem contada no século VIII. Ao mesmo tempo, milhares de santuários locais cultuam kami de rio, arroz, montanha e antepassado. Esta seção lê os mitos e o gesto de quem ainda sobe os degraus de um jinja.',
    follow: [
      'O Kojiki e o Nihon Shoki não contam a mesma cena do mesmo jeito. O santuário, depois, conta outra: rito, madeira nova e o papel de fim de ano.',
      'A matéria de entrada é <a href="/artigos/amaterasu-mitologia-xintoista">Amaterasu</a>, da caverna ao santuário de Ise.',
    ],
  },
  {
    id: 'simbolos',
    name: 'Símbolos',
    short: 'Símbolos',
    ja: '象徴',
    romaji: 'shōchō',
    description:
      'Torii, shimenawa, shide e outros sinais que separam o cotidiano do espaço cuidado no Japão.',
    lede:
      'Um portão vermelho, uma corda de palha, um papel em zigue-zague. São marcas de fronteira. Não decoram à toa: dizem que dali em diante o chão pede outro passo. Esta seção explica a forma, a variação regional e a etiqueta de quem visita.',
    follow: [
      'A forma muda: madeira crua ou vermelhão, corda fina ou corda que pesa toneladas. A função continua sendo a fronteira.',
      'O nome do portal está em <a href="/artigos/o-que-e-shimenawa">o que é shimenawa</a>.',
    ],
  },
  {
    id: 'cultura',
    name: 'Cultura',
    short: 'Cultura',
    ja: '文化',
    romaji: 'bunka',
    description:
      'Festivais, objetos de casa e costumes — do Setsubun ao gato de loja — que carregam as histórias para o ano corrente.',
    lede:
      'Cultura, neste portal, é o ponto em que a lenda encosta na mesa, na porta e no calendário. O daruma de Takasaki, o gato do Gotokuji, a soja do Setsubun e a corda de Ano-Novo não são relíquias de museu. São hábitos que mudam, se vendem e continuam significando.',
    follow: [
      'O que se vende na loja ainda pode carregar um voto. O que se queima no templo não é lixo de janeiro.',
      'Comece pelo <a href="/artigos/daruma-significado-e-tradicao">daruma</a>, a boneca que espera um olho.',
    ],
  },
];

export const categoryMap: Record<CategoryId, Category> = Object.fromEntries(
  categories.map((category) => [category.id, category]),
) as Record<CategoryId, Category>;

export const featuredSlugs = [
  'kitsune-a-raposa-do-japao',
  'o-que-e-shimenawa',
  'amaterasu-mitologia-xintoista',
] as const;

export function categoryPath(id: CategoryId): string {
  return `/categorias/${id}`;
}

export function articlePath(slug: string): string {
  return `/artigos/${slug}`;
}

export function formatDotDate(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}.${month}.${day}`;
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function countWords(text: string): number {
  const clean = text
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*]\([^)]*\)/g, ' ')
    .replace(/\[[^\]]*]\([^)]*\)/g, ' ')
    .replace(/[#>*_`~]/g, ' ');
  return clean.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
}

export function readingMinutes(text: string): number {
  return Math.max(1, Math.round(countWords(text) / 200));
}

export function canonicalPath(path: string): string {
  const bare = path.split('#')[0]?.split('?')[0] ?? '/';
  let clean = bare.replace(/\/index\.html$/i, '/').replace(/\.html$/i, '');
  if (clean.length > 1 && clean.endsWith('/')) clean = clean.slice(0, -1);
  if (!clean.startsWith('/')) clean = `/${clean}`;
  return clean === '' ? '/' : clean;
}

export function absoluteUrl(path: string): string {
  return new URL(canonicalPath(path), site.url).href;
}

export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
