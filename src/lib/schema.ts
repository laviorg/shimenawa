import {
  absoluteUrl,
  articlePath,
  categories,
  categoryPath,
  isoDate,
  site,
  type CategoryId,
} from './site';

export function organizationSchema() {
  return {
    '@type': 'Organization',
    '@id': `${site.url}/#organization`,
    name: site.name,
    url: site.url,
    email: site.email,
    description: site.description,
    logo: {
      '@type': 'ImageObject',
      url: absoluteUrl('/logo.png'),
      width: 1200,
      height: 180,
    },
  };
}

export function websiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': `${site.url}/#website`,
    name: site.name,
    url: site.url,
    description: site.description,
    inLanguage: site.locale,
    publisher: { '@id': `${site.url}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${site.url}/busca?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function articleSchema(input: {
  title: string;
  description: string;
  slug: string;
  publishedAt: Date;
  updatedAt: Date;
  categoryName: string;
  coverPath: string;
  sources: { work: string; author: string; year?: number; url: string; person?: boolean }[];
}) {
  const url = absoluteUrl(articlePath(input.slug));
  return {
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: input.title,
    description: input.description,
    image: [
      {
        '@type': 'ImageObject',
        url: absoluteUrl(input.coverPath),
        width: 1200,
        height: 630,
      },
    ],
    datePublished: isoDate(input.publishedAt),
    dateModified: isoDate(input.updatedAt),
    inLanguage: site.locale,
    articleSection: input.categoryName,
    mainEntityOfPage: url,
    author: {
      '@type': 'Person',
      name: site.author,
      jobTitle: 'Editor',
      url: absoluteUrl('/sobre'),
    },
    publisher: { '@id': `${site.url}/#organization` },
    citation: input.sources.map((source) => ({
      '@type': 'CreativeWork',
      name: source.work,
      author: {
        '@type': source.person ? 'Person' : 'Organization',
        name: source.author,
      },
      ...(source.year ? { datePublished: String(source.year) } : {}),
      url: source.url,
    })),
  };
}

export function faqSchema(items: { q: string; a: string }[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}

export function collectionSchema(input: {
  name: string;
  description: string;
  id: CategoryId;
  articles: { title: string; slug: string }[];
}) {
  return {
    '@type': 'CollectionPage',
    name: input.name,
    description: input.description,
    url: absoluteUrl(categoryPath(input.id)),
    inLanguage: site.locale,
    isPartOf: { '@id': `${site.url}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: input.articles.map((article, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: article.title,
        url: absoluteUrl(articlePath(article.slug)),
      })),
    },
  };
}

export function categoryIndexSchema() {
  return {
    '@type': 'CollectionPage',
    name: 'Categorias',
    description:
      'As seções do Shimenawa: lendas, yokai, kami, santuários, festivais, destinos, costumes, história e receitas.',
    url: absoluteUrl('/categorias'),
    inLanguage: site.locale,
    isPartOf: { '@id': `${site.url}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: categories.map((category, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: category.name,
        url: absoluteUrl(categoryPath(category.id)),
      })),
    },
  };
}

export function itemListSchema(articles: { title: string; slug: string }[]) {
  return {
    '@type': 'ItemList',
    name: 'Matérias do Shimenawa',
    itemListElement: articles.map((article, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: article.title,
      url: absoluteUrl(articlePath(article.slug)),
    })),
  };
}
