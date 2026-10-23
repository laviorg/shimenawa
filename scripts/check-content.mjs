import { readdirSync, readFileSync } from 'node:fs';

const dir = new URL('../src/content/artigos/', import.meta.url);
const files = readdirSync(dir).filter((name) => name.endsWith('.md') || name.endsWith('.mdx'));
const errors = [];
const slugs = new Set(files.map((name) => name.replace(/\.(md|mdx)$/i, '')));

if (files.length < 10) errors.push(`Esperadas pelo menos 10 matérias, encontradas ${files.length}.`);

function wordsOf(body) {
  const clean = body
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*]\([^)]*\)/g, ' ')
    .replace(/\[[^\]]*]\([^)]*\)/g, ' ')
    .replace(/[#>*_`~]/g, ' ');
  return clean.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
}

for (const file of files) {
  const raw = readFileSync(new URL(file, dir), 'utf8');
  const slug = file.replace(/\.(md|mdx)$/i, '');
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) {
    errors.push(`${slug}: frontmatter ausente`);
    continue;
  }
  const body = raw.slice(match[0].length);
  const count = wordsOf(body);
  if (count < 1200) errors.push(`${slug}: ${count} palavras (mínimo 1200)`);
  const h2 = body.match(/^## .+/gm)?.length ?? 0;
  if (h2 < 4) errors.push(`${slug}: apenas ${h2} subtítulos H2`);
  const relatedBlock = raw.match(/related:\n((?:\s+- .+\n)+)/);
  if (relatedBlock) {
    for (const line of relatedBlock[1].split('\n')) {
      const id = line.replace(/^\s+-\s+/, '').trim();
      if (!id) continue;
      if (!slugs.has(id)) errors.push(`${slug}: relacionada inexistente "${id}"`);
    }
  } else {
    errors.push(`${slug}: bloco related ausente`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

console.log(`${files.length} matérias ok.`);
