# Shimenawa

Portal em português do Brasil sobre o Japão: lendas, yokai, kami, santuários, festivais, destinos, costumes, história e receitas. O site é estático, pensado para ranquear buscas em português e para ir ao ar em [shimenawa.com](https://shimenawa.com).

## Stack

- [Astro](https://astro.build) 7, com saída estática (`output: static`)
- TypeScript
- Conteúdo em Markdown ou MDX, via Content Collections
- Sitemap (`@astrojs/sitemap`), RSS e dados estruturados schema.org
- Busca estática com [Pagefind](https://pagefind.app), indexada no build
- Fonte Inter (latin, OFL), auto-hospedada
- Subconjunto de Noto Sans JP só com os caracteres japoneses usados no site
- Deploy previsto na Vercel, sem banco, sem chave de API e sem servidor de aplicação

Astro entrega HTML pronto. Isso favorece o Google (título, canonical, texto e links já no primeiro byte) e o Core Web Vitals (pouco JavaScript, capas em AVIF e WebP, uma fonte variável latina).

## Rodar localmente

Requisito: Node.js 22 ou mais novo.

```bash
npm install
npm run dev
```

O comando sobe o site em `http://127.0.0.1:4321`. Para produção local:

```bash
npm run build
npm run preview
```

`npm run check` faz a checagem de tipos e confere se cada matéria tem pelo menos 1.200 palavras, quatro subtítulos e links relacionados válidos.

`npm run build` roda `astro build` e, em seguida, `pagefind --site dist`. O índice fica em `dist/pagefind/` e viaja com o HTML. O mesmo `dist` serve para a Vercel e para `wrangler pages deploy dist`. A busca só entra no navegador quando alguém abre o campo.

## Estrutura

```
src/content/artigos/     matérias (.md ou .mdx)
src/content.config.ts    schema da coleção
src/assets/covers/       ilustrações JPG das matérias, uma por slug
src/lib/site.ts          nome, categorias, datas
src/pages/               rotas (home, matérias, categorias, sobre, contato, privacidade, RSS)
src/styles/global.css    visual
public/og/               Open Graph: JPG 1200×630 por matéria e PNG padrão do site
public/fonts/            subconjunto japonês
public/robots.txt
```

As URLs públicas ficam assim:

| Página | URL |
| --- | --- |
| Início | `/` |
| Matérias | `/artigos` |
| Matéria | `/artigos/o-que-e-shimenawa` |
| Categorias | `/categorias/yokai`, `/categorias/lendas`, `/categorias/talismas-e-amuletos`, `/categorias/mitologia-e-kami`, `/categorias/simbolos`, `/categorias/cultura`, `/categorias/templos-e-santuarios`, `/categorias/destinos`, `/categorias/festivais`, `/categorias/cultura-e-costumes`, `/categorias/historia`, `/categorias/receitas` |
| Sobre | `/sobre` |
| Contato | `/contato` |
| Privacidade | `/politica-de-privacidade` |
| Busca | `/busca` (noindex, fora do sitemap) |
| RSS | `/rss.xml` |
| Sitemap | `/sitemap-index.xml` |

A assinatura das matérias é Nicholas Nishimura, fixa no layout. Não é um campo do frontmatter.

## Adicionar uma matéria

1. Crie `src/content/artigos/meu-slug.md`. O nome do arquivo, sem extensão, é a URL: `/artigos/meu-slug`. Use só letras minúsculas, números e hífens, em português.

2. Preencha o frontmatter. Exemplo mínimo:

```yaml
---
title: "Título com o termo que a pessoa busca"
description: "Resumo de até 180 caracteres. Vira a meta description e a linha de apoio."
publishedAt: 2026-10-23
updatedAt: 2026-10-23
categories:
  - yokai
coverAlt: "Descrição objetiva da capa, para leitores de tela."
faq:
  - q: "Pergunta curta?"
    a: "Resposta em texto puro, com pelo menos uma frase completa. O mesmo texto vai para o schema FAQPage."
  - q: "Segunda pergunta?"
    a: "Outra resposta visível na página, sem HTML."
  - q: "Terceira pergunta?"
    a: "Feche com o que a pessoa ainda precisaria saber antes de ir embora."
related:
  - kitsune-a-raposa-do-japao
  - tengu-guardioes-das-montanhas
draft: false
---
```

Categorias aceitas, nesta grafia:

- `lendas`
- `yokai`
- `talismas-e-amuletos`
- `mitologia-e-kami`
- `simbolos`
- `cultura`
- `templos-e-santuarios`
- `destinos`
- `festivais`
- `cultura-e-costumes`
- `historia`
- `receitas`

A primeira categoria da lista é a principal: entra na trilha, no selo da lista e no `articleSection`. As demais fazem a matéria aparecer também nessas seções.

3. Escreva o corpo em Markdown. O mínimo editorial é 1.200 palavras, quatro subtítulos `##`, termos japoneses com kanji e romaji, e links para outras matérias do portal. Um bloco de termo:

```html
<figure class="term">
  <p class="kanji" lang="ja">狐</p>
  <p class="romaji">kitsune</p>
  <figcaption>Raposa. Mensageira de Inari no santuário; no conto, animal que muda de forma.</figcaption>
</figure>
```

A seção de perguntas frequentes, a lista de relacionadas e a seção Fontes são montadas pelo layout a partir do frontmatter. Não as repita como `##` no corpo, senão o sumário duplica. Cada item de `sources` traz `work`, `author`, `url` e, quando for obra datada, `year`. Use `person: true` quando o autor for uma pessoa. O mesmo array vira `citation` no JSON-LD.

4. Coloque a capa em `src/assets/covers/meu-slug.jpg`, com o mesmo nome do arquivo da matéria. A ilustração precisa ter pelo menos 1200px de largura (as atuais são 2000×1116). O `coverAlt` descreve a pintura, em português. Rode:

```bash
npm run assets
```

Isso gera `public/og/meu-slug.jpg` em 1200×630, recortado do centro, usado no Open Graph e no schema Article. Sem o JPG, o build da página quebra de propósito. O hero e o cartão usam `<Picture>` (AVIF e WebP).

5. Se a matéria trouxer kanji ou kana que ainda não estão em `public/fonts/noto-sans-jp-500.woff2`, o caractere pode aparecer em branco para quem não tem fonte japonesa no sistema. O jeito de atualizar o subconjunto está no fim deste arquivo.

6. Rode `npm run build`. O `prebuild` recusa matéria curta, sem H2 suficientes ou com `related` apontando para um slug que não existe.

MDX funciona no mesmo diretório se precisar de um componente. Para texto, Markdown chega.

## Deploy na Vercel

O repositório não usa adaptador de servidor. A Vercel detecta Astro e publica a pasta `dist`, já com o índice do Pagefind. O mesmo diretório é o que `wrangler pages deploy dist` envia. `public/_headers` vai junto para a Cloudflare Pages e define o cache do HTML e de `/_astro/*`.

1. Entre em [vercel.com/new](https://vercel.com/new) e importe este repositório.
2. Framework preset: **Astro**.
3. Build command: `npm run build`. Output directory: `dist`. Install command: `npm install`.
4. Não há variável de ambiente obrigatória.
5. Faça o deploy. O endereço `*.vercel.app` já serve o site com HTTPS.

Node 22 é o mínimo declarado em `package.json`. Na Vercel, use a versão 22.x se o painel pedir uma escolha.

## Apontar shimenawa.com (GoDaddy) para a Vercel

O domínio está na GoDaddy e o DNS ainda não foi configurado. Os canonicals do site usam `https://shimenawa.com`, sem `www`. Por isso o domínio principal na Vercel tem de ser o ápice, e `www` deve redirecionar para ele.

O IP e o CNAME exatos aparecem no cartão do domínio, dentro do projeto. Use esses valores. O endereço `76.76.21.21` é o anycast mais comum; projetos novos às vezes recebem outro, como `216.198.79.1`. Se o cartão divergir deste texto, o cartão ganha.

### Na Vercel

1. Abra o projeto → **Settings** → **Domains**.
2. Adicione `shimenawa.com`.
3. Adicione `www.shimenawa.com`.
4. Marque `shimenawa.com` como domínio principal. O `www` deve redirecionar para o ápice (308).
5. Anote o que o cartão pedir:
   - registro **A** do ápice (`@`) para o IPv4 indicado, em geral `76.76.21.21`;
   - registro **CNAME** de `www` para o alvo indicado no cartão, um host do tipo `xxxx.vercel-dns-017.com`.

Não crie registro AAAA. A Vercel não usa IPv6 nesse modo, e um AAAA antigo divide o tráfego e trava o certificado.

### Na GoDaddy

1. Entre em [godaddy.com](https://www.godaddy.com) → **My Products** (Meus produtos).
2. Em **shimenawa.com**, abra **DNS** → **Manage DNS** (Gerenciar DNS).
3. Se existir encaminhamento de domínio (Domain Forwarding) ou página de estacionamento, desligue. Encaminhamento briga com o registro A.
4. Apague registros que apontem o domínio para outro lugar:
   - registros **A** de `@` (o estacionamento da GoDaddy costuma deixar um ou mais);
   - registros **AAAA** de `@` e de `www`;
   - o **CNAME** de `www`, se apontar para `parking` ou outro host.
5. Não mexa nos registros **NS**, **SOA**, **MX** nem **TXT** de e-mail, a menos que você saiba que quer trocar o correio ou entregar o DNS inteiro à Vercel.
6. Crie os dois registros abaixo. Na GoDaddy o campo do ápice é `@`. TTL de 600 segundos (10 minutos) acelera a verificação.

| Tipo | Nome / Host | Valor | TTL |
| --- | --- | --- | --- |
| A | `@` | o IPv4 do cartão da Vercel, em geral `76.76.21.21` | 600 |
| CNAME | `www` | o alvo do cartão da Vercel, sem `https://` | 600 |

7. Salve. Volte ao cartão do domínio na Vercel e espere **Valid Configuration**. O certificado HTTPS é emitido sozinho depois que o DNS propaga. Em geral são alguns minutos; pode levar algumas horas.

Conferir no terminal:

```bash
dig shimenawa.com A +short
dig www.shimenawa.com CNAME +short
```

O primeiro deve devolver o IP do cartão. O segundo, o host `*.vercel-dns-*.com` que a Vercel mostrou.

Quando os dois estiverem válidos, `https://shimenawa.com` abre o site e `https://www.shimenawa.com` cai no ápice.

### Caixa de contato

As páginas de contato e de privacidade usam `contato@shimenawa.com`. Crie essa caixa na GoDaddy (ou no provedor de e-mail que ficar no MX) antes de divulgar o endereço. O formulário do site não guarda mensagem: ele abre o programa de e-mail de quem escreve.

## Atualizar a fonte japonesa

O arquivo `public/fonts/noto-sans-jp-500.woff2` contém só os kana e os kanji que o site usa, para não baixar a família inteira. A folha `public/fonts/noto.css` entra depois do carregamento da página, para o arquivo não disputar banda com a imagem principal. Sem JavaScript, a mesma folha entra por `<noscript>`. Se uma matéria nova introduzir um kanji inédito, gere outro subconjunto com a API do Google Fonts (o texto da URL é a lista de caracteres) e substitua o arquivo e o `unicode-range` em `public/fonts/noto.css`. Enquanto isso, quem já tem uma fonte japonesa no sistema continua lendo; quem não tem pode ver um retângulo no caractere que faltou.

## O que já está publicado

Sessenta e oito matérias, assinadas por Nicholas Nishimura. As mais novas ficam entre 1.700 e 2.300 palavras:

- `/artigos/o-que-e-shimenawa`
- `/artigos/omamori-tipos-e-significado`
- `/artigos/kitsune-a-raposa-do-japao`
- `/artigos/kappa-o-yokai-dos-rios`
- `/artigos/yuki-onna-a-mulher-da-neve`
- `/artigos/tengu-guardioes-das-montanhas`
- `/artigos/maneki-neko-o-gato-da-sorte`
- `/artigos/daruma-significado-e-tradicao`
- `/artigos/ofuda-o-talisma-dos-santuarios`
- `/artigos/amaterasu-mitologia-xintoista`
- `/artigos/torii-o-portao-sagrado`
- `/artigos/oni-os-demonios-do-folclore-japones`
- `/artigos/inari`
- `/artigos/fushimi-inari-taisha`
- `/artigos/tokio`
- `/artigos/onsen`
- `/artigos/ema`
- `/artigos/onigiri`
- `/artigos/susanoo`
- `/artigos/senso-ji`
- `/artigos/kyoto`
- `/artigos/sakura-e-hanami`
- `/artigos/misoshiru`
- `/artigos/izanagi-e-izanami`
- `/artigos/meiji-jingu`
- `/artigos/osaka`
- `/artigos/cha-matcha`
- `/artigos/okonomiyaki`
- `/artigos/tsukuyomi`
- `/artigos/kinkaku-ji`
- `/artigos/nara`
- `/artigos/setsubun`
- `/artigos/takoyaki`
- `/artigos/hachiman`
- `/artigos/kiyomizu-dera`
- `/artigos/hiroshima`
- `/artigos/tanabata`
- `/artigos/ramen-caseiro`
- `/artigos/benten-benzaiten`
- `/artigos/todai-ji`
- `/artigos/monte-fuji`
- `/artigos/matsuri`
- `/artigos/gyudon`
- `/artigos/raijin-e-fujin`
- `/artigos/itsukushima`
- `/artigos/hokkaido`
- `/artigos/komainu`
- `/artigos/tonkatsu`
- `/artigos/emma-o`
- `/artigos/nikko-toshogu`
- `/artigos/okinawa`
- `/artigos/kadomatsu`
- `/artigos/yakitori`
- `/artigos/inkan`
- `/artigos/furoshiki`
- `/artigos/obon`
- `/artigos/kare-raisu`
- `/artigos/gyoza`
- `/artigos/dorayaki`
- `/artigos/mochi`
- `/artigos/tempura`
- `/artigos/sukiyaki`
- `/artigos/gion-matsuri`
- `/artigos/matcha-latte`
- `/artigos/kimono`
- `/artigos/ikebana`
- `/artigos/periodo-edo`
- `/artigos/omotenashi`

As capas até `/artigos/gion-matsuri` são pinturas em sumi-e, em `src/assets/covers/` a 2000×1116. O Open Graph correspondente está em `public/og/`, a 1200×630. As cinco matérias seguintes usam marca provisória em papel, no mesmo tamanho, até a pintura em sumi-e.
