// Lê updatedAt/publishedAt do frontmatter de cada matéria e devolve slug -> Date.
// Usado por astro.config.mjs para preencher lastmod no sitemap, sem tocar no conteúdo.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const contentDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'content', 'artigos');

export function articleLastmod() {
  const map = new Map();
  for (const file of readdirSync(contentDir)) {
    if (!/\.(md|mdx)$/i.test(file)) continue;
    const raw = readFileSync(join(contentDir, file), 'utf8');
    const frontmatter = raw.split('---')[1] ?? '';
    const pick = (key) => {
      const m = frontmatter.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'));
      return m ? m[1].trim().replace(/^['"]|['"]$/g, '') : null;
    };
    const value = pick('updatedAt') ?? pick('publishedAt');
    if (!value) continue;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) continue;
    map.set(file.replace(/\.(md|mdx)$/i, ''), date);
  }
  return map;
}
