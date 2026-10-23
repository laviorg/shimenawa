import { getCollection, type CollectionEntry } from 'astro:content';
import { categoryMap, featuredSlugs, type CategoryId } from './site';

export type ArticleEntry = CollectionEntry<'artigos'>;

export async function getArticles(): Promise<ArticleEntry[]> {
  const articles = await getCollection('artigos', ({ data }) => data.draft !== true);
  return articles.sort(
    (a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime(),
  );
}

export async function getArticle(slug: string): Promise<ArticleEntry | undefined> {
  const articles = await getArticles();
  return articles.find((article) => article.id === slug);
}

export function primaryCategory(article: ArticleEntry) {
  const id = article.data.categories[0];
  return categoryMap[id];
}

export function articleCategories(article: ArticleEntry) {
  return article.data.categories.map((id) => categoryMap[id]);
}

export async function articlesInCategory(id: CategoryId): Promise<ArticleEntry[]> {
  const articles = await getArticles();
  return articles.filter((article) => article.data.categories.includes(id));
}

export async function relatedArticles(article: ArticleEntry): Promise<ArticleEntry[]> {
  const articles = await getArticles();
  const byId = new Map(articles.map((item) => [item.id, item]));
  const picked = article.data.related
    .map((slug) => byId.get(slug))
    .filter((item): item is ArticleEntry => Boolean(item));
  if (picked.length >= 3) return picked.slice(0, 3);
  const primary = article.data.categories[0];
  for (const candidate of articles) {
    if (candidate.id === article.id || picked.some((item) => item.id === candidate.id)) continue;
    if (candidate.data.categories.includes(primary)) picked.push(candidate);
    if (picked.length >= 3) break;
  }
  return picked;
}

export async function featuredArticles(): Promise<ArticleEntry[]> {
  const articles = await getArticles();
  const byId = new Map(articles.map((item) => [item.id, item]));
  return featuredSlugs
    .map((slug) => byId.get(slug))
    .filter((item): item is ArticleEntry => Boolean(item));
}
