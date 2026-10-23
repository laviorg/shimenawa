import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getArticles, primaryCategory } from '../lib/articles';
import { articlePath, site } from '../lib/site';

export async function GET(context: APIContext) {
  const articles = await getArticles();
  return rss({
    title: 'Shimenawa',
    description: site.description,
    site: context.site ?? site.url,
    trailingSlash: false,
    customData: '<language>pt-BR</language>',
    items: articles.map((article) => ({
      title: article.data.title,
      description: article.data.description,
      pubDate: article.data.publishedAt,
      link: articlePath(article.id),
      categories: [primaryCategory(article).name],
      author: site.email,
    })),
  });
}
