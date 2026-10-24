export const site = {
  name: 'Shimenawa',
  url: 'https://shimenawa.com',
  title: 'Shimenawa | O Japão em português',
  description:
    'Portal em português sobre o Japão: lendas, yokai, kami, santuários, festivais, destinos, costumes e receitas.',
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
  'templos-e-santuarios',
  'destinos',
  'festivais',
  'cultura-e-costumes',
  'historia',
  'receitas',
] as const;

/** Seções novas do portal. No menu ficam juntas em Explorar; as anteriores continuam à vista. */
export const explorarIds = [
  'templos-e-santuarios',
  'destinos',
  'festivais',
  'cultura-e-costumes',
  'historia',
  'receitas',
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
      'A matéria de entrada é <a href="/artigos/amaterasu-mitologia-xintoista">Amaterasu</a>, da caverna ao santuário de Ise. O irmão expulso do céu está em <a href="/artigos/susanoo">Susanoo</a>. O par que os precede está em <a href="/artigos/izanagi-e-izanami">Izanagi e Izanami</a>. A lua do mesmo nascimento está em <a href="/artigos/tsukuyomi">Tsukuyomi</a>. O culto que saiu de Usa está em <a href="/artigos/hachiman">Hachiman</a>. A da lista dos sete está em <a href="/artigos/benten-benzaiten">Benten</a>. O trovão e o vento estão em <a href="/artigos/raijin-e-fujin">Raijin e Fujin</a>. O juiz dos rolos de museu está em <a href="/artigos/emma-o">Emma-ō</a>.',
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
      'O nome do portal está em <a href="/artigos/o-que-e-shimenawa">o que é shimenawa</a>. O par à porta está no <a href="/artigos/komainu">komainu</a>. O marco de Ano-Novo está no <a href="/artigos/kadomatsu">kadomatsu</a>. O carimbo de balcão está no <a href="/artigos/inkan">inkan</a>.',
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
  {
    id: 'templos-e-santuarios',
    name: 'Templos e Santuários',
    short: 'Santuários',
    ja: '寺社',
    romaji: 'jisha',
    description:
      'Jinja e tera como lugares visitáveis: o que a montanha, o portão e o salão pedem de quem sobe os degraus.',
    lede:
      'Santuário e templo não são o mesmo chão. O jinja é a casa do kami. O tera guarda um budismo que, no Japão, aprendeu a dividir a rua com ele. Esta seção trata o recinto como lugar, com endereço, montanha, salão e a etiqueta de quem entra.',
    follow: [
      'A foto do portão vermelho não esgota o terreno. O que importa é o que o lugar diz de si: quem está consagrado ali, o que foi reconstruído e por onde a visita passa.',
      'A matéria de entrada é <a href="/artigos/fushimi-inari-taisha">Fushimi Inari Taisha</a>, a montanha de Inari em Quioto. Em Tóquio, o terreiro budista com matéria própria é o <a href="/artigos/senso-ji">Sensō-ji</a>, e o jinja da floresta de Yoyogi é o <a href="/artigos/meiji-jingu">Meiji Jingū</a>. O pavilhão dourado está no <a href="/artigos/kinkaku-ji">Kinkaku-ji</a>. O palco da encosta leste está no <a href="/artigos/kiyomizu-dera">Kiyomizu-dera</a>. O salão do Buda está no <a href="/artigos/todai-ji">Tōdai-ji</a>. A cidade fica em <a href="/artigos/nara">Nara</a>. O culto de Hachiman também entra aqui, em <a href="/artigos/hachiman">Hachiman</a>. O santuário da maré está em <a href="/artigos/itsukushima">Itsukushima</a>. O de Ieyasu está no <a href="/artigos/nikko-toshogu">Nikkō Tōshō-gū</a>.',
    ],
  },
  {
    id: 'destinos',
    name: 'Destinos',
    short: 'Destinos',
    ja: '旅',
    romaji: 'tabi',
    description:
      'Cidades e regiões do Japão lidas pelo que se visita a pé: santuário, templo, bairro e a refeição de quem está de passagem.',
    lede:
      'Destino, neste portal, não é um ranking de cartão-postal. É o modo de chegar a uma cidade sem tratar o mapa como lista de troféus. O bairro muda de tempo a cada estação. O santuário no meio da avenida continua sendo santuário.',
    follow: [
      'A matéria diz o que o lugar afirma de si e o que a visita pede. Não inventa fila, preço de hotel nem “imperdível”.',
      'Comece por <a href="/artigos/tokio">Tóquio</a>, lida entre o santuário de Meiji, o templo de Asakusa e a rua. <a href="/artigos/kyoto">Quioto</a> entra pela festa de julho e pelo que a rua pede. <a href="/artigos/osaka">Osaka</a> entra pela comida e pelo castelo. <a href="/artigos/nara">Nara</a> entra pela primeira capital, pelo cervo e pelo salão. O pavilhão do norte de Quioto está no <a href="/artigos/kinkaku-ji">Kinkaku-ji</a>. O parque e o domo estão em <a href="/artigos/hiroshima">Hiroshima</a>. A montanha está no <a href="/artigos/monte-fuji">Monte Fuji</a>. A ilha do norte está em <a href="/artigos/hokkaido">Hokkaido</a>. A prefeitura mais ao sul está em <a href="/artigos/okinawa">Okinawa</a>.',
    ],
  },
  {
    id: 'festivais',
    name: 'Festivais',
    short: 'Festivais',
    ja: '祭り',
    romaji: 'matsuri',
    description:
      'Matsuri e viradas do calendário: a festa de bairro, o dia em que o kami sai e o que a rua carrega nesse dia.',
    lede:
      'Festival, aqui, é o dia em que um lugar se mostra inteiro. O mikoshi atravessa o bairro. A barraca vende o que só existe naquela semana. A data não é enfeite: ela diz quem carrega o kami e quem fica na calçada.',
    follow: [
      'Cada matsuri tem dono. O de um santuário não se copia no do templo ao lado, mesmo quando os dois dividem a mesma avenida.',
      'A visão geral da palavra está em <a href="/artigos/matsuri">matsuri</a>. A soja do Setsubun tem matéria própria, em <a href="/artigos/setsubun">Setsubun</a>. O demônio dessa noite continua no <a href="/artigos/oni-os-demonios-do-folclore-japones">oni</a>. A corda de Ano-Novo está na <a href="/artigos/o-que-e-shimenawa">shimenawa</a>. O marco de pinho e bambu está no <a href="/artigos/kadomatsu">kadomatsu</a>. A sétima noite está no <a href="/artigos/tanabata">Tanabata</a>. A flor está em <a href="/artigos/sakura-e-hanami">sakura e hanami</a>. O período de agosto está no <a href="/artigos/obon">Obon</a>. O mês de julho do Yasaka, noutra leitura, está no <a href="/artigos/gion-matsuri">Gion Matsuri</a>.',
    ],
  },
  {
    id: 'cultura-e-costumes',
    name: 'Cultura e costumes',
    short: 'Costumes',
    ja: '習慣',
    romaji: 'shūkan',
    description:
      'O Japão do gesto cotidiano: o banho, a mesa, a visita e o que se faz com o corpo quando o lugar tem regra.',
    lede:
      'Costume é o que se repete sem precisar de lenda para existir. Lavar-se antes da água quente. Tirar o sapato no degrau certo. Comer o arroz com a mão quando o arroz foi feito para isso. Esta seção guarda esses gestos, com a variação que cada casa publica na porta.',
    follow: [
      'A regra de um banho não é a regra do país inteiro. Quando a placa muda, a matéria diz que muda.',
      'O texto que abre a seção é o <a href="/artigos/onsen">onsen</a>: como entrar na fonte termal sem tratar o tanque como piscina. A tigela de pó está em <a href="/artigos/cha-matcha">chá e matcha</a>. A véspera da primavera está no <a href="/artigos/setsubun">Setsubun</a>. O papel no bambu está no <a href="/artigos/tanabata">Tanabata</a>. A tigela de Hokkaido está no <a href="/artigos/ramen-caseiro">ramen</a>. O pano de embrulho está no <a href="/artigos/furoshiki">furoshiki</a>. O waso está no <a href="/artigos/kimono">kimono</a>. A flor da Ikenobo está no <a href="/artigos/ikebana">ikebana</a>. O cuidado do convidado está no <a href="/artigos/omotenashi">omotenashi</a>.',
    ],
  },
  {
    id: 'historia',
    name: 'História',
    short: 'História',
    ja: '歴史',
    romaji: 'rekishi',
    description:
      'O recorte histórico que explica um lugar, um culto ou um costume, sem transformar o século numa linha de manual.',
    lede:
      'História, neste portal, não é a cronologia inteira do arquipélago. É o pedaço de tempo sem o qual uma matéria mente: por que um salão foi reconstruído, por que uma capital mudou de cidade, por que um kami ganhou um cargo no século IX.',
    follow: [
      'Quando a data vem de um santuário, de um templo ou de um livro, a matéria diz de quem é a data. O que não tem fonte fica de fora.',
      'O arquivo abre com <a href="/artigos/amaterasu-mitologia-xintoista">Amaterasu</a> e <a href="/artigos/susanoo">Susanoo</a>, lidos pelo século VIII que o Kojiki e o Nihon Shoki puseram por escrito. O par que forma a terra está em <a href="/artigos/izanagi-e-izanami">Izanagi e Izanami</a>. A lua dos mesmos compilados está em <a href="/artigos/tsukuyomi">Tsukuyomi</a>. O culto titulado em 781 está em <a href="/artigos/hachiman">Hachiman</a>. O parque de 1955 está em <a href="/artigos/hiroshima">Hiroshima</a>. O período, na tabela da biblioteca, está no <a href="/artigos/periodo-edo">período Edo</a>. O mesmo nome segue nos yokai, a começar pela <a href="/artigos/kitsune-a-raposa-do-japao">kitsune</a>.',
    ],
  },
  {
    id: 'receitas',
    name: 'Receitas',
    short: 'Receitas',
    ja: '料理',
    romaji: 'ryōri',
    description:
      'Pratos japoneses com origem, ingredientes e modo de fazer. Tempos e medidas só quando uma fonte culinária os publica.',
    lede:
      'Receita, aqui, não é lista solta de ingredientes. É o prato com a história que cabe nele, o que entra na panela e o gesto da mão. Quando uma casa, um ministério ou uma cozinha publicada dá tempo e medida, a matéria usa esses números e diz de onde vieram.',
    follow: [
      'O que não tem fonte não vira “dez minutos” nem caloria. Adaptação no Brasil aparece quando o grão, o peixe ou o molho daqui muda o resultado.',
      'A primeira da seção é o <a href="/artigos/onigiri">onigiri</a>, o arroz que se come com a mão. A sopa ao lado é o <a href="/artigos/misoshiru">misoshiru</a>. A chapa de Osaka é o <a href="/artigos/okonomiyaki">okonomiyaki</a>. A bolinha de polvo está no <a href="/artigos/takoyaki">takoyaki</a>. A tigela de Hokkaido está no <a href="/artigos/ramen-caseiro">ramen</a>. A tigela de carne está no <a href="/artigos/gyudon">gyūdon</a>. O lombo empanado está no <a href="/artigos/tonkatsu">tonkatsu</a>. O espeto da ficha está no <a href="/artigos/yakitori">yakitori</a>. O curry da ficha está no <a href="/artigos/kare-raisu">kare raisu</a>. O dumpling da ficha está no <a href="/artigos/gyoza">gyoza</a>. O disco de azuki está no <a href="/artigos/dorayaki">dorayaki</a>. A folha de carvalho está no <a href="/artigos/mochi">mochi</a>. O legume frito está na <a href="/artigos/tempura">tempura</a>. A panela de carne está no <a href="/artigos/sukiyaki">sukiyaki</a>. O copo de matcha com leite está no <a href="/artigos/matcha-latte">matcha latte</a>.',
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

export function isExplorarCategory(id: CategoryId): boolean {
  return (explorarIds as readonly string[]).includes(id);
}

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
